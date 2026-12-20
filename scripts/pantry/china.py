"""Extract names, not permissions. Run with the three official PDFs in a folder."""
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

import pymupdf

folder = Path(sys.argv[1])
target = Path('public/data/cn.json')
rows = []


def tables(filename, sha, first, last):
    path = folder / filename
    accepted = {sha}
    if filename == 'gb2763.pdf':
        # The dated mirror produced byte-identical rows for all four indexed pages.
        accepted.add('98acde2f22614f184913c12bec745e7844ab1d5cbbeccf4c3617c1e064830b68')
    assert hashlib.sha256(path.read_bytes()).hexdigest() in accepted, filename
    with pymupdf.open(path) as doc:
        for p in range(first, last + 1):
            page = doc[p-1]
            tab, = page.find_tables().tables
            yield p, tab.extract()


def zh(s):
    return s.replace('\n', '').replace('(', '（').replace(')', '）').strip()


# GB 2763-2026 table A.1. We use names of example foods, not the
# applicability rules, residue limits, sampling parts or medicinal plants.
# Class labels in this table are for residue testing, not plant morphology.
subheads = {
    413: set(range(16)) - {11},
    414: {0, 2, 3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 22, 23, 25, 26},
    415: {4, 6, 7, 14, 15, 16, 17, 19, 20, 21},
    416: {0, 1, 2, 4, 5, 6, 8}
}
for pg, table in tables('gb2763.pdf', '6bfa7d05a1d5193e7a2bd87cf1e3a27847cbca3d322e357c0d2511aac32d85eb', 413, 416):
    for pos, (group, text, _) in enumerate(table[1:]):
        if group:
            group_name = zh(group)
        if group_name == '药用植物':
            continue
        kind = re.sub('（.*', '', group_name).removeprefix('干制')
        sub = ''
        if pos in subheads[pg]:
            sub, text = text.split('\n', 1)
        if pg == 415 and pos <= 2:
            sub = '皮不可食'
        if pg == 416 and pos == 2:
            # Do not infer which fat the printed shorthand "猪肉、牛肉…" describes.
            text, sub = sub, ''
        for part in zh(text).replace('等生乳', '等').split('等'):
            if not part:
                continue
            extra, _, names = part.rpartition(':')
            detail = ' · '.join(filter(None, [group_name, zh(sub), extra]))
            for name in re.split('、(?![^（）]*）)', names):
                assert name and name.count('（') == name.count('）') and ':' not in name
                rows.append(['A:' + detail + ':' + name, name, kind, detail, pg, 'A', []])

# GB 14880-2012 tables B.1, C.1 and C.2. A nutrient remains grouped with
# its chemical sources. C.2 gives a lookup name, never a dosage.
for pg, table in tables('cnsrc0.pdf', '0bc1e0d6e35e4b677579c5600330e85b5a826a38bb14bc4ff0bd06f472e1bc3c', 13, 20):
    section = 'B.1' if pg < 17 else 'C.1' if pg < 20 else 'C.2'
    for raw in table[1:]:
        if not raw[0] or raw[0].startswith('a\n'):
            continue
        name = zh(raw[0])
        refs = []
        if pg < 20:
            joined = re.sub(r'D ）\n([23])', r'D\1）', raw[1])
            joined = joined.replace('吾肯\n氏', '吾肯氏').replace('壶\n藻', '壶藻').replace('；\n', '\n')
            refs = [s.strip() for s in joined.splitlines()]
        elif name.startswith('核苷酸来源'):
            refs = name.split('：')[1].split('、')
            name = '核苷酸'
        assert all(x and not x.isnumeric() for x in refs)
        rows.append([section + ':' + name, name, '营养强化剂', '表 ' + section, pg, 'B', refs])

# NHC bulletin 2022 No. 4, attachment 1. The two animalis subspecies
# share a merged former-name cell. Preserve this qualification on both.
for pg, table in tables('cnsrc1.pdf', 'd560d08f9d6fa192971bb0e04b16621d897737150266d253cfb56e146fa0f5f0', 1, 4):
    for raw in table:
        if not (raw[0] and raw[0].isdigit()):
            continue
        name = zh(raw[3])
        latin = ' '.join(raw[6].split())
        if raw[9]:
            old, old_latin = zh(raw[9]), ' '.join(raw[12].split())
        else:
            assert name == '动物双歧杆菌乳亚种'
        rows.append(['M:' + latin, name, '食品菌种', latin, pg, 'M', [old, old_latin]])

assert len({row[0] for row in rows}) == len(rows)
print(len(rows), Counter(row[2] for row in rows), Counter(row[5] for row in rows))
target.write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':'))+'\n')
