"""Import source values in g / 100 g for the sample comparison.
Run python scripts/pantry/water.py DIR with the three archives documented
in molecules.py and the workbook documented in composition.py (mextJP.xlsx).
Do not back-calculate water by subtracting other constituents.
"""
import csv
from decimal import Decimal
from hashlib import sha256
from io import TextIOWrapper
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile

import openpyxl

root = Path(sys.argv[1])
sources = {
    "sr_legacy_food_json_2018-04.zip": "0fe8ae486a2c8eb42cb96413f058deb51863a46c8fb8eeb4b1fb45006dd338ef",
    "foundation_food_json_2026-10-29.zip": "dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579",
    "tw.csv": "9aeb0cdbefad3f82be9b4089f044c8d0bc087a6b7453ba96832d126ff6ea3aa1",
    "mextJP.xlsx": "0d5a77077dd6cd91cbc2e6e317b8b218a38728c409eed452f1c10635a0d3099c",
}
for file, digest in sources.items():
    assert sha256((root / file).read_bytes()).hexdigest() == digest, file
data = Path("public/data")
grams = {}


def names(file, column):
    value = json.loads((data / (file + ".json")).read_text())
    rows = value["rows"] if isinstance(value, dict) else value
    lookup = {str(r[0]): r[column] for r in rows}
    assert len(lookup) == len(rows)
    return lookup


def add(uid, value):
    assert uid not in grams
    raw = str(value).strip() if value is not None else ""
    if raw in ("", "-", "—"):
        grams[uid] = None
        return
    assert re.fullmatch(r"(?:\d+(?:\.\d+)?|Tr|\((?:\d+(?:\.\d+)?|Tr)\))", raw), (uid, raw)
    if "Tr" not in raw:
        assert 0 <= Decimal(raw.strip("()")) <= 100, (uid, raw)
    grams[uid] = raw


us = names("food", 1)
new = names("composition", 3)
local = names("local", 6)
measures = json.loads((data / "measures.json").read_text(), parse_float=Decimal)
for prefix, path in zip(("", "F"), sources):
    with ZipFile(root / path) as z:
        foods = next(iter(json.loads(z.read(z.namelist()[0]), parse_float=Decimal).values()))
    for item in foods:
        uid = prefix + str(item["fdcId"])
        assert (new if prefix else us)[uid] == item["description"]
        water = [v for v in item["foodNutrients"] if v["nutrient"]["id"] == 1051]
        value = None
        if water:
            assert len(water) == 1 and water[0]["nutrient"]["unitName"].lower() == "g"
            value = water[0].get("amount")
        if not prefix:
            assert value == measures[uid][0], (uid, value, measures[uid][0])
        add(("composition/" if prefix else "food/") + uid, value)
    del foods

with ZipFile(root / "tw.csv") as z, TextIOWrapper(z.open("20_2.csv"), encoding="utf-8-sig") as stream:
    seen = set()
    for row in csv.DictReader(stream):
        uid = row["整合編號"]
        assert local[uid] == row["樣品名稱"]
        seen.add(uid)
        if row["分析項"] == "水分":
            assert row["含量單位"].lower() == "g"
            add("local/" + uid, row["每100克含量"])
    assert seen == set(local)
    for uid in seen:
        grams.setdefault("local/" + uid, None)

book = openpyxl.load_workbook(root / "mextJP.xlsx", read_only=True, data_only=True)
rows = book["表全体"].iter_rows(values_only=True)
for _ in range(12):
    header = next(rows)
column = header.index("WATER")
for row in rows:
    if row[1] is not None:
        uid = "J" + row[1]
        assert new[uid] == re.sub(r"\s+", " ", row[3]).strip()
        add("composition/" + uid, row[column])
book.close()

assert set(grams) == {f"{tab}/{uid}" for tab, names_for_tab in
                      (("food", us), ("composition", new), ("local", local)) for uid in names_for_tab}
assert len(grams) == 12968
Path("src/folios/water.json").write_text(json.dumps(grams, sort_keys=True, separators=(",", ":")) + "\n")
for label, tab, group in [("SR", "food", us), ("Foundation", "composition", [i for i in new if i[0] == "F"]),
                          ("Taiwan", "local", local), ("MEXT", "composition", [i for i in new if i[0] == "J"])]:
    print(label, sum(grams[tab + "/" + i] is not None for i in group), "of", len(group))
