"""Save reviewed Commons photographs as scaled WebP with attribution."""
from photos import *
from bs4 import BeautifulSoup
from PIL import Image, ImageOps
import io,re
path=pathlib.Path('src/photos.json')
meta=json.loads(path.read_text()) if path.exists() else {}
pending=[]
for line in open('scripts/selection.txt'):
 fields=line.split()
 if not fields:continue
 i=int(fields[0])
 for j,field in enumerate(fields[1:]):
  if field=='-':continue
  n,label=field.split(':')
  name=options(i)[int(n)]
  key=f'{i}-{n}'
  if key not in meta:pending.append((key,name,label))
  else:meta[key][0]=label
for start in range(0,len(pending),10):
 chunk=pending[start:start+10]
 pages=api('commons',prop='imageinfo',titles='|'.join('File:'+x[1] for x in chunk),iiprop='extmetadata|url',iiurlwidth=500,redirects=1)
 for key,name,label in chunk:
  try:
   p=next(p for p in pages if p['title'][5:].replace('_',' ')==name.replace('_',' '))
   data=p['imageinfo'][0];m=data['extmetadata']
   get=lambda k:BeautifulSoup(m.get(k,{}).get('value',''),'lxml').get_text(' ',strip=True)
   license=get('LicenseShortName')
   if not re.match('^(CC BY(-SA)? [1-4]\\.[0-9]( [a-z][a-z])?|CC0|Public domain)$',license):raise ValueError(license)
   artist=get('Artist')
   if license.startswith('CC BY') and not artist:raise ValueError('no credit')
   if len(artist)>1800:raise ValueError('long artist')
   time.sleep(.55)
   url=data.get('thumburl',data['url']).split('?')[0]
   res=ses.get(url,timeout=20)
   if res.status_code==429:time.sleep(50)
   res.raise_for_status()
   im=ImageOps.exif_transpose(Image.open(io.BytesIO(res.content)))
   im.thumbnail((660,660))
   im.save(f'public/photos/{key}.webp',quality=88)
   meta[key]=[label,name,artist,license,get('LicenseUrl') or 'https://commons.wikimedia.org/wiki/Commons:Public_domain',data['descriptionurl']]
   path.write_text(json.dumps(meta,ensure_ascii=False,indent=1))
   print(key,'ok',flush=True)
  except Exception as err:print('failed',key,name,str(err)[:120],flush=True)
path.write_text(json.dumps(meta,ensure_ascii=False,indent=1))
