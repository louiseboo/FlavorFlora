import herbRaw from './origins.txt?raw'
import source from './entries.txt?raw'
import species from '../scripts/taxa.txt?raw'
import verified from './verified.json'
import photos from './photos.json?raw'
export const photoInfo=JSON.parse(photos)
const latin=species.trim().split('\n').map(x=>x.split('|'))
import archive from './regulations.json'
import {inEdition} from './medicine-csv'
const entries = archive.entries.filter(inEdition)
export const medOffset = original => entries.indexOf(archive.entries[original])
export const docSources=archive.documents.map(({year,doc,link})=>[
 year,doc,link,entries.filter(h=>h.year===year).map(h=>h.name).join(' '),
])
const match={3:'八角茴香',5:'紫苏 紫苏籽',6:'姜（生姜、干姜）',8:'花椒',11:'肉桂',15:'黑胡椒',16:'小茴香',17:'丁香',19:'姜黄',20:'肉豆蔻',34:'莱菔子',43:'黑芝麻',46:'昆布',47:'莲子 荷叶',48:'枸杞子',54:'西红花',69:'赤小豆',77:'枣（大枣、酸枣、黑枣）',78:'山药',79:'鱼腥草',80:'罗汉果',81:'山楂',82:'甘草',83:'薏苡仁',84:'马齿苋'}
const scopes={3:'果实',5:'紫苏、紫苏籽分别列名',6:'生姜、干姜',8:'花椒果皮',11:'树皮',15:'干燥果实',16:'果实，不延伸至苗和叶鞘',17:'干燥花蕾',19:'根茎，仅作香辛料和调味品',20:'种仁，不含肉豆蔻衣',34:'种子，不指萝卜根',43:'黑色种子',46:'昆布，须另核原藻种',47:'莲子与荷叶，不指藕',48:'果实',54:'柱头，仅作香辛料和调味品',69:'赤小豆，按品种和基原核对',77:'此处只关联大枣',78:'根茎类原料，勿扩至珠芽',79:'按原料部位核对',80:'果实，不指提取物',81:'果实',82:'根和根茎，按基原核对',83:'薏苡仁',84:'按原料部位核对'}
export function url(file){
 const pos=globalThis.FLORA_INDEX?.[file]
 if(pos){
  const [block,offset,size]=pos
  const item=(globalThis.FLORA_BIN || document).getElementById('ff'+block)
  if(!item && globalThis.FLORA_PENDING)return globalThis.FLORA_PENDING(block,offset,size)
  return item.textContent.slice(offset,offset+size)
 }
 return globalThis.FLORA?.[file]||'./'+file
}
export const plates=source.trim().split('\n').map((line,i)=>{
 // Empty slots reserve retired plate numbers. Never reassign a bookmark.
 if (!line) return
 const [name,en,alias,group,family,parts,notes,taste,chem,seed,habit,history,kitchen,pairs]=line.split('|')
 const id=i+1, [sci,wiki]=latin[i]
 const taxon=({11:'Cinnamomum aromaticum',34:'Raphanus raphanistrum',37:'Citrus × limon',68:'Lathyrus oleraceus'})[id]||sci
 return {id,name,en,alias,group,family,parts:parts.split(' '),notes:notes.split(' '),taste,chem,seed,habit,history,kitchen,pairs:pairs.split(' '),sci,wiki,taxon,more:verified[id],med:match[id],scope:scopes[id],gallery:Object.keys(photoInfo).filter(k=>k.startsWith(id+'-')),image:'art/'+id+'.webp'}
}).filter(Boolean)
const origins=new Map(herbRaw.trim().split('\n').map(l=>{
 const [name,kind,example,nature]=l.split('|')
 return [name,{kind,example,nature}]
}))
export const herbs=entries.map(row=>{
 const {year,name}=row
 const {doc,link}=archive.documents.find(source=>source.year===year)
 return {doc,link,part:'',from:'',latin:'',aliases:'',...row,...origins.get(name),plate:plates.find(p=>p.med?.split(' ').includes(name))}
})
export const norm=t=>String(t??'').toLowerCase().normalize('NFKC').replace(/[\s·'’\-_×]/g,'')
export const unique=a=>[...new Set(a)]
const byNumber=new Map(plates.map(p=>[p.id,p]))
export const byId=i=>byNumber.get(Number(i))
export const byName=n=>plates.find(p=>p.name===n)
export const amount=n=>n.toLocaleString('en-US')
export const docUrl='https://doi.org/10.6084/m9.figshare.31441615.v3'
export const foodUrl='https://fdc.nal.usda.gov/'
export const offUrl='https://static.openfoodfacts.org/data/taxonomies/additives.json'
export const classNames={'preservative':'防腐剂','humectant':'保湿剂','coagulant':'凝固剂','antioxidant':'抗氧化剂','flavour-enhancer':'增味剂','propellent-gas':'推进气体','thickener':'增稠剂','emulsifier':'乳化剂','carrier':'载体','sequestrant':'螯合剂','stabiliser':'稳定剂','colour':'着色剂','sweetener':'甜味剂'}
// Preserve source group numbers across the composition tables.
export const foodGroups=['烘焙','零食','甜食','蔬菜及制品','美洲原住民食品','餐厅食品','饮品','油脂','','','婴儿食品','','','早餐谷物','豆类及制品','','水果果汁','谷物面食','坚果种子','','主食配菜','快餐','香辛料与香草','汤酱汁','']
export const labels=['能量 kcal','蛋白质 g','脂肪 g','碳水化合物 g','膳食纤维 g','钠 mg','钙 mg','铁 mg','钾 mg','维生素 C mg']

import fieldSource from './field-notes.txt?raw'
import readingLinks from './readings.json'
export const fieldNotes=new Map(fieldSource.trim().split('\n').map(line=>{
 const [scientific,names,aroma,biology]=line.split('|')
 const [label,...other]=names.split(' ')
 return [scientific,{label,names,other,aroma,biology,href:readingLinks[scientific]}]
}))
