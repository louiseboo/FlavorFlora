"""Index additional commodity codes in FAO & WHO (2026), CXA 4-1989.
Source, use and scope: scripts/pantry/README.md. Use the 2026 PDF edition.
Only source locators and editorial glosses are indexed. Never infer edible
parts, use permissions, or the safety of individual species from this index.
"""
from collections import Counter, defaultdict
from pathlib import Path
import hashlib
import json
import re
import sys

import pymupdf

pdf = Path(sys.argv[1])
if hashlib.sha256(pdf.read_bytes()).hexdigest() != "5d23f32aeaef4ecc4238a0508303c0c71ea6d593a1c5a1594a97d202eb552f01":
    raise ValueError("Edition changed. Review the glossary, code positions and exclusions before rebuilding.")
source = pymupdf.open(pdf)
labels = Path(__file__).with_name('cxa-names.txt').read_text().splitlines()
gloss = {}
for line in labels:
    page, code, title, mode = line.split('|')
    assert (int(page), code) not in gloss and title and mode in ('', 'ref')
    gloss[int(page), code] = (title, mode)

database = Path('public/data')
original = json.loads((database / 'codex.json').read_text())
existing = {r[4] for r in original['rows']}
botany = {r[1] for r in json.loads((database / 'world.json').read_text())['rows']}
botany.update(r[0] for r in json.loads((database / 'crops.json').read_text()))
groups = [
    ['食用菌', 'VF'], ['树液与花序汁', 'ST'], ['种仁及其他', 'MU'],
    ['禽类加工品', 'AD'], ['水产干制品', 'IV'], ['蔬菜汁', 'JV'],
    ['鱼皮与鱼鳔', 'WL'],
]
index = {
    "WC": 0, "WD": 1, "WF": 4, "WS": 5, "IM": 6, "MO": 7, "MM": 9, "ML": 10,
    "PE": 11, "PF": 12, "PM": 13, "PO": 14, "FI": 15, "FT": 16, "FB": 17,
    "FC": 18, "FP": 20, "FS": 21, "GC": 22, "HH": 24, "HS": 25, "SO": 27,
    "SB": 28, "TN": 29, "VB": 30, "VA": 31, "VC": 32, "VO": 33, "VL": 34,
    "VP": 35, "VD": 36, "VR": 37, "VS": 38, "FA": 40, "FM": 42, "MD": 43,
    "CF": 44, "JF": 45, "DM": 46, "DT": 47, "OC": 48, "OR": 49, "DF": 52,
    "DH": 53, "DV": 54, "SM": 28, "VF": 57, "ST": 58, "MU": 59, "AD": 60,
    "IV": 61, "WL": 63,
}
assert len(original['groups']) == 57


def lines_on(page):
    for block in source[page-1].get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            value = " ".join("".join(s["text"] for s in line["spans"]).split())
            if value:
                x, y = line["bbox"][:2]
                yield round(x), y, value


def table(page):
    # Only the first column contains identifiers. Other columns include
    # references to codes elsewhere. PDF extraction order is not row order.
    lines = list(lines_on(page))
    for x, y, key in lines:
        if x >= 100 or not re.fullmatch(r'[A-Z]{2} \d{4}', key):
            continue
        cells = sorted((abs(v-y), s) for u, v, s in lines if u > 100 and abs(v-y) < 5)
        if not cells:
            # Wrapped cells, checked visually in this edition.
            assert (page, key) in {(76, 'VR 0604'), (80, 'VR 0504'), (209, 'DF 0026'), (231, 'JF 0026')}
            if page > 126:
                continue
        elif re.match(r'(?i)(?:sub)?group', cells[0][1]):
            continue
        following = sorted((v, s) for u, v, s in lines if u > 100 and 5 < v-y < 27)
        yield key, following[0][1] if following else ''


def illustration(page, key, next_line):
    if page > 126 or key == 'HS 3282' or re.search(' [×x] ', next_line):
        return ''
    key_match = re.match(r'([A-Z][a-z-]+ [a-z-]+)\b', next_line)
    return key_match[1] if key_match and key_match[1] in botany else ''


rows = []
cross = defaultdict(list)
seen = set()
parts = (range(7, 127), range(127, 171), range(174, 178), range(181, 186),
         range(209, 233), range(236, 248))
for part in parts:
    for page in part:
        for code, following in table(page):
            assert (page, code) not in seen
            seen.add((page, code))
            if code in existing:
                cross[code].append(page)
                continue
            if (page, code) not in gloss:
                assert page > 126, (page, code)
                continue
            title, mode = gloss.pop((page, code))
            group = index[code[:2]]
            if code == 'WS 0974':  # mantis shrimp
                group = 0
            if title in ('胡萝卜汁', '羽衣甘蓝汁'):
                group = 62
            taxon = illustration(page, code, following)
            uid = 'CXA-' + str(page) + '-' + code.replace(' ', '')
            rows.append([uid, title, group, taxon, code, page, mode])

assert not gloss, list(gloss)[:4]
assert len(rows) == 1046 and len({r[0] for r in rows}) == len(rows)
assert sum(page <= 126 for page, _ in seen) == 1123
assert sum(r[5] <= 126 for r in rows) == 684
assert all(r[4] not in existing for r in rows)
print(len(rows), 'supplemental codes by page,', len(cross), 'matched codes,',
      sum(bool(r[3]) for r in rows), 'botanical links,', Counter(r[6] for r in rows))
out = dict(groups=groups, references=cross, rows=rows)
(database / 'cxa.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
