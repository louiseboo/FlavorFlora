"""Build public/data/composition.json from the following official downloads.
python scripts/pantry/composition.py foundation.zip mext.xlsx
https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-10-29.zip
https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_02.xlsx
Each sample retains its source ID and name. Labels are Chinese search terms,
not formal translations of sample specifications. No missing-value imputation.
"""
from pathlib import Path
import collections
import hashlib
import json
import re
import sys
import zipfile

import openpyxl

HERE = Path(__file__).parent
foundation, japan = map(Path, sys.argv[1:3])
assert hashlib.sha256(foundation.read_bytes()).hexdigest() == "dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579"
assert hashlib.sha256(japan.read_bytes()).hexdigest() == "0d5a77077dd6cd91cbc2e6e317b8b218a38728c409eed452f1c10635a0d3099c"

# UID, local search gloss, food group, original name, source, [nutrients], energy field
out = []
en = dict(line.split("|") for line in (HERE/"en.txt").read_text().splitlines())
ja = {(g,k):v for g,k,v in [line.split("|") for line in (HERE/"ja.txt").read_text().splitlines()]}
ja_parts = dict(token.split('=') for token in (HERE/'ja-parts.txt').read_text().split())
en_parts = dict(token.split('=') for line in (HERE/'en-parts.txt').read_text().splitlines()
                for token in line.split('|'))


def detail(label, terms):
    # Preserve separate qualifiers: do not assign a processed sample's values to a species.
    out = []
    for term in terms:
        if not term or term in label or term in out:
            continue
        out.append(term)
    return ' · '.join(out)


def dish_label(group, label, description):
    # MEXT group 18 starts with a culinary tradition. Use the dish itself
    # as the search heading. Preserve preparation, filling and style.
    parts = description.split(" · ")
    if group == "18":
        style = label
        index = -2 if parts[-1] in {"冷冻", "粉末型", "酱油渍"} else -1
        label = parts.pop(index)
        if label in {"豆腐汉堡", "鸡肉汉堡", "混合肉汉堡"}:
            label += "排"
        rest = [s for s in parts if s not in {"其他", "油炸用冷冻食品"}]
        return label, detail(label, [style, *rest])
    # Render the actual biscuit style in search results. A cracker with
    # oil sprayed on after baking is not the soda cracker in the next row.
    if group == "15":
        if label == "咸味薄脆" and description in {"喷油薄脆", "苏打饼干"}:
            return description, ""
        if label == "饼干" and description in {"硬饼干", "软饼干"}:
            return ("韧性饼干" if description == "硬饼干" else "酥性饼干"), description
        if label == "薯片" and description == "成型薯片":
            return description, ""
        if label == "威化" and description == "奶油馅":
            return "夹心威化", "甜味夹层"
    if group == "15" and label == "日式馒头":
        if parts[0] == "中式包子":
            return parts[1], " · ".join([parts[0], *parts[2:]])
        variant = parts[0] if parts[0] != "蒸馒头" else "日式蒸馒头"
        return variant, " · ".join(["日式点心", *parts[1:]])
    if group == "15" and label == "粽子":
        return "日式粽点心", "和菓子"
    return label, description


def en_detail(label, name):
    tokens = [t.strip().lower() for t in name.split(', ')[1:]]
    qualifiers = []
    for token in tokens:
        if not token:
            continue
        if '(0% moisture)' in token:
            token = token.split(' (')[0]
            qualifiers.append('水分基准 0%')
        if token.endswith('milkfat'):
            qualifiers.append('乳脂' + token.split()[0])
        elif token == 'spaghetti' and name.startswith('Squash'):
            qualifiers.append('金丝瓜')
        elif token == 'seeded' and 'peeled' in tokens:
            qualifiers.append('去籽')
        elif token == 'whole' and name.startswith(('Milk', 'Egg')):
            qualifiers.append('全脂' if name.startswith('Milk') else '全蛋')
        elif token == 'white' and name.startswith('Egg'):
            continue
        elif token == 'breast' and name.startswith('Chicken'):
            qualifiers.append('鸡胸肉')
        elif token == 'dried' and name.startswith('Egg'):
            qualifiers.append({'蛋清':'蛋清粉','蛋黄':'蛋黄粉'}.get(label,'全蛋粉'))
        else:
            qualifiers.append(en_parts.get(token,token))
    return detail(label, qualifiers)


us_groups = json.loads(Path("public/data/food.json").read_text())["categories"]
jp_groups = "谷物 薯类与淀粉 糖与甜味料 豆类 坚果与种子 蔬菜 水果 菌菇 藻类 水产 畜禽等肉类 蛋 乳制品 油脂 糕点 饮料 调味料与香辛料 即食菜肴".split()

with zipfile.ZipFile(foundation) as z:
    data = json.loads(z.read(z.namelist()[0]))["FoundationFoods"]
