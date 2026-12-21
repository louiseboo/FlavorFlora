"""Draw structures locally from PubChem identifiers using RDKit.

Inputs are JSON snapshots of PUG View annotations and PUG REST properties.
See SOURCES.md. No spelling similarity or number-only match between E and INS
is used to attribute molecular identity to a food.
"""
from collections import Counter
from pathlib import Path
import argparse
import json
import re
from urllib.parse import urlparse
from xml.etree import ElementTree as ET

from rdkit import Chem, rdBase
from rdkit.Chem import rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public/data'
CC = 'https://pubchem.ncbi.nlm.nih.gov/compound/'
LABEL = re.compile(r'^(?:C|H|[A-Z])[\w+-]*$')


def read(path):
    return json.loads(Path(path).read_text())


def save(name, data):
    dst = DATA / (name + '.json')
    dst.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False))


def render(mol):
    drawer = rdMolDraw2D.MolDraw2DSVG(480, 246)
    opt = drawer.drawOptions()
    opt.clearBackground = False
    opt.padding = 0.08
    opt.bondLineWidth = 2.65
    opt.maxFontSize = 29
    opt.updateAtomPalette({
        6: (.08, .28, .19), 8: (.66, .17, .11), 7: (.04, .28, .50),
        16: (.52, .33, .07), 9: (.10, .39, .28), 17: (.13, .38, .25),
        35: (.52, .19, .09), 15: (.56, .31, .06), 53: (.34, .19, .45),
    })
    rdMolDraw2D.PrepareAndDrawMolecule(drawer, mol)
    drawer.FinishDrawing()
    # Keep only drawn paths and numeric style attributes from RDKit. In
    # particular, never transport API-supplied SVG or HTML to the browser.
    drawing = ET.fromstring(drawer.GetDrawingText())
    out = []
    for path in drawing:
        attrs = path.attrib
        assert path.tag == '{http://www.w3.org/2000/svg}path', path.tag
        d = ' '.join(attrs['d'].split())
        assert re.fullmatch(r'[MLCZQAHVmlczqahvetsST0-9., +\-]+', d)
        styles = {}
        for pair in attrs.get('style', '').split(';'):
            if pair:
                k, v = pair.split(':')
                styles[k] = v
        ink = attrs.get('fill', styles.get('fill', 'none'))
        pen = styles.get('stroke', 'none')
        assert all(re.fullmatch('none|#[A-Fa-f0-9]{6}', c) for c in (ink, pen))
        spec = ''
        if ink != 'none':
            spec += ' fill="' + ink + '"'
        if pen != 'none':
            spec += ' stroke="' + pen + '"'
            width = styles['stroke-width'].removesuffix('px')
            assert re.fullmatch('[0-9.]+', width)
            if width != '2.6':
                spec += ' stroke-width="' + width + '"'
        if 'stroke-dasharray' in styles:
            dash = styles['stroke-dasharray']
            assert re.fullmatch('[0-9., ]+', dash)
            spec += ' stroke-dasharray="' + dash + '"'
        assert spec
        out.append('<path d="' + d + '"' + spec + '/>')
    assert out
    return ''.join(out)


def draw(prop):
    structure = prop['SMILES']
    mol = Chem.MolFromSmiles(structure)
    if not mol or mol.GetNumAtoms() > 136 or '*' in structure:
        return None
    try:
        formula = rdMolDescriptors.CalcMolFormula(mol)
        if formula != prop['MolecularFormula'] or not LABEL.fullmatch(formula):
            return None
        title = prop['Title']
        assert not any(c in title for c in '<>')
        return [title, formula, str(prop['MolecularWeight']), render(mol)]
    except Exception as exc:
        raise RuntimeError((prop['CID'], structure, prop['Title'])) from exc


def normalize(text):
    return re.sub(r'[^a-z0-9]', '', text.lower())


def catalog(cache, selected):
    flavors = read(cache / 'flavor-code.json')
    ins = read(cache / 'ins-code.json')
    by_id = read(cache / 'flavor-chem.json') | read(cache / 'ins-chem.json')
    by_id.update({str(v['CID']): v for k, v in selected.items() if k.startswith('S0') or k.startswith('S1')})
    e_codes = {normalize(key): key for key in ins}
    gb, additives = read(DATA / 'gb.json'), read(DATA / 'additives.json')
    names = {}
    ins_names = {}
    seen = {}
    counter = Counter()

    def match(cid):
        if str(cid) not in by_id:
            return False
        if cid not in seen:
            assert by_id[str(cid)]['CID'] == cid
            seen[cid] = draw(by_id[str(cid)])
        return bool(seen[cid])

    for uid, name, table, _, _, codes, _, _, fema in gb:
        if table.startswith('B.'):
            linked = flavors.get(fema, [])
            if len(linked) == 1:
                _, url, cids = linked[0]
                if urlparse(url).netloc == 'www.femaflavor.org' and url.startswith('https://'):
                    names[uid] = url
                # Natural extracts and sorts of essential oils are never
                # equated with one isolated compound, even for a single CID.
                if table == 'B.3' and 0 < len(cids) <= 4 and all(match(cid) for cid in cids):
                    ins_names[uid] = [['FEMA ' + fema, cid] for cid in cids]
            if table == 'B.3' and uid not in ins_names and uid in selected:
                cid = selected[uid]['CID']
                if match(cid):
                    ins_names[uid] = [['名称对照', cid]]
        elif table == 'A.1':
            exact = []
            for k in codes.split(','):
                if k in ins and match(ins[k][0]):
                    exact.append(['INS ' + k, ins[k][0]])
            if exact:
                ins_names[uid] = exact
        if uid in ins_names:
            counter[table] += 1
    for code, _, title, *_ in additives:
        source = e_codes.get(normalize(code[1:]))
        if not source:
            continue
        cid, src_name = ins[source]
        if normalize(title) == normalize(src_name) and match(cid):
            ins_names[code] = [['INS ' + source, cid]]
            counter['matched by English name and code'] += 1
    props = {k: v for k, v in sorted(seen.items()) if v}
    print('appendix', counter, 'structures', len(props), 'FEMA references', len(names), 'withheld', sum(not v for v in seen.values()))
    return {'diagrams': props, 'substances': ins_names, 'links': names}


def natural(selected):
    names, drawings = {}, {}
    for chinese, prop in selected.items():
        cid = prop['CID']
        if re.fullmatch('S[0-9]{4}', chinese):
            continue
        if cid not in drawings:
            drawings[cid] = draw(prop)
        if drawings[cid]:
            names[chinese] = cid
    core = read(DATA / 'phytochem.json')['compounds']
    missing = set(core.values()) - names.keys()
    if missing:
        print('no single verified structure for', sorted(missing))
    diagrams = {key: item for key, item in sorted(drawings.items()) if item}
    d = read(DATA / 'dossiers.json')
    entries = read(Path(__file__).with_name('associations.json'))
    for k, labels in entries.items():
        assert len(labels) == len(set(labels)) and labels
        assert all(word in names and word in d[k]['chem'] for word in labels), k
    print('natural products', len(names), len(diagrams), 'annotations', len(entries))
    return {'diagrams': diagrams, 'names': names, 'entries': entries}


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('pug_tables', type=Path)
    p.add_argument('curated_records', type=Path)
    p.add_argument('--catalog-only', action='store_true')
    p.add_argument('--natural-only', action='store_true')
    args = p.parse_args()
    records = read(args.curated_records)
    print('RDKit', rdBase.rdkitVersion)
    if not args.natural_only:
        save('substances', catalog(args.pug_tables, records))
    if not args.catalog_only:
        save('constituents', natural(records))
