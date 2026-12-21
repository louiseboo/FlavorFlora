"""Rebuild links to sea names and FoodOn terms from reviewed source identifiers.

No inferred links. Do not use a taxonomic equivalence as a substitute for
a particular edible part, a commercial label or a measurement.
"""
from collections import defaultdict
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'src' / 'folios'
DATA = ROOT / 'public' / 'data'


def load(path):
    return json.loads(path.read_text())


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')


def main():
    profiles = load(DATA / 'dossiers.json')
    other_names = load(DATA / 'otherNames.json')
    rows = load(SRC / 'index.json')
    cards = {c[0]: c for c in rows}
    routes = load(SRC / 'lookup.json')
    indexed = defaultdict(list)

    def legible(name):
        # Omit private-use glyphs from compact labels. Long-form sources
        # still preserve the original name list alongside the source link.
        return name.strip() and not re.search('[\ue000-\uf8ff]', name)
    for record in profiles.values():
        refs = [a for a in record.pop('references', []) if a[0] not in ('sea', 'forms')]
        if refs:
            record['references'] = refs
        record.pop('seaNames', None)

    for tab, pos in [('sea', 5), ('forms', 0)]:
        table = {r[pos]: r for r in load(DATA / (tab + '.json'))}
        mapping = routes['bySource'][tab]
        for uid, key in mapping.items():
            row = table[uid]
            profile = profiles[key]
            card = cards[key]
            thumb = routes['thumbnail'][tab].get(uid, card[6])
            assert any(p[0] == thumb for p in profile['photos']), (tab, uid, key)
            if tab == 'sea':
                _, marker, science, market, common, _, cn = row
                assert science == card[3] and 'seaNames' not in profile
                tai, fisheries, simplified = other_names.get(science, [None, [], ''])
                local = [tai[1], tai[2]] if tai else []
                for _, _, label, synonyms in fisheries:
                    local.extend([label, synonyms])
                tw = list(dict.fromkeys(s.strip() for s in re.split('[、，,；]', '、'.join(filter(None, local))) if legible(s)))
                profile['seaNames'] = [cn, common, tw]
                label = ' · '.join(filter(None, [cn, common, science]))
                terms = [cn, common, *tw, *re.split('[¦、，,；]', simplified or '')]
                # Preserve multi-word English phrases for full-text lookup.
                words = [w for w in dict.fromkeys(terms) if legible(w) and w not in card[1:4] and w not in card[5].split(' ')]
                card[5] = ' '.join([card[5], *[w for w in words if ' ' + w + ' ' not in ' ' + card[5] + ' ']]).strip()
            else:
                label = row[1] + ' · FOODON:' + uid
            indexed[key].append([tab, uid, label])
        print(tab, len(mapping), 'source IDs,', len(set(mapping.values())), 'topics')
    for key, refs in indexed.items():
        profiles[key].setdefault('references', []).extend(refs)
    save(SRC / 'index.json', rows)
    save(DATA / 'dossiers.json', profiles)


if __name__ == '__main__':
    main()
