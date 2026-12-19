"""Download freely licensed thumbnails for cultivar index. Metadata and image kept together."""
import re,json,time,io,warnings
from bs4 import BeautifulSoup,MarkupResemblesLocatorWarning
from PIL import Image,ImageOps
from photos import api,ses
from pathlib import Path
warnings.filterwarnings('ignore',category=MarkupResemblesLocatorWarning)

def save_batch(batch,meta,base,results):
 for n in range(0,len(batch),25):
  pending=batch[n:n+25]
  pages=api('commons',prop='imageinfo',titles='|'.join('File:'+x[2] for x in pending),iiprop='extmetadata|url',iiurlwidth=250,redirects=1)
  for taxon,q,file in pending:
   try:
    p=next(p for p in pages if p['title'][5:].replace('_',' ')==file)
    img=p['imageinfo'][0];m=img['extmetadata']
    def get(k):return BeautifulSoup(m.get(k,{}).get('value',''),'lxml').get_text(' ',strip=True)
    lic=get('LicenseShortName')
    if not re.fullmatch(r'CC BY(-SA)? [1-4]\.[0-9]( [a-z][a-z])?|CC0|Public domain',lic):continue
    artist=get('Artist');attr=get('Attribution')
    if attr and artist not in attr:artist=attr+' / '+artist
    if len(artist)>260 or re.search('e-?mail|contact me|@.{1,15}\\.|copyrighted',artist,re.I):continue
    if lic.startswith('CC BY') and (not artist or not get('LicenseUrl').startswith(('http://creativecommons.org/','https://creativecommons.org/'))):continue
    thumb=img.get('thumburl',img.get('url','')).split('?')[0]
    if not thumb.startswith(('https://thumb.wikimedia.org/','https://upload.wikimedia.org/')):continue
    time.sleep(.38)
    r=ses.get(thumb,timeout=20)
    if r.status_code==429:time.sleep(max(60,int(r.headers.get('Retry-After','60'))))
    r.raise_for_status()
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(r.content)))
    if min(im.size)<80:continue
    im.thumbnail((260,260))
    im.save(base/(q+'.webp'),quality=79)
    results[q]=[file,artist,lic,get('LicenseUrl')or'https://commons.wikimedia.org/wiki/Commons:Public_domain',img['descriptionurl']]
   except Exception as e:print('skipped',q,file,str(e)[:64],flush=True)
  meta.write_text(json.dumps(results,ensure_ascii=False,separators=(',',':')))
  print('batch',n,len(results),flush=True)
 
 return results
