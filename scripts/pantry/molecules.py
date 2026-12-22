"""Rebuild the supplementary food chemistry tables, without cross-sample imputation.

python scripts/pantry/molecules.py PATH_TO_ORIGINAL_DOWNLOADS
Requires openpyxl. See README.md for sources. Run from the repository root.
"""
import csv
from decimal import Decimal
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile

import openpyxl

root = Path(sys.argv[1])
out = Path("public/data")
hashes = {
    "sr_legacy_food_json_2018-04.zip": "0fe8ae486a2c8eb42cb96413f058deb51863a46c8fb8eeb4b1fb45006dd338ef",
    "foundation_food_json_2026-10-29.zip": "dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579",
    "tw.csv": "9aeb0cdbefad3f82be9b4089f044c8d0bc087a6b7453ba96832d126ff6ea3aa1",
    "04.xlsx": "8786e8581e03ae25e2ecd770c48a8d1060e61ae6f7464cf1607614dcde543bc4",
    "09.xlsx": "435ab7125d3de26fba968de952b463b71d011c6b0f50e8966112293c521fd5fd",
    "13.xlsx": "099bdadb4a980df503e7a3dd057e49a69b68315b67012a3358b9a6d06984e137",
    "15.xlsx": "2106a7583dd54baba85ae3d000bfd0476090236f3c6018f90bc3e44df4f896c5",
}
for name, digest in hashes.items():
    if sha256((root / name).read_bytes()).hexdigest() != digest:
        raise ValueError("Unexpected edition or incomplete download: " + name)

# Labels are grouped for browsing. Each source has its own codes and units.
# 18:1 is not necessarily oleic acid. Do not infer individual isomers from a sum.
# Name | US nutrient ID | MEXT constituent identifier | TFDA original heading
fields = """
[糖与糖醇]
葡萄糖|1011|GLUS|葡萄糖
果糖|1012|FRUS|果糖
蔗糖|1010|SUCS|蔗糖
麦芽糖|1014|MALS|麥芽糖
乳糖|1013|LACS|乳糖
半乳糖|1075|GALS|半乳糖
海藻糖||TRES|
山梨糖醇||SORTL|
甘露糖醇||MANTL|
[有机酸]
柠檬酸|1032|CITAC|
苹果酸|1039|MALAC|
醋酸||ACEAC|
乳酸||LACAC|
酒石酸||TARAC|
琥珀酸||SUCAC|
奎宁酸|1044|QUINAC|
草酸|1041|OXALAC|
葡萄糖酸||GLUCAC|
绿原酸||CHLRAC|
咖啡酸||CAFFAC|
阿魏酸||FERAC|
丙酮酸|1043||
[天然色素与生物碱]
咖啡因|1057||
可可碱|1058||
α-胡萝卜素|1108||α-胡蘿蔔素
β-胡萝卜素|1107||β-胡蘿蔔素
番茄红素|1122||
叶黄素与玉米黄质|1123||
β-隐黄质|1120||
[氨基酸]
谷氨酸|1224|GLU|麩胺酸(Glu)
天冬氨酸|1223|ASP|天門冬胺酸(Asp)
甘氨酸|1225|GLY|甘胺酸(Gly)
丙氨酸|1222|ALA|丙胺酸(Ala)
脯氨酸|1226|PRO|脯胺酸(Pro)
丝氨酸|1227|SER|絲胺酸(Ser)
亮氨酸|1213|LEU|白胺酸(Leu)
异亮氨酸|1212|ILE|異白胺酸(Ile)
赖氨酸|1214|LYS|離胺酸(Lys)
蛋氨酸|1215|MET|甲硫胺酸(Met)
胱氨酸|1216|CYS|胱胺酸(Cys)
苯丙氨酸|1217|PHE|苯丙胺酸(Phe)
酪氨酸|1218|TYR|酪胺酸(Tyr)
苏氨酸|1211|THR|酥胺酸(Thr)
色氨酸|1210|TRP|色胺酸(Trp)
缬氨酸|1219|VAL|纈胺酸(Val)
组氨酸|1221|HIS|組胺酸(His)
精氨酸|1220|ARG|精胺酸(Arg)
羟脯氨酸|1228|HYP|
[脂肪酸]
月桂酸 12:0|1263|F12D0|月桂酸(12:0)
肉豆蔻酸 14:0|1264|F14D0|肉豆蔻酸(14:0)
棕榈酸 16:0|1265|F16D0|棕櫚酸(16:0)
硬脂酸 18:0|1266|F18D0|硬脂酸(18:0)
单不饱和 18:1|1268|F18D1|
油酸 18:1||F18D1CN9|油酸(18:1)
多不饱和 18:2|1269||
亚油酸 18:2|1316|F18D2N6|亞麻油酸(18:2)
多不饱和 18:3|1270||
α-亚麻酸 18:3|1404|F18D3N3|
亚麻酸 18:3|||次亞麻油酸(18:3)
二十碳五烯酸 20:5|1278|F20D5N3|廿碳五烯酸(20:5)
二十二碳五烯酸 22:5|1280|F22D5N3|廿二碳五烯酸(22:5)
二十二碳六烯酸 22:6|1272|F22D6N3|廿二碳六烯酸(22:6)
"""
definitions = []
groups = []
for line in fields.strip().splitlines():
    if line.startswith("["):
        groups.append(line[1:-1])
    else:
        label, us, jp, tw = line.split("|")
        definitions.append((len(groups)-1, label, us, jp, tw))
