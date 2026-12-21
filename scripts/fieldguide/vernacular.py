"""Add regional names without changing taxonomic or FDA market-name records.

Usage: python3 scripts/fieldguide/vernacular.py SOURCE_DIRECTORY
Requires opencc-python-reimplemented 0.1.7. See SOURCES.md for the four input tables.
"""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import io
import json
import re
import sys
import zipfile
from opencc import OpenCC

here = Path(__file__).resolve().parents[2] / 'public' / 'data'
sources = Path(sys.argv[1])
simplified = OpenCC('t2s').convert


def read(name, directory=here):
    return json.loads((directory / (name+'.json')).read_text())


def output(name, obj):
    (here / (name+'.json')).write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))


def clean(s):
    return '' if not s or s.strip().lower() in ('null', '-', 'n/a') else re.sub(r'\s+', ' ', s).strip()


def unique(values):
    return list(dict.fromkeys(v for v in values if v))


sea = {r[2]: r for r in read('sea')}
plants = {r[0]: r[1] for r in read('crops')}
plants.update({r[1]: r[2] for r in read('world')['rows']})
worms = read('worms', sources)
marine = {}
for name, rec in worms.items():
    # No fuzzy matching. A genus in the Seafood List is never merged with a species.
    assert name in sea and rec['kingdom'] == 'Animalia'
    genus = name.endswith(' spp.')
    assert rec['scientificname'] == name.removesuffix(' spp.')
    assert rec['rank'] in (('Genus',) if genus else ('Species','Subspecies','Variety'))
    flags = [k for k in ('Marine','Brackish','Freshwater','Terrestrial') if rec.get('is'+k) == 1]
    marine[name] = [
        rec['AphiaID'], rec['authority'], rec['status'], rec['valid_name'],
        rec['valid_authority'], rec['valid_AphiaID'], rec['phylum'], rec['class'],
        rec['order'], rec['family'], flags, rec['citation'],
    ]
output('aquatic', marine)

# Accept one-to-one, current names only. Keep the regional name and the
# scientific spelling the Taiwanese source itself used, including synonyms.
by_name = defaultdict(dict)
with zipfile.ZipFile(sources/'TaiCOL_taxon_20261030.zip') as z:
    with z.open('TaiCOL_taxon_20261030.csv') as stream:
        for row in csv.DictReader(io.TextIOWrapper(stream, encoding='utf-8-sig')):
            if row['rank'] != 'Species' or row['is_fossil'] == 'true' or row['not_official'] == 'true':
                continue
            name = row['simple_name']
            family = plants.get(name) if name in plants else worms.get(name, {}).get('family')
            if not family or row['family'] != family or not row['common_name_c']:
                continue
            if name in worms and (row['kingdom'] != 'Animalia' or name.endswith(' spp.')):
                continue
            if name in plants and row['kingdom'] not in ('Plantae','Chromista','Fungi'):
                continue
            by_name[name][row['taxon_id']] = [row['common_name_c'], row['alternative_name_c']]

labels = {}
for name, rows in by_name.items():
    if len(rows) != 1:
        continue
    key, (label, aliases) = next(iter(rows.items()))
    assert re.fullmatch('t[0-9]+', key)
    labels[name] = [key, label, '、'.join(unique(clean(x) for x in aliases.split(',')))]
markets = defaultdict(list)
for code, columns in [
        ('134250', ['代碼', '中文名稱', '俗名']),
        ('24403', ['圖號', '中名', '俗名'])]:
    for row in read('tw-' + code, sources):
        name = clean(row.get('學名'))
        if name not in sea or name not in marine or name.endswith(' spp.'):
            continue
        data = [clean(row.get(k)) for k in columns]
        if data[0] and data[1] and [code, *data] not in markets[name]:
            markets[name].append([code, *data])

# Conversion is for search and compact display only. Never rewrite the credited source.
names = {}
for name in sorted(set(labels) | set(markets)):
    rec = labels.get(name)
    rows = markets.get(name, [])
    forms = unique((rec[1:] if rec else []) + [label for entry in rows for label in entry[2:]])
    names[name] = [rec, rows, simplified('¦'.join(forms))]
output('otherNames', names)
print('WoRMS', len(marine), Counter(v[2] for v in marine.values()))
print('TaiCOL', len(labels), 'market', len(markets), 'combined', len(names),
      'aquatic', len(sea.keys() & names.keys()), 'botany', len(plants.keys() & names.keys()))
