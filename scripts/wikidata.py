"""Match unique exact scientific names to CC0 Wikidata fields and Commons file links."""
import json,time,requests,re
from urllib.parse import unquote
from pathlib import Path
import opencc
cc=opencc.OpenCC('t2s')
p=Path('.cache/ids');p.mkdir(exist_ok=True)
s=requests.Session()
s.headers.update({'User-Agent':'FlavorFloraAtlas/1.0 (https://github.com/louiseboo/FlavorFlora; botany and food education)'})
def read(name):return json.load(open('public/data/'+name+'.json'))
names=list(dict.fromkeys([r[0] for r in read('crops')]+[r[1]for r in read('world')['rows']]))
def fetch(seq,k):
 f=p/(str(k)+'.json')
 if f.exists():return json.loads(f.read_text())
 query="""SELECT ?name ?taxon ?img ?zh ?en WHERE { VALUES ?name {%s}
 ?taxon wdt:P225 ?name.
 OPTIONAL {?taxon wdt:P18 ?img}
 OPTIONAL {?taxon rdfs:label ?zh FILTER(LANG(?zh)="zh")}
 OPTIONAL {?taxon rdfs:label ?en FILTER(LANG(?en)="en")}
 }"""%' '.join(json.dumps(n,ensure_ascii=False) for n in seq)
 for attempt in range(3):
  try:
   r=s.get('https://query.wikidata.org/sparql',params=dict(format='json',query=query),timeout=40)
   if r.status_code==429:time.sleep(max(60,int(r.headers.get('Retry-After','60'))))
   if r.status_code in [400,414]:break
   r.raise_for_status()
   rows=r.json()['results']['bindings'];matches={}
   for row in rows:
    val=lambda x:row.get(x,{}).get('value','')
    name=val('name');q=val('taxon').split('/')[-1];im=unquote(val('img').split('Special:FilePath/')[-1]).replace('_',' ')
    if name not in seq or not re.fullmatch('Q[0-9]+',q):continue
    zh=cc.convert(val('zh'));en=val('en')
    if not re.search('[一-龥]',zh):zh=''
    if en.lower()==name.lower():en=''
    item=matches.setdefault(name,{}).setdefault(q,[q,'',zh,en])
    if im and re.search(r'\.(?:png|jpe?g|webp)$',im,re.I) and not item[1]:item[1]=im
   out={n:next(iter(x.values()))for n,x in matches.items()if len(x)==1}
   f.write_text(json.dumps(out,ensure_ascii=False))
   time.sleep(2.2);return out
  except Exception as e:print('retry',k,str(e)[:100],flush=True);time.sleep(8*(attempt+1))
 if len(seq)>30:
  h=len(seq)//2
  return {**fetch(seq[:h],str(k)+'a'),**fetch(seq[h:],str(k)+'b')}
 raise ValueError(k)
if __name__=='__main__':
 result={}
 for k in range(0,len(names),135):
  chunk=fetch(names[k:k+135],k);result.update(chunk)
  print(k,len(chunk),sum(bool(v[1])for v in chunk.values()),flush=True)
 Path('.cache/wd.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
