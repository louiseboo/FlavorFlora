import json,zipfile,io,csv,opencc,re
from collections import defaultdict,Counter
from pathlib import Path
from bs4 import BeautifulSoup
from lxml import etree as ET
cv=opencc.OpenCC('t2s')
def out(n,d):
 print(n,len(d))
 Path('public/data/'+n+'.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
z=zipfile.ZipFile('.cache/tw.csv')
reader=csv.reader(io.TextIOWrapper(z.open('20_2.csv'),encoding='utf-8-sig'))
next(reader)
fields='熱量 粗蛋白 粗脂肪 總碳水化合物 膳食纖維 鈉 鈣 鐵 鉀 維生素C'.split()
foods={}
for r in reader:
 code=r[2]
 if code not in foods:foods[code]=[code,cv.convert(r[3]).replace('𫉄','薯'),cv.convert(r[0]),cv.convert(r[4]),r[5],cv.convert(r[6]),r[3]]+[None]*len(fields)
 if r[9] in fields:foods[code][7+fields.index(r[9])]=r[11].strip() or None
assert len(foods)==2213
out('local',sorted(foods.values(),key=lambda x:x[0]))
b=BeautifulSoup(open('.cache/fda2','rb'),'lxml')
sea=[]
for tr in b.select('tr'):
 row=[td.get_text(' ',strip=True) for td in tr.select('td,th')]
 if row[0] not in ['V','I','I(C)']:continue
 link=tr.select_one('a')['href']
 assert link.startswith('?set=SeafoodList&id=')
 sea.append(row+[link])
assert len(sea)==2129
names=set(x[2] for x in sea);ids={};china={}
with zipfile.ZipFile('.cache/nat.zip') as z:
 def read(f):return csv.reader(io.TextIOWrapper(z.open(f+'.csv'),encoding='utf-8-sig'))
 for rr in read('taxa'):
  if rr[4]=='Animalia' and rr[13] in names:ids[rr[0]]=rr[13]
 for lang in ('chinese-simplified','mandarin-chinese','chinese-traditional','chinese'):
  for rr in read('VernacularNames-'+lang):
   if rr[0] in ids:china.setdefault(ids[rr[0]],cv.convert(rr[1]))
for rr in sea:rr.append(china.get(rr[2],''))
print('zh',len(china))
out('sea',sea)
ns={'owl':'http://www.w3.org/2002/07/owl#','rdfs':'http://www.w3.org/2000/01/rdf-schema#','rdf':'http://www.w3.org/1999/02/22-rdf-syntax-ns#','ann':'http://www.geneontology.org/formats/oboInOwl#'}
def attr(n,s):return n.get('{'+ns['rdf']+'}'+s,'').split('/')[-1].replace('FOODON_','')
doc=ET.parse('.cache/fo')
nodes={};children=defaultdict(list)
for c in doc.findall('owl:Class',ns):
 i=attr(c,'about')
 if not i.isdigit() or c.findtext('owl:deprecated','',ns)=='true':continue
 label=c.findtext('rdfs:label','',ns)
 if not label:continue
 parents=[attr(p,'resource')for p in c.findall('rdfs:subClassOf',ns) if attr(p,'resource').isdigit()]
 for p in parents:children[p].append(i)
 nodes[i]=[i,label,parents]
seen=set()
def visit(k):
 if k in seen or k not in nodes:return
 seen.add(k)
 for a in children[k]:visit(a)
visit('00002403')
print('nodes',len(nodes),len(seen))
for i in children['00002403'][:28]:print(i,nodes.get(i,['',''])[1])
rows=[]
for k in sorted(seen):
 i,n,p=nodes[k];rows.append([i,n,[x for x in p if x in seen]])
out('forms',rows)
