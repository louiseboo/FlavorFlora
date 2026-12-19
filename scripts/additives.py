"""ODbL extract, keep as separate database from the author profiles."""
import re,json,requests,time,opencc
from pathlib import Path
d=json.load(open('.cache/additives'))
rows=[]
for k,x in d.items():
 if not re.match(r'^[a-z]+:e\d',k):continue
 code=k.split(':')[1].upper()
 names=x.get('name',{})
 en=names.get('en','').split(' - ')[-1]
 zh=names.get('zh','').split(' - ')[-1]
 if not en:continue
 f=x.get('additives_classes',{}).get('en','').replace('en:','')
 q=x.get('wikidata',{}).get('en','')
 rows.append([code,zh,en,f,q if re.fullmatch(r'Q\d+',q) else ''])
ids=list(set(v[4] for v in rows if not v[1] and v[4]))
labels={};c=opencc.OpenCC('t2s')
for i in range(0,len(ids),45):
 try:
  time.sleep(1)
  r=requests.get('https://www.wikidata.org/w/api.php',params={'action':'wbgetentities','format':'json','props':'labels','ids':'|'.join(ids[i:i+45]),'languages':'zh-cn|zh|zh-hans|zh-tw'},headers={'User-Agent':'FlavorFloraAtlas/1.0 (https://github.com/louiseboo/FlavorFlora)'},timeout=12)
  for id,entity in r.json()['entities'].items():
   if entity.get('labels'): labels[id]=c.convert(next(iter(entity['labels'].values()))['value'])
 except Exception as e: print(e)
for a in rows:
 if not a[1] and a[4] in labels:a[1]=labels[a[4]]
for row in rows: row[1]=c.convert(row[1])
rows.sort(key=lambda r:(int(re.match('E(\\d+)',r[0])[1]),r[0]))
print(len(rows),sum(bool(v[1])for v in rows))
Path('public/data/additives.json').write_text(json.dumps(rows,ensure_ascii=False))
