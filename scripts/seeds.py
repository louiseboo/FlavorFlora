"""Direct links to the Seed Information Database via Roeland Kindt's CC BY 4.0 crosswalk.
Do not infer types or properties of seeds from a link or from a synonym.
"""
from pathlib import Path
from collections import defaultdict,Counter
import json,re
from openpyxl import load_workbook
root=Path('public/data')
def read(n):return json.loads((root/(n+'.json')).read_text())
names=set(k[1]for k in read('world')['rows'])|set(k[0]for k in read('crops'))
stand=load_workbook('.cache/SID.xlsx',read_only=True,data_only=True).worksheets[0]
matches=defaultdict(set)
for row in stand.iter_rows(min_row=8,values_only=True):
 _,taxon,duplicate,uuid,old,match,authority,wfo,final,*rest=row
 if not taxon or taxon not in names or duplicate or old!=taxon:continue
 if not isinstance(uuid,str) or not re.fullmatch('[0-9a-f]{8}-[0-9a-f-]{27}',uuid):continue
 matches[taxon].add(uuid)
links={k:next(iter(v))for k,v in sorted(matches.items())if len(v)==1}
print('SID exact links',len(links),'of which crops',sum(r[0]in links for r in read('crops')))
print('Examples',[links.get(n)for n in ['Coriandrum sativum','Cinnamomum aromaticum','Ocimum basilicum','Zea mays']])
(root/'seedlinks.json').write_text(json.dumps(links,ensure_ascii=False,separators=(',',':')))
