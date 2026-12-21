"""Build scientific-name notes from a local WCVP 2026-06 release.

python3 scripts/fieldguide/nomenclature.py /path/to/wcvp.zip
Only species, with matching family and identifier (when supplied). An accepted
name is a cross-reference, never an edit of an original row or food-use claim.
"""
import collections
import json
import re
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[2] / 'public' / 'data'
load = lambda key: json.loads((root / (key + '.json')).read_text())
archive = zipfile.ZipFile(sys.argv[1])


def records(where=None, species=True):
    with archive.open('wcvp_names.csv') as f:
        cols = f.readline().decode().strip().split('|')
        assert cols[21:24] == ['taxon_name', 'taxon_authors', 'accepted_plant_name_id']
        for line in f:
            if (species and b'|Species|' not in line) or (where and where not in line):
                continue
            row = line.decode().rstrip('\r\n').split('|')
            if len(row) == len(cols) and (not species or row[2] == 'Species'):
                yield row


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def card(r):
    pub = r[14] + r[15]
    return [r[21], r[22], r[28] or r[1], clean(pub), r[16], r[18], r[20], r[29]]


def keys(r):
    return [r[21], r[22], r[16], r[28] or r[1]]


families = {r[0]: (r[1], '') for r in load('crops')}
families.update({r[1]: (r[2], r[6]) for r in load('world')['rows']})
candidates = collections.defaultdict(list)
for row in records():
    name = row[21]
    if name not in families:
        continue
    family, identifier = families[name]
    if row[4] == family and (not identifier or identifier in (row[1], row[28])):
        candidates[name].append(row)
selected = {name: rows[0] for name, rows in candidates.items() if len(rows) == 1}
wanted = {r[23] for r in selected.values() if r[23] and r[3] in ('Synonym', 'Accepted')}
accepted = {r[0]: r for r in records(b'|Accepted|', species=False) if r[0] in wanted and r[3] == 'Accepted'}
base_ids = {r[24] for r in (*selected.values(), *accepted.values()) if r[24] and r[24] != r[0]}
bases = {}
synonyms = collections.defaultdict(list)
for row in records(species=False):
    if row[0] in base_ids:
        bases[row[0]] = keys(row)
    if row[2] == 'Species' and row[3] == 'Synonym' and row[23] in accepted and row[4] == accepted[row[23]][4]:
        synonyms[row[23]].append(keys(row) + [int(row[26] == 'T')])

out = {'records': {}, 'aliases': {}}
for name, row in sorted(selected.items()):
    linked = accepted.get(row[23]) if row[3] == 'Synonym' else None
    if linked and row[4] != linked[4]:
        linked = None
    orig = bases.get(row[24])
    out['records'][name] = [
        row[3], card(row), card(linked) if linked else None,
        orig if orig and orig[0] != name else None,
    ]
for key, rows in synonyms.items():
    name = accepted[key][21]
    if name in out['aliases']:
        raise ValueError('Ambiguous synonym list ' + name)
    rows.sort(key=lambda a: (-a[-1], a[2] or '~', a[0], a[1]))
    out['aliases'][name] = rows
target = root / 'nomenclature.json'
target.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(len(selected), 'unambiguous matches;', len(bases), 'basionyms;',
      sum(len(v) for v in synonyms.values()), 'synonyms;',
      sum(1 for rows in out['records'].values() if rows[2]), 'accepted name links')
print(collections.Counter(v[0] for v in out['records'].values()), target.stat().st_size)