unit_names = {"g":"g", "mg":"mg", "µg":"µg", "ug":"µg"}
units = {"g": Decimal(1), "mg": Decimal("0.001"), "µg": Decimal("0.000001")}

def table(name):
    value = json.loads((out / (name+".json")).read_text())
    rows = value["rows"] if isinstance(value,dict) else value
    return {str(row[0]):row for row in rows}

def keys(column):
    return {row[column]:i for i,row in enumerate(definitions) if row[column]}

def clean(s):
    return re.sub(r"\s+","",s)

def amount(x):
    s = format(x,'f') if isinstance(x,Decimal) else str(x).strip()
    if s in ("Tr","(Tr)"):
        return s
    assert re.fullmatch(r"(?:\d+(?:\.\d+)?|\(\d+(?:\.\d+)?\))†?",s),s
    return s

def add(uid,i,raw,unit,code,method=""):
    x = amount(raw)
    unit = unit_names[unit]
    if "Tr" not in x:
        mass = Decimal(x.strip("()†"))*units[unit]
        assert 0 <= mass <= 100, (uid,i,mass)
    col = [*definitions[i][:2],unit,code]
    assert specs.setdefault(i,col) == col
    assert i not in values[uid], (uid,i)
    values[uid][i] = (x, method)

unlisted = {}

