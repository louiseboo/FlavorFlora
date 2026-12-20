"""Build a name & page index of the two food sections of the NHC notices.

python scripts/pantry/notices.py .cache/coverage
The 2009–2021 consolidated tables use 2023 No.4. For later years the
original notices remain separate, including repeat names and changes in scope.
No food-contact entries, manufacturing methods, or procedural parameters.
"""
from pathlib import Path
import collections
import json
import re
import sys
import unicodedata

import pymupdf
import requests

D = Path(sys.argv[1])
D.mkdir(parents=True,exist_ok=True)
HERE = Path(__file__).parent
sources = json.loads((HERE/"notices.json").read_text())
updates = {k:terms.split() for k,terms in (line.split("|") for line in (HERE/"updates.txt").read_text().splitlines())}
counts = [2,3,0,1,2,2,4,3,6,3,2,1,5,2,5,3,5,7,4]
assert list(updates)==[k for k in sources if k!="2517"] and len(counts)==len(updates)


def getdoc(key, idx):
    src = sources[key][2+idx]
    f = D/f"cn{key}p{idx}"
    if not f.exists():
        r = requests.get(src,timeout=60)
        r.raise_for_status()
        assert r.content.startswith(b"%PDF")
        f.write_bytes(r.content)
    return pymupdf.open(stream=f.read_bytes(), filetype="pdf")


def packed(s):
    return re.sub(r"\s+", "", s or "")


def norm(s):
    return re.sub(r"['’]", "", packed(unicodedata.normalize("NFKC",s))).casefold()


# Output fields: ID, display name, topic, notice id, PDF index, page, original references
entries = []
toc = getdoc("2517",0)
ref = None
for page in range(20):
    table = toc[page].find_tables().tables[0].extract()
    assert packed(table[0][1])=="产品名称"
    for line, (issue, desc, *_) in enumerate(table[1:],1):
        name = packed(desc)
        if not name or name.startswith(("（来源：", "var.tubingensis")):
            continue  # table notes or a continuation of a previous cell
        if issue:
            ref = packed(issue)
        assert ref and re.fullmatch(r"20\d\d年第\d+号(?:、20\d\d年第\d+号)?",ref),ref
        category = "新食品原料" if page<7 else "食品添加剂公告"
        if page>=7:
            name = name.split("（来源：")[0]
            name = re.sub("维生素K（(合成法|发酵法)）2",r"维生素K2（\1）",name)
        assert name and len(name)<120 and "供体" not in name and "公告号" not in name, name
        entries.append([f"2517:{page+1}:{line}",name,category,"2517",0,page+1,ref])
toc.close()

for (key, add), expected in zip(updates.items(),counts):
    pages=[]
    for idx in range(len(sources[key])-2):
        with getdoc(key,idx) as doc:
            pages.append([page.get_text() for page in doc])
    foods = 0
    if key != "2384":  # 2022 No.5 has no new food ingredient section
        for pg,txt in enumerate(pages[0],1):
            if "附件2" in packed(txt)[:20]:
                break
            for term in re.findall(r"^中文名称[ \t]*\n([^\n]+)",txt,re.M):
                name = re.sub(r"\s+", " ", term.strip())
                foods+=1
                entries.append([key+":r"+str(foods),name,"新食品原料",key,0,pg,""])
    assert foods==expected,(key,foods,expected)

    idx=len(pages)-1
    start = next(i for i,s in enumerate(pages[idx]) if ("附件1" if key=="2384" else "附件2") in packed(s)[:17])
    subset = []
    for txt in pages[idx][start:]:
        if ("附件2" if key=="2384" else "附件3") in packed(txt)[:17]:
            break
        subset.append(norm(txt))
    reported=re.search(r"等(\d+)种食品添加剂新品种",subset[0])
    assert reported and int(reported[1])==len(add),key
    for j,name in enumerate(add,1):
        # The PDF text layer uses lower-case L for 1 in one chemical,
        # and the 2024 No.6 cyclamate cell continues across two pages.
        k=norm(name)
        if key=="3395" and name.startswith("2-甲基"):
            k=k.replace("-1h","-lh").replace("-1-基","-l-基").replace("丁-1-","丁-l-")
        if key=="2963" and name.startswith("环己基氨"):
            assert "基磺酸钠(又名甜蜜素)" in subset[2]
            k="环己基氨"
        p=next((n for n,s in enumerate(subset) if k in s),None)
        assert p is not None,(key,name)
        entries.append([key+":a"+str(j),name,"食品添加剂公告",key,idx,p+start+1,""])

entries.sort(key=lambda row: (row[3],row[2]=="新食品原料"),reverse=True)
print(collections.Counter(("2009–2021" if e[3]=="2517" else "2022–2026",e[2]) for e in entries))
print(len(entries), "rows;",len(sources), "official notices")
dest = Path("public/data/notices.json")
dest.write_text(json.dumps({"sources":sources,"rows":entries},ensure_ascii=False,separators=(",",":"))+"\n")
