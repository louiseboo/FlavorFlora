"""Merge accepted exact name links and the checked file manifest."""
import json
from pathlib import Path
lookup={}
for f in Path('.cache/ids').glob('*.json'):lookup.update(json.loads(f.read_text()))
credit=json.loads(Path('.cache/cropimages.json').read_text())
def dump(key,table):Path('public/data/'+key+'.json').write_text(json.dumps(table,ensure_ascii=False,separators=(',',':')))
dump('wikilinks',lookup);dump('credits',credit)
print(len(lookup),sum(bool(r[1])for r in lookup.values()),len(credit))
