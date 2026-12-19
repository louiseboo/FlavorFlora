"""Attach species-level traits, source links and additional-use flags from SAGHAS.
Trait values are the observed ecoregion medians, never predicted or gap-filled cells.
"""
from pathlib import Path
import csv,collections,json,re
def load(identifier):
 with open('.cache/crop'+str(identifier),encoding='utf-8') as f:return list(csv.DictReader(f,delimiter='\t'))
def standard(n):return ' '.join(n.split()).replace(' x ',' × ')
species={r['saghas_id']:r for r in load(49871)}
lookups={r['saghas_id']:r for r in load(49872)}
sources={}
for r in load(49863):
 link=''
 if r['doi'].startswith(('doi.org/','https://doi.org/')):link='https://'+r['doi'].removeprefix('https://')
 elif r['url'].startswith('https://'):link=r['url']
 sources[r['source_id']]=[r['name'],link]
lineage=collections.defaultdict(set)
for r in load(49866):
 if r['saghas_id'] not in species:continue
 if standard(r['standardized_name'])!=standard(species[r['saghas_id']]['species']):continue
 lineage[r['saghas_id']].add(r['source_id'])
fields=['PlantHeight_obs','LeArea_obs','SeedMass_obs','SeLen_obs']
observations=collections.defaultdict(list)
for r in load(49868):
 if r['saghas_id']not in species:continue
 metrics=[float(r[k]) if r[k]else None for k in fields]
 if any(metrics):
  assert all(k is None or k>0 for k in metrics)
  observations[r['saghas_id']].append([r['ECO_NAME'],*metrics])
source_ids=list(sources)
extra={'BEE.honey_production':'蜜源','ENVIRON.ornamental':'观赏','ENVIRON.shade.shelter':'遮荫','ENVIRON.erosion_control':'水土保持','ENVIRON.soil_improver':'改良土壤','HOST.silkworms':'蚕的寄主','HOST.lac_insects':'紫胶虫寄主','MATERIAL.essential_oils':'精油','MATERIAL.fiber':'纤维材料','MATERIAL.gum.resin':'树胶或树脂','MATERIAL.latex.rubber':'乳胶或橡胶','MATERIAL.tannin.dyestuff':'单宁或染料','MATERIAL.wax':'蜡','MATERIAL.wood':'木材','MATERIAL.wrapping':'包裹材料'}
out={}
for key,details in species.items():
 name=standard(details['species']);flags=lookups[key]
 notes=[tag for k,tag in extra.items()if flags[k]=='1']
 warning=any(flags[k]=='1'for k in flags if k.startswith('POISON.'))
 refs=sorted(source_ids.index(i)for i in lineage[key])
 ipni=details['ipni_id']
 assert not ipni or re.fullmatch('[0-9-]+',ipni)
 out[name]=[details['lifeform'],ipni,refs,notes,int(warning),observations.get(key,[])]
assert len(out)==2449
print('SAGHAS',len(out),'name sources',sum(bool(r[2])for r in out.values()),'flags',sum(r[4] for r in out.values()),'trait species',len(observations),'trait rows',sum(map(len,observations.values())))
Path('public/data/biology.json').write_text(json.dumps({'sources':list(sources.values()),'plants':out},ensure_ascii=False,separators=(',',':')))
