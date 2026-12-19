"""Cache openly licensed Commons images for the crop index."""
from pathlib import Path
import json
from thumbs import save_batch
base=Path('public/botany');base.mkdir(exist_ok=True)
meta=Path('.cache/cropimages.json')
results=json.loads(meta.read_text()) if meta.exists() else {}
index={}
for f in Path('.cache/ids').glob('*.json'):index.update(json.loads(f.read_text()))
crops=json.load(open('public/data/crops.json'))
names=list(dict.fromkeys([r[0] for r in crops]+[line.split('|')[0] for line in open('src/field-notes.txt')]))
batch=[(name,index[name][0],index[name][1])for name in names if name in index and index[name][1] and index[name][0] not in results]
print('to source',len(batch),flush=True)
save_batch(batch,meta,base,results)
