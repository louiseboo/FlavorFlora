"""Build a selection list of Commons filenames. Results must be reviewed before use."""
import requests,json,time,pathlib,sys
root=pathlib.Path('.cache')
taxa=[s.split('|') for s in open('scripts/taxa.txt').read().splitlines()]
ses=requests.Session()
ses.headers.update({'User-Agent':'FlavorFloraAtlas/1.0 (https://github.com/louiseboo/FlavorFlora; food education project)'})
def api(lang,**options):
 for n in range(5):
  try:
   time.sleep(.55)
   r=ses.get('https://'+lang+'.wikimedia.org/w/api.php' if lang=='commons' else 'https://'+lang+'.wikipedia.org/w/api.php',params=dict(action='query',format='json',**options),timeout=25)
   if r.status_code==429: time.sleep(30)
   r.raise_for_status()
   j=r.json()
   if j.get('error',{}).get('code')=='cirrussearch-too-busy-error':return []
   if 'error' in j: raise ValueError(j['error'])
   return list(j.get('query',{}).get('pages',{}).values())
  except Exception as err:
   print(str(err)[:180],flush=True);time.sleep(n*4+1)
 return []
def options(i):
 a,b=taxa[i-1]
 f=root/f'options{i}.json'
 if f.exists():return json.loads(f.read_text())
 items=[]
 for p in api('en',prop='images',imlimit=100,redirects=1,titles='|'.join(dict.fromkeys([a,b]))):
  items.extend([x['title'][5:] for x in p.get('images',[]) if x['title'].lower().endswith(('.jpg','.png','.jpeg','.webp')) and not any(t in x['title'].lower() for t in ('icon','flag of','commons','map of','wiki','logo','stamp','question book','crystal clear','ambox'))])
 if i not in (45,46,85,86,87,88,89,90,91,92,93,96):
  q=sorted(api('commons',generator='search',gsrnamespace=6,gsrsearch=f'"{a}" seeds filetype:bitmap',gsrlimit=7),key=lambda p:p['index'])
  items.extend(p['title'][5:] for p in q)
 items=list(dict.fromkeys(items))
 f.write_text(json.dumps(items,ensure_ascii=False))
 return items
if __name__=='__main__':
 for i in range(int(sys.argv[1]),int(sys.argv[2])+1):
  print(i,'; '.join(f'{k} {t.rsplit(".",1)[0][:46]}' for k,t in enumerate(options(i))),flush=True)
