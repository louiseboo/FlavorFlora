"""Regenerate the GB 2760-2024 name index from the dated source PDF.

Usage: python scripts/pantry/gb.py path/to/4506199.pdf
https://gdgrain.gd.gov.cn/attachment/0/561/561845/4506199.pdf
Extract factual names, identifiers and source locators, not use permissions.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import pymupdf

pdf = Path(sys.argv[1])
if hashlib.sha256(pdf.read_bytes()).hexdigest() != "16510a1bb9123d7b9a8657823450a2656701297690f905a1384a80d9489f3083":
    raise ValueError("Source revision changed. Review the tables before re-indexing.")
doc = pymupdf.open(stream=pdf.read_bytes(), filetype="pdf")
cache = Path(sys.argv[2]) if len(sys.argv) > 2 else None
table = {k: [] for k in ("A", "N", "S", "C1", "C2", "C3")}


def compact(s):
    return re.sub(r"\s+", "", s or "")


def export(rows):
    out = Path("public/data/gb.json")
    out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n")


for i in [*range(152, 242), *range(254, 264)]:
    saved = cache / f"table{i}.json" if cache else None
    tabs = json.loads(saved.read_text()) if saved and saved.exists() else [t.extract() for t in doc[i].find_tables().tables]
    for tab in tabs:
        if i <= 224:
            key = tab[1][1][0]
        elif i <= 241:
            key = {3: "C1", 5: "C2", 4: "C3"}[len(tab[0])]
        else:
            key = "A"
        for cols in tab:
            row = list(map(compact, cols))
            if key != "A" and (not row[0].isdigit() or not row[1]):
                continue  # headers, footnotes or microorganism rows for an enzyme already indexed
            if row[0] != "食品添加剂中文名称":
                table[key].append([i, row])

# F indexes the additive group names, A.1 supplies function labels and CNS codes.
# Join split table cells for long names and exclude folios caught by table detection.
index = table["A"]
for start, size in [(269, 1), (240, 3), (213, 3), (206, 1), (174, 1), (137, 5), (57, 3), (21, 2)]:
    cells = index[start:start + size]
    if size == 1:
        assert "".join(cells[0][1]).isdigit()
        del index[start]
    else:
        assert len(set(page for page, _ in cells)) == 1
        index[start:start + size] = [[cells[0][0], ["".join(r[k] for _, r in cells) for k in range(3)]]]

functional = []
for page in range(7, 149):
    text = compact(doc[page].get_text())
    for code, ins, function in re.findall(r"CNS号(.{1,212}?)INS号(.{1,287}?)功能([^0-9]+?)(?=食品分类号|[1-9][0-9]?\))", text):
        functional.append((page, code, ins, function))
assert len(index) == len(functional) == 287
# id, Chinese name, table, PDF page (one-based), row number, INS, CNS, function, FEMA
out = []
for (_, (name, ins, page)), (actual, cns, in_a, function) in zip(index, functional):
    assert int(page) + 2 == actual or (name.startswith("磷酸及磷酸盐") and actual == 74)
    # Three mismatches in the printed index: prefer the actual A.1 entry.
    if ins != in_a:
        assert (name, ins, in_a) in {
            ("辣椒红","—","160c(ii)"), ("乳酸链球菌素","324","234"), ("甜菊糖苷","960","960a")
        }
        ins = in_a
    assert re.fullmatch(r"[\d.,—()i]+", cns), (name, cns)
    out.append(["A:" + name.split("[")[0].split("(又名")[0], name, "A.1", int(page)+3, "", ins, cns, function, ""])

for key, size in [("N",388), ("S",1504), ("C1",37), ("C2",80), ("C3",66)]:
    seen = {}
    for i, row in table[key]:
        number = int(row[0])
        if number in seen:
            assert key == "C3" and row[1] == seen[number]
            continue
        assert number == len(seen) + 1
        seen[number] = row[1]
        if key in ("N", "S"):
            no, code, name, _, fema = row
            assert re.fullmatch(key + r"\d{3,4}", code)
            # Three subscripts land after the whole Chinese cell in the PDF text layer.
            # Restore CO2 in place (table B.2 pp. 164, 167, PDF page numbering).
            if code in ("N286", "N377", "N379") and name.endswith("CO)提取物2"):
                name = name[:-1].replace("CO)", "CO2)")
            # 29 chemical characters are small raster images in the PDF.
            # Prefer the parallel name printed in that cell when one is available.
            if code in "S0064 S0072 S0073 S0179 S0580 S0745 S0868 S0907 S0957 S0999 S1000 S1061 S1296 S1335 S1344 S1364 S1417 S1463".split():
                name = name.split("又名")[-1]
                if code != "S0072":
                    name = name[:-1]
                if code == "S1344":
                    name = "2-(l-薄荷烷氧基)乙醇"
            if code in ("S0846", "S0847", "S0910"):
                name = re.split(r"[(\[]又名", name)[0]
            if code in ("S0738","S0739","S0835","S1068","S1484"):
                name = name.replace("唑", "噁唑", 1)
            if code == "S1073":
                name = "晚香玉内酯"
            if code == "S0773":
                name = "5-甲基喹噁啉"
            if code == "S1023":
                name = name.replace("对-烷", "对-薄荷烷")
            if code == "S1413":
                name = name.replace("二烷", "二噁烷")
            out.append([code, name, "B.2" if key == "N" else "B.3", i+1, no, "", "", "", fema])
        else:
            name = row[1].removesuffix("10)") if key == "C2" and number == 39 else row[1]
            if key == "C3":
                # Name only, without strain lists or production details.
                name = re.split(r"(?<=[酶)])[0-9a-zA-Z]", name)[0]
                if number in (30,31,32,33,39,40):
                    name += {30:"A1",31:"A2",32:"C",33:"C",39:"A",40:"B"}[number]
                if number == 49:
                    name += "B)"
                if number == 45:
                    name += "(又名纤维二糖酶)"
                assert name.endswith(("酶", ")", "A1", "A2", "C", "A", "B")), name
            out.append([f"{key}-{number}", name, "C."+key[1], i+1, row[0], "", "", row[3] if key=="C2" else "", ""])
    assert len(seen) == size
assert len(out) == len(set(r[0] for r in out)) == 2362
assert all(r[1].count("(")==r[1].count(")") and "--" not in r[1] for r in out)
export(out)
print("GB 2760-2024:", len(out), "rows (A.1, B.2, B.3, C.1, C.2, C.3)")
