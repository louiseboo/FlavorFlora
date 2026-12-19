"""Integrate SAGHAS (DataSuds) & Global Vegetable Species (Figshare), CC BY 4.0.
No fuzzy taxon joins, no inferred evidence of edibility.
"""
import re,csv,json,openpyxl
from pathlib import Path
from collections import Counter
def tidy(n):return ' '.join(n.split()).replace(' x ',' × ')
def read(id):return csv.DictReader(open('.cache/crop'+str(id)),delimiter='\t')
plants=json.load(open('public/data/world.json'))
w={r[1]:r for r in plants['rows']}
s={r['saghas_id']:r for r in read(49871)}
tags='饮料 谷物 调味 水果 坚果 油料 干豆 种子 淀粉 制糖 蔬菜'.split()
other={'clarifier':'澄清','coloring':'着色','dietary_fiber':'纤维','emulsifier':'乳化','flavor_fixative':'定香','gelling_agent':'凝胶','preservative':'防腐','stabilizer':'稳定','sweetener':'增甜','tenderizer':'嫩化','thickening_agent':'增稠'}
grows={}
def crop(n,f):
 if n not in grows:
  row=w.get(n)
  grows[n]=[n,f,row[12] if row else '',row[13] if row else '',[],None,'','',row[9] if row else None]
 return grows[n]
for row in read(49872):
 info=s[row['saghas_id']];n=tidy(info['species']);c=crop(n,info['family'])
 c[4]=[t for t,k in zip(tags,[k for k in row if k.startswith('FOOD.')]) if row[k]=='1']
 c[4]+=['辅料·'+v for k,v in other.items()if row['ADDITIVE.'+k]=='1']
 c[5]=int(row['saghas_id'])
g=openpyxl.load_workbook('.cache/gvs.xlsx',data_only=True,read_only=True).worksheets[1]
for r in g.iter_rows(min_row=2,values_only=True):
 if not r[3]:continue
 c=crop(tidy(r[3]),r[0])
 c[6]=str(r[5]or '').strip().replace('NA','') if r[5]!='NA' else ''
 c[7]=str(r[6]or '').strip() if r[6]!='NA' else ''
 c[4].append('GVS')
rows=list(grows.values())
print(len(rows),sum(x[0]in w for x in rows),sum(x[5]!=None for x in rows),sum('GVS'in x[4]for x in rows))
print(Counter(t for x in rows for t in x[4]))
assert sum('GVS'in x[4]for x in rows)==1482
assert sum(x[5]!=None for x in rows)==2449
rows.sort(key=lambda x:('调味'not in x[4],not bool(x[2]),x[0]))
Path('public/data/crops.json').write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')))
