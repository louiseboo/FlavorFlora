"""Check literal and typographic re-use of titles in the two USDA tables.

An identical string is not an identical laboratory sample. Preserve every
identifier. Reject an ambiguous grouping rather than pairing it arbitrarily.
"""
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public' / 'data'


def load(name):
    return json.loads((DATA / (name + '.json')).read_text())['rows']


groups = defaultdict(list)
ids = set()
for src in ('food', 'composition'):
    for row in load(src):
        if src == 'food':
            uid, name, _, energy = row[:4]
        else:
            if not row[0].startswith('F'):
                continue
            uid, name, energy = int(row[0][1:]), row[3], row[5][0]
        assert uid not in ids
        ids.add(uid)
        # Sorting only. Distinct names with removed punctuation are *not*
        # included in the literal-name total.
        normalized = re.sub('[^a-z0-9]+', ' ', name.lower()).strip()
        assert normalized
        groups[normalized].append([str(row[0]), name, energy])

result = []
for key in sorted(groups):
    samples = groups[key]
    if len(samples) < 2:
        continue
    assert len(samples) == 2
    left, right = samples
    rule = 'exact' if left[1] == right[1] else 'similar'
    result.append([rule, left, right])

out = ROOT / 'src' / 'folios' / 'matched.json'
out.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(ids), 'distinct USDA IDs,', len(result), 'pairs,', sum(p[0] == 'exact' for p in result), 'literal')
