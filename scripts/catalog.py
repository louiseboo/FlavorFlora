"""Rebuild catalog from the archives documented in SOURCES.md."""
from pathlib import Path
from zipfile import ZipFile
import csv,io,json,hashlib,collections,openpyxl,opencc,re
cache=Path('.cache')
def write(name,items):
 Path('public/data/'+name+'.json').write_text(json.dumps(items,ensure_ascii=False,separators=(',',':')))
wcfp=cache/'wcfp.zip'
assert hashlib.md5(wcfp.read_bytes()).hexdigest()=='7e26153fa6759dac3542b1da4413056e'
with ZipFile(wcfp) as f:
 w=openpyxl.load_workbook(io.BytesIO(f.read('WCFP.xlsx')),read_only=True,data_only=True)
 r=csv.DictReader(io.TextIOWrapper(f.open('WCFP_distribution_native_introduced.csv')))
 areas={};regions={};dist=collections.defaultdict(lambda:[[],[],[],[]])
 for d in r:
  reg=d['region'];area=d['area']or{'WAU':'Western Australia','GER':'Germany','CNT':'Connecticut'}[d['area_code_l3']]
  regions.setdefault(reg,len(regions))
  areas.setdefault((area,regions[reg],d['area_code_l3']),len(areas))
  dist[int(d['WCFP_ID'])][['native','introduced','doubtful','extinct'].index(d['occurrence_status'])].append(areas[area,regions[reg],d['area_code_l3']])
cn='阿拉伯半岛 澳大利亚 巴西 加勒比地区 高加索 中美洲 中亚 中国 热带非洲东部 东亚 加拿大东部 东欧 印度次大陆 中南半岛 马卡罗尼西亚 马来群岛 墨西哥 大西洋中部 中欧 蒙古 新西兰 太平洋中北部 美国中北部 热带非洲东北部 美国东北部 北非 北欧 南美洲北部 太平洋西北部 美国西北部 巴布亚地区 俄罗斯远东 西伯利亚 热带非洲南部 太平洋中南部 美国中南部 东南欧 美国东南部 非洲南部 南美洲南部 西南欧 太平洋西南部 美国西南部 亚南极群岛 美洲亚北极地区 热带非洲西部 热带非洲中西部 西亚 加拿大西部 印度洋西部 南美洲西部'.split()
assert len(cn)==len(regions)==51
tr=dict(zip(sorted(regions),cn))
rows=[];needed=set();refs={};forms=collections.Counter()
for v in w['WCFP'].iter_rows(min_row=2,values_only=True):
 i,lsid=v[:2];name,author=v[13:15];order,family=v[18:20];habit=v[23] or ''
 needed.update((name,family,name.split()[0],order))
 forms[habit]+=1
 sources=[refs.setdefault(t.strip(),len(refs)) for t in (v[20] or '').split('; ') if t.strip()]
 rows.append([i,name,family,order,habit,author or '',lsid or '',sources,dist[i],v[10],v[29],v[27] or ''])
assert len(rows)==26622 and len(set(x[0]for x in rows))==26622
print(len(needed),len(refs),forms.most_common(20),flush=True)
names=collections.defaultdict(lambda:['','']);ids={}
conv=opencc.OpenCC('t2s')
with ZipFile(cache/'nat.zip') as z:
 def read(f):return csv.reader(io.TextIOWrapper(z.open(f+'.csv'),encoding='utf-8-sig'))
 for rr in read('taxa'):
  if rr[4]=='Plantae' and rr[13] in needed:ids[rr[0]]=rr[13]
 for lang in ('chinese-simplified','mandarin-chinese','chinese-traditional','chinese','english'):
  for rr in read('VernacularNames-'+lang):
   if rr[0] not in ids:continue
   k=ids[rr[0]];index=int(lang=='english')
   if not names[k][index] and len(rr[1])<65:names[k][index]=rr[1] if index else conv.convert(rr[1])
for x in rows:x.extend(names[x[1]])
print('zh/en',sum(bool(x[-2]) for x in rows),sum(bool(x[-1]) for x in rows))
write('botNames',{k:names[k][0] for k in sorted(needed) if k and ' ' not in k and names[k][0]})
write('world',dict(areas=list(areas),regions=[tr[x]for x in regions],refs=list(refs),names={k:names[k][0] for k in sorted(needed) if k and ' ' not in k and names[k][0]},rows=rows))
with ZipFile(next(cache.glob('FoodData*zip')))as z:
 foods=[];cats={}
 for item in json.load(z.open(z.namelist()[0]))['SRLegacyFoods']:
  nutrients={n['nutrient']['id']:n.get('amount') for n in item['foodNutrients']}
  cat=item['foodCategory']['description']
  foods.append([item['fdcId'],item['description'],cats.setdefault(cat,len(cats)),*[nutrients.get(x)for x in (1008,1003,1004,1005,1079,1093,1087,1089,1092,1162)]])
 print('FDC',len(foods),cats)
 write('food',dict(categories=list(cats),rows=foods))
