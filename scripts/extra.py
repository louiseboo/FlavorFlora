from photos import *
queries={3:'Illicium verum fruit tree',4:'Mentha spicata seeds',8:'花椒 果实',9:'tomato seeds dried',11:'Cinnamomum cassia bark',12:'Brassica rapa seeds',13:'dill leaves',16:'fennel flower',17:'Syzygium aromaticum fruit',23:'laurus nobilis fruits',26:'Brassica oleracea seeds',28:'Glebionis coronaria seed',29:'Beta vulgaris seed',30:'Eruca sativa leaves',33:'Carrot flower',36:'eggplant seeds',37:'lemon seeds',38:'strawberry achenes',39:'cocoa powder',40:'coffee roasted arabica',44:'maize kernels',49:'sage leaves',50:'oregano seeds',53:'vanilla pods',54:'saffron threads',56:'allspice dried',57:'Brassica juncea seeds',58:'anise flowers',59:'caraway flowers',64:'celery stalk',65:'potato flower',67:'butternut squash seeds',69:'vigna angularis flower',71:'wheat kernels',74:'vitis vinifera grapes',75:'apple seeds',76:'mango seed',77:'Ziziphus jujuba seed',78:'Dioscorea polystachya bulbils',79:'Houttuynia cordata leaves',81:'Crataegus pinnatifida fruit',82:'Glycyrrhiza uralensis root',85:'white button mushroom',86:'oyster mushroom',88:'koji rice',90:'chicken eggs',91:'milk glass',94:'carob pods'}
for i,q in queries.items():
 l=options(i);out=''
 for p in sorted(api('commons',generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=8),key=lambda x:x['index']):
  item=p['title'][5:]
  if item not in l and item.lower().endswith(('jpg','jpeg','png')):out+=str(len(l))+item[:27]+' ';l.append(item)
 (root/f'options{i}.json').write_text(json.dumps(l,ensure_ascii=False));print(i,out,flush=True)
