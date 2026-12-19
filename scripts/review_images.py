"""Find stricter candidate filenames for conflicting P18 links and supplementary profiles."""
from pathlib import Path
from collections import defaultdict
import re,json,time
from photos import api
base=Path('.cache')
d=json.loads((base/'wd.json').read_text())
c=[x[0]for x in json.load(open('public/data/crops.json'))]
notes=[x.split('|')[0]for x in open('src/field-notes.txt')]
files=defaultdict(list)
for n in c:
 if d.get(n,[None,None])[1]:files[d[n][1]].append(n)
inconsistent=set()
for f,terms in files.items():
 for x in terms:
  g,s=x.split(' ')[0],x.split(' ')[-1]
  other=re.search(re.escape(g)+r' ([a-z][a-z-]{3,})\b',f)
  if (other and other[1]!=s and s.lower() not in f.lower()) or (len(terms)>1 and x.lower() not in f.lower()):
   inconsistent.add(x)
summary=base/'conflicts.json'
summary.write_text(json.dumps(sorted(inconsistent)))
missing=[n for n in notes if not d.get(n,[0,None])[1]]
names=list(dict.fromkeys(missing+sorted(inconsistent)))
aliases={'Citrus × junos':'Citrus junos','Citrus × aurantiifolia':'Citrus aurantiifolia','Vicia lens':'Lens culinaris','Chrysanthemum × morifolium':'Chrysanthemum morifolium','Wurfbainia villosa':'Amomum villosum','Citrus × microcarpa':'Citrus microcarpa','Mentha × piperita':'Mentha piperita','Bergera koenigii':'Murraya koenigii','Lanxangia tsao-ko':'Amomum tsaoko'}
store=base/'better.json'
out=json.loads(store.read_text()) if store.exists() else {}
print('review',len(names),'ambiguous',len(inconsistent),flush=True)
for i,n in enumerate(names):
 if n in out:continue
 choices=[]
 for cat in dict.fromkeys([n,aliases.get(n,n)]):
  time.sleep(.9)
  pages=api('commons',generator='categorymembers',gcmtitle='Category:'+cat,gcmlimit=60,gcmtype='file')
  for p in pages:
   file=p['title'][5:]
   if not re.search(r'\.(?:png|jpe?g|webp)$',file,re.I):continue
   if re.search(r'SaatPilot|catalog|seed co|[Pp]age \d|\b[Dd]istribution\b|[Mm]ap |[Cc]hart|[Hh]erbarium|\bBHL|[Cc]hromosomes|floral diagram|[Mm]useum',file):continue
   if cat.replace(' × ',' ').lower() not in file.replace(' × ',' ').lower():continue
   choices.append(file)
  if choices:break
 out[n]=sorted(choices,key=lambda x: (not any(k in x.lower()for k in ['fruit','flower','leaves','plant']),len(x)))[:4]
 print(i,n,len(choices),out[n][:1],flush=True)
 store.write_text(json.dumps(out,ensure_ascii=False,indent=1))
