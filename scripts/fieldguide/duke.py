"""Extract named plant constituents from the USDA Dr. Duke CSV archive.

Use exact scientific names. Preserve separate tissues. No inference of
concentration, aroma impact, food safety, or absence from a missing record.
"""
from collections import defaultdict
from pathlib import Path
import csv
import io
import json
import re
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public/data'
LOCAL = Path(__file__).parent
FOLIOS = ROOT / 'src/folios'


def load(path):
    return json.loads(path.read_text())


def write(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n')


def extract(archive, taxa):
    def stream(key):
        data = archive.read(key + '.csv').decode('cp1252', errors='replace')
        return csv.DictReader(io.StringIO(data))

    organs = load(LOCAL / 'parts.json')
    terms = load(LOCAL / 'compounds.json')
    parts = {r['PPCO']: r['PPNA'] for r in stream('PARTS')}
    names = {r['FNFNUM']: r['TAXON'] for r in stream('FNFTAX') if r['TAXON'] in taxa}
    bibliography = {r['REFERENCE']: r['LONGREF'] for r in stream('REFERENCES')}
    plants = defaultdict(lambda: defaultdict(lambda: defaultdict(dict)))
    for r in stream('FARMACY_NEW'):
        taxon = names.get(r['FNFNUM'])
        name = r['CHEM']
        if not taxon or name not in terms:
            continue
        raw = parts.get(r['PPCO'], r['PPCO'])
        label = organs.get(raw.removesuffix(' Essent. Oil'))
        if not label:
            continue
        if raw.endswith(' Essent. Oil'):
            label += '精油'
        target = plants[taxon][label][name]
        for ref in r['REFERENCE'].split():
            target[ref] = None
    docs, rows, used = {}, {}, set()
    for sci in sorted(plants):
        items = []
        for part, findings in plants[sci].items():
            local = []
            seen = {}
            for name, cn in terms.items():
                if name not in findings:
                    continue
                for ref in findings[name]:
                    text = ' '.join(bibliography.get(ref, '').split())
                    if text and not re.search(r'@|[<>]|(?:mailto|tel):', text):
                        docs[ref] = text
                if cn not in seen:
                    seen[cn] = [name, {}]
                    used.add(name)
                    local.append(seen[cn])
                seen[cn][1].update(findings[name])
            if local:
                items.append([part, [[name, ' '.join(refs)] for name, refs in local]])
        if items:
            rows[sci] = items
    return dict(
        compounds={k: terms[k] for k in sorted(used)}, parts=rows, refs=docs,
        source='https://catalog.data.gov/dataset/dr-dukes-phytochemical-and-ethnobotanical-databases',
    )


def main(path):
    cards = load(FOLIOS / 'index.json')
    guides = load(DATA / 'guide.json')
    plants = {r[1] for r in load(DATA / 'world.json')['rows']}
    plants.update(r[0] for r in load(DATA / 'crops.json'))
    plants.update(c[3] for c in cards)
    plants.update(v[4] for v in (guides['rows'] if isinstance(guides, dict) else guides))
    with zipfile.ZipFile(path) as z:
        result = extract(z, plants)
    write(DATA / 'phytochem.json', result)
    table = load(FOLIOS / 'search.json')
    hit = 0
    for key, _, _, sci, *_ in cards:
        codes = {c: None for _, group in result['parts'].get(sci, []) for c, _ in group}
        table['topics'][key][4] = list(codes)
        hit += bool(codes)
    table['compounds'] = result['compounds']
    write(FOLIOS / 'search.json', table)
    print('USDA records', len(result['parts']), 'compounds', len(result['compounds']),
          'source references', len(result['refs']), 'folio topics', hit)


if __name__ == '__main__':
    main(sys.argv[1])