def pack(tag, database, load):
    global values, specs, methods
    specs, methods = {}, {}
    values = {uid:{} for uid in database}
    load(database)
    # A missing position and a printed zero have different meanings. Metadata
    # lives on the column, individual derivation codes stay on the source value.
    columns = sorted(specs)
    rows = {}
    for uid,items in values.items():
        line = []
        for j,i in enumerate(columns):
            if i in items:
                raw,code = items[i]
                line.extend([j,raw,code])
        if line:
            rows[uid] = line
    unlisted[tag] = sorted(set(database)-set(rows))
    payload = {"categories":groups,"columns":[specs[i] for i in columns],"methods":methods,"samples":rows}
    filename = out / ("chemistry-"+tag+".json")
    filename.write_text(json.dumps(payload,ensure_ascii=False,separators=(",",":"))+"\n")
    print(tag,len(rows),'/',len(values),len(columns),sum(len(r)//3 for r in rows.values()),filename.stat().st_size)

# NDB identifies the food across versions. FDC identifies a particular
# record. Neither a shared name nor a shared NDB justifies averaging analyses.
ndb = {}
scientific = {}
by_number = {}

def us_loader(source,prefix):
    def load(db):
        codes = keys(2)
        with ZipFile(root/next(s for s in hashes if s.startswith(source))) as z:
            data = next(iter(json.loads(z.read(z.namelist()[0]),parse_float=Decimal).values()))
        assert {prefix+str(r['fdcId']) for r in data} == set(db)
        for item in data:
            uid = prefix+str(item['fdcId'])
            assert db[uid][3 if prefix else 1] == item['description']
            number = str(item['ndbNumber'])
            assert number.isdecimal() and uid not in ndb
            ndb[uid] = number
            label = (item.get('scientificName') or '').strip()
            if label:
                scientific[uid] = label
            energy = db[uid][5][0] if prefix else db[uid][3]
            by_number.setdefault(number,[]).append([uid,item['description'],energy])
            for n in item['foodNutrients']:
                k = str(n['nutrient']['id'])
                if k not in codes or n.get('amount') is None:
                    continue
                d = n.get('foodNutrientDerivation') or {}
                method = d.get('code','')
                if method:
                    assert methods.setdefault(method,d['description']) == d['description']
                add(uid,codes[k],n['amount'],n['nutrient']['unitName'],k,method)
    return load

def taiwan(db):
    codes=keys(4)
    with ZipFile(root/'tw.csv') as z:
        stream=io.TextIOWrapper(z.open("20_2.csv"),encoding="utf-8-sig")
        rows=csv.DictReader(stream)
        for row in rows:
            uid,code = row['整合編號'],row['分析項']
            if code not in codes or not row['每100克含量'].strip():
                continue
            assert db[uid][6] == row['樣品名稱'], (uid,db[uid][6],row['樣品名稱'])
            add(uid,codes[code],row['每100克含量'],row['含量單位'],code)

def japan(db):
    codes=keys(3)
    skipped=set()
    for seq in ("04","09","13","15"):
        book=openpyxl.load_workbook(root/(seq+".xlsx"),read_only=True,data_only=True)
        rows=book['表全体'].iter_rows(min_row=5,values_only=True)
        header,unit=next(rows),next(rows)
        cols=[(j,c.strip()) for j,c in enumerate(header) if c and c.strip() in codes]
        for row in rows:
            if not row[1]:
                continue
            uid='J'+str(row[1])
            if uid not in db:
                # Three entries are exclusive to the amino-acid supplement.
                # Avoid attaching them to a similarly named processed food.
                skipped.add((seq,uid))
                continue
            assert clean(db[uid][3]) == clean(row[3]),(uid,row[3])
            for j,c in cols:
                if row[j] is None or str(row[j]).strip() in ('','-','—'):
                    continue
                u=clean(unit[j])
                assert u.endswith('/100g'),u
                add(uid,codes[c],row[j],u[:-5],seq+'/'+c)
        book.close()
    assert skipped == {('04',i) for i in ['J09048','J05038','J05039']}

combined=table('composition')
pack("legacy",table("food"),us_loader("sr",""))
pack("foundation",{k:r for k,r in combined.items()if k.startswith("F")},us_loader("foundation","F"))
across = [items for items in by_number.values() if len(items)>1]
assert all(len(pair)==2 and pair[1][0].startswith('F') and pair[0][0].isnumeric() for pair in across)
assert (len(ndb),len(scientific),len(across)) == (8217,759,212)
across.sort(key=lambda pair: pair[0][1].casefold())
Path('src/folios/us-reference.json').write_text(json.dumps(
    {"numbers":ndb,"scientific":scientific,"shared":across},ensure_ascii=False,separators=(",",":"))+"\n")
pack("taiwan",table("local"),taiwan)
pack("japan",{k:r for k,r in combined.items()if k.startswith("J")},japan)

Path("src/folios/chemistry-missing.json").write_text(
    json.dumps(unlisted, separators=(",",":"))+"\n"
)
