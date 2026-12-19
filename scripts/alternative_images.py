"""Keep qualified alternatives in staging until the original download is complete."""
from pathlib import Path
import json
from thumbs import save_batch
base=Path('.cache/reviewed');base.mkdir(exist_ok=True)
meta=Path('.cache/reviewed.json')
results=json.loads(meta.read_text())if meta.exists()else {}
candidates=json.loads(Path('.cache/better.json').read_text())
index=json.loads(Path('.cache/wd.json').read_text())
keys={n:index[n][0] if n in index else 'FF'+str(i) for i,n in enumerate(candidates)}
Path('.cache/overrides.json').write_text(json.dumps(keys))
for slot in range(4):
 batch=[(name,keys[name],opt[slot]) for name,opt in candidates.items() if len(opt)>slot and keys[name] not in results]
 if batch:save_batch(batch,meta,base,results)
