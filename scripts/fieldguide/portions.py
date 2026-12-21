"""Read original FDC IDs, gram weights and water from the SR Legacy JSON ZIP."""
from collections import Counter
from pathlib import Path
import json
import sys
import zipfile


def portions(rows, archive):
    result = {}
    with zipfile.ZipFile(archive) as z:
        files = [f for f in z.namelist() if f.endswith('.json')]
        assert len(files) == 1
        # Source JSON is emitted one food per line, with trailing , or ]}.
        source = z.open(files[0])
        assert b'SRLegacyFoods' in next(source)
        for line in source:
            if not line.startswith(b'{'):
                continue
            obj, _ = json.JSONDecoder().raw_decode(line.decode('utf-8'))
            fid = obj['fdcId']
            assert fid in rows and rows[fid][1] == obj['description'] and fid not in result
            water = next((r.get('amount') for r in obj['foodNutrients']
                          if r.get('nutrient', {}).get('id') == 1051), None)
            assert water is None or 0 <= water <= 100
            measures = []
            for x in sorted(obj['foodPortions'], key=lambda p: p['sequenceNumber']):
                label = x.get('modifier')
                if not label or not (x.get('amount', 0) > 0 and x.get('gramWeight', 0) > 0):
                    continue
                entry = [x['amount'], label, x['gramWeight']]
                if entry not in measures:
                    measures.append(entry)
            result[fid] = [water, measures]
    assert result.keys() == rows.keys()
    return result


if __name__ == '__main__':
    base = Path(__file__).resolve().parents[2] / 'public/data'
    records = json.loads((base / 'food.json').read_text())['rows']
    table = portions({r[0]: r for r in records}, sys.argv[1])
    (base / 'measures.json').write_text(
        json.dumps(table, ensure_ascii=False, separators=(',', ':')) + '\n')
    print('records', len(table), 'with water', sum(w is not None for w, _ in table.values()),
          'with measures', sum(bool(v) for _, v in table.values()),
          'portion options', sum(len(v) for _, v in table.values()))
