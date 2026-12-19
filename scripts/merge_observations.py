"""Merge only approved photographic supplements. Do not override a credited image."""
from pathlib import Path
import json,shutil,re
root=Path("public")
folder=Path(".cache/naturalist")
if not folder.exists():raise SystemExit("No observations staged.")
def read(name):return json.loads((root/"data"/(name+".json")).read_text())
def write(name,rows):
 dest=root/"data"/(name+".json")
 dest.with_suffix(".tmp").write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')))
 dest.with_suffix(".tmp").replace(dest)
index=read("wikilinks")
credits=read("credits")
changed=0
for f in sorted(folder.glob("OBS*.json")):
 name,key,meta=json.loads(f.read_text())
 if not meta:continue
 assert re.fullmatch("OBS[0-9]+",key) and key==f.stem
 assert meta[2] in {"CC0","CC BY 4.0"} and meta[1]
 assert re.fullmatch(r"https://www.inaturalist.org/photos/[0-9]+",meta[4])
 assert meta[0]=="iNaturalist · "+name+" #"+meta[4].split("/")[-1]
 row=index.setdefault(name,["","","",""])
 old_key=row[4] if len(row)>4 else row[0]
 if old_key in credits and old_key!=key: continue
 if key in credits and credits[key]!=meta:raise ValueError("Conflicting observation "+key)
 row[4:]=[key]
 dest=root/"botany"/(key+".webp")
 if key not in credits or not dest.exists():
  shutil.copyfile(folder/(key+".webp"),dest)
  credits[key]=meta
  changed+=1
write("wikilinks",index)
write("credits",credits)
print(f"Added {changed}, total {len(credits)}, iNaturalist {sum(k.startswith('OBS') for k in credits)}")