for item in data:
    assert not item["isHistoricalReference"]
    group = us_groups.index(item["foodCategory"]["description"])
    name = item["description"]
    zh = en[name.split(",")[0]]
    if name.startswith("Flour,"):
        zh = "粉类"
    for phrase, cn in [("Fish, tuna", "金枪鱼"),("Egg, white","蛋清"),("Egg, yolk","蛋黄"),("Fish, pollock","狭鳕"),
                       ("Fish, haddock","黑线鳕"),("Mushroom corn","爆裂玉米"),("Pawpaw","北美泡泡果"),
                       ("Beans, black","黑芸豆"),("Beans, kidney","芸豆"),("Beans, snap","四季豆"),
                       ("Beans, pinto","斑豆"),("Flour, rice","米粉"),("Flour, wheat","小麦粉"),("Flour, soy","大豆粉"),
                       ("Flour, corn","玉米粉"),("Flour, bread","面包粉"),("Flour, whole wheat","全麦粉")]:
        if name.startswith(phrase):
            zh = cn
    n = {v["nutrient"]["id"]:v for v in item["foodNutrients"]}
    # Specific Atwater factors take priority if both energy fields are supplied.
    energy = next((k for k in [2048, 2047, 1008] if k in n), None)
    fields = [energy, 1003, 1004, 1005, 1079, 1093, 1087, 1089, 1092, 1162]
    for k,u in zip(fields, ["kcal"]+["g"]*4+["mg"]*5):
        if k in n:
            assert n[k]["nutrient"]["unitName"].lower() == u
    vals = [n[k]["amount"] if k in n else None for k in fields]
    out.append(["F"+str(item["fdcId"]), zh, group, name,"USDA",vals,energy,en_detail(zh, name)])

wb = openpyxl.load_workbook(japan, read_only=True, data_only=True)
it = wb["表全体"].iter_rows(values_only=True)
for _ in range(12):
    header = next(it)
fields = [header.index(code) for code in "ENERC_KCAL PROT- FAT- CHOCDF- FIB- NA CA FE K VITC".split()]
for r in it:
    if r[1] is None:
        continue
    assert re.fullmatch("[0-9]{5}", r[1]) and r[0] == r[1][:2]
    name = r[3]
    stem = name
    for _ in range(3):
        stem = re.sub(r"^[＜（［][^＞）］]+[＞）］]\s*", "", stem)
    key = stem.strip().split()[0]
    zh = ja[r[0],key]
    # タルト names a filled sponge roll in the wagashi section and a tart in pastries.
    if key == "タルト" and "（和菓子）" in name:
        zh = "日式豆沙蛋糕卷"
    # The last level is 加工品 for unrelated groups. Resolve the original
    # parent before stripping it, including squid, crab and shrimp products.
    if key == "加工品" and r[0] == "10":
        for group, product in [("かつお","鲣鱼制品"),("（さば類）","鲭鱼制品"),
                               ("（たら類）","鳕鱼制品"),("（えび類）","虾制品"),
                               ("（かに類）","蟹制品"),("（いか類）","鱿鱼制品")]:
            if group in name:
                zh = product
                break
        else:
            raise ValueError(f"Check seafood product {r[1]} {name}")
    if key == "加工品" and "トマト" in name:
        zh = "番茄制品"
    for token, word in [("小麦たんぱく","小麦蛋白"),("大豆たんぱく","大豆蛋白"),("分離大豆たんぱく","分离大豆蛋白"),
                        ("濃縮大豆たんぱく","浓缩大豆蛋白"),("豆腐","豆腐"),("豆乳","豆浆"),("納豆","纳豆"),
                        ("うどん","乌冬面"),("食パン","切片面包"),("小麦粉","小麦粉"),("玄米","糙米"),
                        ("精白米","白米"),("卵白","蛋清"),("卵黄","蛋黄")]:
        if token in name and r[0] in {"01","04","12"}:
            zh=word
    terms = [ja_parts[t] for t in stem.strip().split()[1:]]
    if key == 'ぶた' and '明胶' in terms:
        zh = '猪源明胶'
    elif zh in {'猪','鸡','牛'} and '肉' in terms:
        zh += '肉'
    # In the egg group, 豆腐 describes the set texture of a custard.
    # The four dish names are more useful search terms than the animal alone.
    if r[0] == '12':
        if 'たまご豆腐' in name:
            zh = '鸡蛋豆腐'
        elif 'たまご焼' in name:
            zh = '玉子烧'
        elif 'ピータン' in name:
            zh = '鸭皮蛋'
        elif key == '鶏卵' and '蛋清粉' in terms:
            zh = '蛋清粉'
    if 'いり' in name.split() and r[0] == '12':
        terms = ['炒蛋' if t=='炒制' else t for t in terms]
    # Preserve Tr (trace), parentheses (estimates), and '-' as distinct values.
    vals = [v.strip() if isinstance(v,str) else v for v in (r[k] for k in fields)]
    zh, description = dish_label(r[0], zh, detail(zh, terms))
    # Keep 葉 in the recorded state as well as in this display label.
    if key == "だいこん" and "葉" in stem.split()[1:]:
        zh = "萝卜叶"
    out.append(["J"+r[1],zh,int(r[0])-1,re.sub(r"\s+"," ",name).strip(),"MEXT",vals,None,description])
wb.close()
assert collections.Counter(r[4] for r in out)=={"MEXT":2538,"USDA":424}
assert len(set(r[0] for r in out)) == len(out)
dest = Path("public/data/composition.json")
dest.write_text(json.dumps({"jpGroups":jp_groups,"rows":out}, ensure_ascii=False, separators=(",", ":"))+"\n")
print(len(out), "samples. Protein: ",collections.Counter(str(r[5][1]) for r in out if r[5][1] in ("-",None,"Tr","(Tr)")))
