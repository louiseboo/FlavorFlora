"""Query chemical identities at NCBI, and draw 2-D structural formulas locally with RDKit."""
from pathlib import Path
from urllib.parse import quote
import requests,json,time,re
from rdkit import Chem,rdBase
from rdkit.Chem import rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D
out=[]
cache=Path('.cache/pubchem');cache.mkdir(exist_ok=True)
directory=Path('public/structures');directory.mkdir(exist_ok=True)
s=requests.Session()
s.headers.update({'User-Agent':'FlavorFloraAtlas/1.0 (https://github.com/louiseboo/FlavorFlora; food education)'})
for i,line in enumerate(open('scripts/sensory.txt'),1):
 name,cn,group,ids,note=line.strip().split('|')
 key=cache/(quote(name,safe='')+'.json')
 if not key.exists():
  time.sleep(.55)
  endpoint='cid' if name.isnumeric() else 'name'
  url='https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/'+endpoint+'/'+quote(name,safe='')+'/property/MolecularFormula,SMILES,Title/JSON'
  try:
   r=s.get(url,timeout=15);r.raise_for_status()
   info=r.json()['PropertyTable']['Properties'][0]
   key.write_text(json.dumps(info))
  except Exception as e:print('missing',i,name,str(e)[:65],flush=True);continue
 item=json.loads(key.read_text())
 mol=Chem.MolFromSmiles(item['SMILES'])
 f=rdMolDescriptors.CalcMolFormula(mol)
 assert f==item['MolecularFormula'],(i,cn,f,item)
 cid=item['CID']
 print(i,name,item['Title'],cid,f,flush=True)
 d=rdMolDraw2D.MolDraw2DSVG(540,290)
 opt=d.drawOptions();opt.padding=.09;opt.maxFontSize=27;opt.clearBackground=False;opt.bondLineWidth=2.65;opt.updateAtomPalette({6:(.08,.29,.18),8:(.80,.17,.10),7:(.04,.31,.62),16:(.62,.37,.05)})
 rdMolDraw2D.PrepareAndDrawMolecule(d,mol)
 d.FinishDrawing()
 svg=d.GetDrawingText()
 assert '<script' not in svg and 'href=' not in svg
 (directory/(str(cid)+'.svg')).write_text(svg)
 out.append(dict(name=cn,cat=group,plates=list(map(int,ids.split())),note=note,en=item['Title'],cid=cid,formula=f))
if len(out)==sum(1 for x in open('scripts/sensory.txt')):
 assert len(set(d['cid']for d in out))==len(out)
 Path('src/molecules.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
 print(len(out),'structures checked using RDKit',rdBase.rdkitVersion)
