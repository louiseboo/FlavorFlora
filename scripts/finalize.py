"""Merge audited substitutions. Run after both image queues have finished."""
from pathlib import Path
import json,shutil
cache=Path('.cache')
data=Path('public/data')
base=Path('public/botany')
def read(name):return json.loads((cache/(name+'.json')).read_text())
def write(name,entries):
 (data/(name+'.json')).write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':')))
index=read('wd')
keys=read('overrides')
meta=read('cropimages')
conflicts=set(read('conflicts'))
alternates=read('reviewed')
# Show only the reviewed alternatives when a file name is ambiguous.
for taxon,k in keys.items():
 if k in alternates:
  row=index.setdefault(taxon,['','','',''])
  row[1]=alternates[k][0]
  if not row[0]:row.append(k)
  meta[k]=alternates[k]
  shutil.copyfile(cache/'reviewed'/(k+'.webp'),base/(k+'.webp'))
 elif taxon in conflicts:
  index[taxon][1]=''
  meta.pop(k,None)
  if (base/(k+'.webp')).exists():shutil.move(base/(k+'.webp'),cache/('discarded-'+k+'.webp'))
write('credits',meta)
write('wikilinks',index)
print('Local thumbnails:',len(meta),'Alternate images:',len(alternates),'Omitted conflicts:',len([n for n in conflicts if keys[n]not in alternates]))
print('Unique links:',sum(bool(r[0])for r in index.values()),'Files:',sum(bool(r[1])for r in index.values()))
