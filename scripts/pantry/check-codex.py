"""Check all preserved FAO/WHO Codex online source records. No website accounts required."""
from pathlib import Path
import sys
import json
from collections import Counter
from lxml import html
import requests

source = 'https://codex.fao.org/codex-texts/codex-online-databases/pesticides-residues/commodity-categories'
if len(sys.argv) > 1:
    body = Path(sys.argv[1]).read_bytes()
else:
    res = requests.get(source, timeout=50)
    res.raise_for_status()
    body = res.content
dom = html.fromstring(body, parser=html.HTMLParser(encoding='utf-8'))
items = dom.xpath('//li[@data-item-type="Commodity"]')


def field(node, key="label"):
    return next((' '.join(x.text_content().split()) for x in node.iter('span')
                 if 'category-' + key in x.get('class', '')), '')


facts = {item.get('data-commodity-id'): (
    field(item), field(item, 'code'), field(next(item.iterancestors('li')))
) for item in items}
data = json.loads(Path('public/data/codex.json').read_text())
assert len(data['rows']) == 1510
for uid, _, group, name, code in data['rows']:
    expected = tuple(' '.join(x.split()) for x in (name, code, data['groups'][group][1]))
    if facts.get(uid) != expected:
        raise ValueError((uid, expected, facts.get(uid)))
used = {r[0] for r in data['rows']}
print('Verified', len(used), 'identifiers, labels, codes and source groups against', len(items), 'items.')
unindexed = Counter(g for key, (_, _, g) in facts.items() if key not in used)
print('Outside this selection:', sum(unindexed.values()), 'in', len(unindexed), 'groups')
