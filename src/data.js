import herbRaw from './origins.txt?raw'
import source from './entries.txt?raw'
import species from '../scripts/taxa.txt?raw'
import verified from './verified.json'
import photos from './photos.json?raw'
export const photoInfo=JSON.parse(photos)
const latin=species.trim().split('\n').map(x=>x.split('|'))
export const docSources=[
 ['2002','卫生部 · 附件 1 既是食品又是药品的物品名单','https://zwfw.nhc.gov.cn/kzx/zcfg/xspylsp_237/200202/t20020228_1316.html','丁香 八角茴香 刀豆 小茴香 小蓟 山药 山楂 马齿苋 乌梢蛇 乌梅 木瓜 火麻仁 代代花 玉竹 甘草 白芷 白果 白扁豆 白扁豆花 龙眼肉（桂圆） 决明子 百合 肉豆蔻 肉桂 余甘子 佛手 杏仁（甜、苦） 沙棘 牡蛎 芡实 花椒 赤小豆 阿胶 鸡内金 麦芽 昆布 枣（大枣、酸枣、黑枣） 罗汉果 郁李仁 金银花 青果 鱼腥草 姜（生姜、干姜） 枳椇子 枸杞子 栀子 砂仁 胖大海 茯苓 香橼 香薷 桃仁 桑叶 桑椹 桔红 桔梗 益智仁 荷叶 莱菔子 莲子 高良姜 淡竹叶 淡豆豉 菊花 菊苣 黄芥子 黄精 紫苏 紫苏籽 葛根 黑芝麻 黑胡椒 槐米 槐花 蒲公英 蜂蜜 榧子 酸枣仁 鲜白茅根 鲜芦根 蝮蛇 橘皮 薄荷 薏苡仁 薤白 覆盆子 藿香'],
 ['2019','国家卫健委、市场监管总局 · 第 8 号公告','https://zwfw.nhc.gov.cn/kzx/tzgg/qt_235/202001/t20200106_1452.html','当归 山柰 西红花 草果 姜黄 荜茇'],
 ['2023','国家卫健委 · 党参等 9 种新增目录（附件）','https://www.nhc.gov.cn/sps/c100088/202311/5b062dd13fe646198b56c7d76a99aab4/files/1734002827682_24428.pdf','党参 肉苁蓉（荒漠） 铁皮石斛 西洋参 黄芪 灵芝 山茱萸 天麻 杜仲叶'],
 ['2024','国家卫健委 · 地黄等 4 种新增目录（附件）','https://www.nhc.gov.cn/sps/c100088/202408/53150d0918ec40899b5293147ec0dd01/files/1743489816870_85520.pdf','地黄 麦冬 天冬 化橘红']
]
const match={3:'八角茴香',5:'紫苏 紫苏籽',6:'姜（生姜、干姜）',8:'花椒',11:'肉桂',15:'黑胡椒',16:'小茴香',17:'丁香',19:'姜黄',20:'肉豆蔻',34:'莱菔子',43:'黑芝麻',46:'昆布',47:'莲子 荷叶',48:'枸杞子',54:'西红花',69:'赤小豆',77:'枣（大枣、酸枣、黑枣）',78:'山药',79:'鱼腥草',80:'罗汉果',81:'山楂',82:'甘草',83:'薏苡仁',84:'马齿苋',89:'蜂蜜'}
const scopes={3:'果实',5:'紫苏、紫苏籽分别列名',6:'生姜、干姜',8:'花椒果皮',11:'树皮',15:'干燥果实',16:'果实，不延伸至苗和叶鞘',17:'干燥花蕾',19:'根茎，仅作香辛料和调味品',20:'种仁，不含肉豆蔻衣',34:'种子，不指萝卜根',43:'黑色种子',46:'昆布，须另核原藻种',47:'莲子与荷叶，不指藕',48:'果实',54:'柱头，仅作香辛料和调味品',69:'赤小豆，按品种和基原核对',77:'此处只关联大枣',78:'根茎类原料，勿扩至珠芽',79:'按原料部位核对',80:'果实，不指提取物',81:'果实',82:'根和根茎，按基原核对',83:'薏苡仁',84:'按原料部位核对',89:'蜂蜜'}
export const url=file=>globalThis.FLORA?.[file]||'./'+file
export const plates=source.trim().split('\n').map((line,i)=>{
 const [name,en,alias,group,family,parts,notes,taste,chem,seed,habit,history,kitchen,pairs]=line.split('|')
 const id=i+1, [sci,wiki]=latin[i]
 const taxon=({11:'Cinnamomum aromaticum',34:'Raphanus raphanistrum',37:'Citrus × limon',68:'Lathyrus oleraceus'})[id]||sci
 return {id,name,en,alias,group,family,parts:parts.split(' '),notes:notes.split(' '),taste,chem,seed,habit,history,kitchen,pairs:pairs.split(' '),sci,wiki,taxon,more:verified[id],med:match[id],scope:scopes[id],gallery:Object.keys(photoInfo).filter(k=>k.startsWith(id+'-')),image:'art/'+id+'.webp'}
})
const listedParts={
'2019':[
 ['根','当归','Angelica sinensis'],['根茎','山柰','Kaempferia galanga','沙姜 山奈'],['柱头','番红花','Crocus sativus','藏红花'],['果实','草果','Amomum tsao-ko','Lanxangia tsao-ko'],['根茎','姜黄','Curcuma longa'],['果穗','荜茇','Piper longum','长胡椒']
],
'2023':[
 ['根','党参、素花党参、川党参','Codonopsis pilosula、C. pilosula var. modesta、C. tangshen'],['肉质茎','肉苁蓉','Cistanche deserticola'],['茎','铁皮石斛','Dendrobium officinale'],['根','西洋参','Panax quinquefolium'],['根','蒙古黄芪、膜荚黄芪','Astragalus membranaceus var. mongholicus、A. membranaceus'],['子实体','赤芝、紫芝','Ganoderma lucidum、G. sinense'],['果实','山茱萸','Cornus officinalis'],['块茎','天麻','Gastrodia elata'],['叶','杜仲','Eucommia ulmoides']
],
'2024':[
 ['块根','地黄','Rehmannia glutinosa'],['块根','麦冬','Ophiopogon japonicus'],['块根','天冬','Asparagus cochinchinensis'],['外层果皮','化州柚、柚','Citrus grandis ‘Tomentosa’、C. grandis']
]}
function partInfo(year,index){
 const [part='',from='',latin='',aliases='']=listedParts[year]?.[index]||[]
 return {part,from,latin,aliases}
}
const origins=new Map(herbRaw.trim().split('\n').map(l=>{
 const [name,kind,example,nature]=l.split('|')
 return [name,{kind,example,nature}]
}))
export const herbs=docSources.flatMap(([year,doc,link,list])=>list.split(' ').map((name,idx)=>({year,doc,link,name,...origins.get(name),...partInfo(year,idx),plate:plates.find(p=>p.med?.split(' ').includes(name))})))
export const norm=t=>String(t??'').toLowerCase().normalize('NFKC').replace(/[\s·'’\-_×]/g,'')
export const unique=a=>[...new Set(a)]
export const byId=i=>plates[Number(i)-1]
export const byName=n=>plates.find(p=>p.name===n)
export const amount=n=>n.toLocaleString('en-US')
export const docUrl='https://doi.org/10.6084/m9.figshare.31441615.v3'
export const foodUrl='https://fdc.nal.usda.gov/'
export const offUrl='https://static.openfoodfacts.org/data/taxonomies/additives.json'
export const classNames={'preservative':'防腐剂','humectant':'保湿剂','coagulant':'凝固剂','antioxidant':'抗氧化剂','flavour-enhancer':'增味剂','propellent-gas':'推进气体','thickener':'增稠剂','emulsifier':'乳化剂','carrier':'载体','sequestrant':'螯合剂','stabiliser':'稳定剂','colour':'着色剂','sweetener':'甜味剂'}
export const foodGroups='烘焙 零食 甜食 蔬菜及制品 美洲原住民食品 餐厅食品 饮品 油脂 香肠与午餐肉 乳品与蛋 婴儿食品 禽肉 猪肉 早餐谷物 豆类及制品 鱼贝海鲜 水果果汁 谷物面食 坚果种子 牛肉 主食配菜 快餐 香辛料与香草 汤酱汁 羊肉及其他肉类'.split(' ')
export const labels=['能量 kcal','蛋白质 g','脂肪 g','碳水化合物 g','膳食纤维 g','钠 mg','钙 mg','铁 mg','钾 mg','维生素 C mg']

import fieldSource from './field-notes.txt?raw'
import readingLinks from './readings.json'
export const fieldNotes=new Map(fieldSource.trim().split('\n').map(line=>{
 const [scientific,names,aroma,biology]=line.split('|')
 const [label,...other]=names.split(' ')
 return [scientific,{label,names,other,aroma,biology,href:readingLinks[scientific]}]
}))
