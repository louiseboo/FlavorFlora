"""Fill gaps with attributed open photos. Keep no personal or location metadata beyond the public credit."""
import json,re,io,time
from pathlib import Path
from PIL import Image,ImageOps
from photos import ses

def read(name):return json.loads(Path('public/data/'+name+'.json').read_text())
p=Path('.cache/naturalist');p.mkdir(exist_ok=True)
links=read('wikilinks');credit=read('credits')
names=list(dict.fromkeys(['Rubus chingii']+[x[0]for x in read('crops')]))
def findid(n):
 r=links.get(n,[])
 return r[4]if len(r)>4 else r[0]if r else ''
need=[n for n in names if findid(n) not in credit]
approved={'http://creativecommons.org/licenses/by/4.0/':'CC BY 4.0','http://creativecommons.org/publicdomain/zero/1.0/':'CC0'}
print('Checking',len(need),flush=True)
total=0
for idx,n in enumerate(need):
 full=names.index(n)
 key='OBS'+str(full)
 memo=p/(key+'.json')
 if memo.exists():continue
 time.sleep(.65)
 try:
  query={'scientificName':n,'limit':24,'mediaType':'StillImage','datasetKey':'50c9509d-22c7-4a22-a47d-8c48425ef4a7','occurrenceStatus':'PRESENT'}
  r=ses.get('https://api.gbif.org/v1/occurrence/search',params=query,timeout=15)
  if r.status_code==429:time.sleep(max(60,int(r.headers.get('Retry-After','60'))))
  r.raise_for_status()
  choices=[]
  for o in r.json()['results']:
   if o.get('species')!=n or o.get('taxonRank')!='SPECIES':continue
   for f in o['media']:
    license_url=str(f.get('license','')).replace('https:','http:')
    if license_url not in approved:continue
    artist=f.get('rightsHolder')or f.get('creator')or''
    if not artist or len(artist)>95 or re.search('@|https?:|[0-9]{7}',artist,re.I):continue
    ref=f.get('references','')
    match=re.fullmatch(r'https://www.inaturalist.org/photos/([0-9]+)',ref)
    if not match:continue
    url=f.get('identifier','')
    if not re.fullmatch('https://inaturalist-open-data.s3.amazonaws.com/photos/'+match[1]+'/original[.](?:jpg|png|jpeg)',url,re.I):continue
    choices.append((url.replace('/original.','/small.'),['iNaturalist · '+n+' #'+match[1],artist,approved[license_url],license_url.replace('http:','https:'),ref]))
  ok=None
  for url,val in choices[:3]:
   time.sleep(.28)
   res=ses.get(url,timeout=12)
   if res.status_code==429:time.sleep(90)
   if not res.ok:continue
   im=ImageOps.exif_transpose(Image.open(io.BytesIO(res.content)))
   if min(im.size)<85:continue
   im.thumbnail((260,260));im.save(p/(key+'.webp'),quality=80)
   ok=val;total+=1;break
  memo.write_text(json.dumps([n,key,ok],ensure_ascii=False))
  if idx%20==0:print(idx,n,total,flush=True)
 except Exception as err:print('omitted',idx,n,str(err)[:50],flush=True)
print('finished',len(need),total)
