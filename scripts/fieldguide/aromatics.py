"""Build the illustrated reading notes for table B.2 of GB 2760—2024.

Run from the project root with RDKit installed. Re-run after repacking portraits.
Table identifiers, not row numbers, are stable. ~ means an example only and !
marks a name conflict. The relation is separate from the food equivalence map.
"""
import json
import re
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path

from structures import draw

folder = Path(__file__).parent
data = Path('public/data')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def observations():
    out = {}
    for line in (folder / 'natural.txt').read_text(encoding='utf-8').splitlines():
        numbers, ref, term, note = line.split('|')
        assert ref and term and len(note) >= 14, line
        for group in numbers.split(','):
            ends = [int(s) for s in group.split('-')]
            for n in range(ends[0], ends[-1] + 1):
                code = f'N{n:03d}'
                assert code not in out, code
                out[code] = (ref, term, note)
    return out


def build():
    standard = read(data / 'gb.json')
    notes = observations()
    assert set(notes) == {r[0] for r in standard if r[2] == 'B.2'}
    records = {r[0]: r for r in read(Path('src/folios/index.json'))}
    folios = read(data / 'dossiers.json')
    registry = read(data / 'plateCredits.json')
    originals = read(data / 'credits.json')
    plants = read(data / 'portraits.json')
    extras = read(folder / 'natural-photos.json')
    structures = read(folder / 'natural-compounds.json')
    media, credits, entries, diagrams, compounds = {}, {}, {}, {}, {}
    refs = defaultdict(list)
    species = set()
    for index, (code, title, *rest) in enumerate(standard):
        if code not in notes:
            continue
        target, term, note = notes[code]
        kind = {'!': '辨名对照', '~': '相关举例'}.get(target[0], '原料观察')
        ref = target.lstrip('!~')
        page = entries[code] = dict(index=index, title=title, term=term, note=note, kind=kind)
        if code in structures:
            props = structures[code]
            cid = props['CID']
            diagrams[cid] = draw(props)
            assert diagrams[cid], code
            compounds[code] = [['名称对照', cid]]
        if ref.startswith('@'):
            assert code in compounds, code
            page['kind'] = '结构对照'
            continue
        if ref.startswith('#'):
            assert ref[1:] in ('distillate', 'wood', 'enzyme')
            page.update(art=ref[1:], kind='图解')
            continue
        if '@' in ref:
            key, picture = ref.split('@')
            plate = records[key]
            gallery = folios[key]['photos']
            number = next(i for i, row in enumerate(gallery) if row[0] == picture)
            caption = gallery[number][2]
            page.update(key=key, slide=number, subject=plate[1], name=plate[3], caption=caption)
            refs[key].append([index, code, title, kind])
        else:
            name = ref.replace('_', ' ')
            species.add(name)
            page['name'] = name
            if name in extras:
                picture, typ, credit = extras[name]
                payload = Path(f'public/aromatics/{picture}.webp').read_bytes()
                assert picture == 'u' + sha256(payload).hexdigest()[:18]
                credits[picture] = credit
            else:
                picture, alias, mode = plants['subjects'][name]
                assert mode != 'group', name
                if alias:
                    page['alias'] = alias
                if picture in plants['media']:
                    meta = media[picture] = plants['media'][picture]
                    typ = meta[3]
                else:
                    typ = picture[0]
            page['caption'] = {'h': '馆藏标本', 'i': '观察实拍', 'l': '观察记录',
                               's': '种检样本'}.get(typ, '形态资料')
        page['id'] = picture
        if picture not in media and picture not in credits:
            credits[picture] = registry.get(picture) or originals[picture[1:]]
        credit = credits.get(picture) or media[picture][4:]
        assert len(credit) == 5 and credit[4].startswith('https://'), (code, credit)
    assert set(extras) <= species and set(structures) <= set(entries)
    for row in entries.values():
        assert set(re.findall(r'\bN\d{3}', row['note'])) <= set(entries), row
    save(data / 'aromatics.json', dict(entries=entries, media=media, credits=credits,
                                        diagrams=diagrams, substances=compounds))
    save(Path('src/folios/related-aromas.json'), refs)
    print(len(entries), 'notes /', len(refs), 'folios /', len(species), 'outside names /',
          len(media) + len(credits), 'images /', len(diagrams), 'diagrams')
    print(Counter(r['kind'] for r in entries.values()))


if __name__ == '__main__':
    build()
