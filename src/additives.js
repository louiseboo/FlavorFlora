import raw from './kitchen-notes.txt?raw'
import {byId,unique} from './data'
import {btn,esc,link,icon} from './ui'
import {allMolecules} from './molecule'
const paper=(id,title)=>['https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/',title]
const monograph=(id,title)=>['https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/Monograph1/Additive-'+id+'.pdf',title]
export const noteReadings={
 color:paper(8834239,'食用色素的化学性质与应用'),
 cochineal:monograph(137,'FAO / JECFA · 胭脂虫提取物'),
 preserve:paper(9776543,'食物中的着色与保藏'),
 acids:paper(9654595,'食物中有机酸的滋味'),
 gas:paper(3749224,'气泡与碳酸的刺激感'),
 browning:paper(4444905,'抗坏血酸和褐变反应'),
 bake:['https://oer.hax.psu.edu/mjs100/sites/chem005/leavening','宾州州立大学 · 烘焙中的膨松作用'],
 gums:paper(3551143,'增稠与胶凝的食品科学'),
 tofu:paper(11545762,'豆腐凝固剂与成胶机制'),
 sea:paper(7765921,'海藻多糖的结构'),
 bean:paper(9736161,'角豆胶和其他半乳甘露聚糖'),
 tara:monograph(455,'FAO / JECFA · 塔拉胶'),
 gellan:['https://doi.org/10.2903/j.efsa.2018.5296','EFSA · 结冷胶'],
 emulsion:paper(11564146,'磷脂与冰淇淋的乳化'),
 bread:paper(4930506,'亲水胶体、乳化剂与面包'),
 chocolate:paper(11547402,'乳化剂与巧克力的流动性'),
 starch:paper(10672975,'变性淀粉的结构与用途'),
 umami:paper(4515277,'鲜味的感知与协同'),
 polyols:paper(9443796,'甜味剂晶体和溶解热'),
 sweet:paper(12639530,'甜味的时间变化与口感'),
 surface:paper(13817845,'蜡质材料与食物表面涂层'),
 shellac:paper(11292212,'紫胶的来源和特性'),
 powder:['https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-silicon-dioxide-e-551-food-additive-foods-infants-below-16','EFSA · 食品用二氧化硅'],
 salt:paper(9563062,'不同盐的感官体验'),
}
export const kitchen=new Map(raw.trim().split('\n').map((s,i)=>{
 const [key,names,topic,question,source,effect,ref,plate,molecule]=s.split('|')
 const aliases=names.split(' ')
 return [key,{key,aliases,name:aliases[0],topic,question,source,effect,ref,plate:plate?byId(plate):null,molecule:molecule?allMolecules.find(m=>m.cid===+molecule):null,order:i}]
}))
export const kitchenTopics=unique([...kitchen.values()].map(n=>n.topic))
export const kitchenMatch = key=>{
 const n=kitchen.get(key)
 return n?[...n.aliases,n.topic,n.question,n.source,n.effect].join('¦'):''
}
export const noteHtml=(code,index)=>{
 const n=kitchen.get(code)
 if(!n)return ''
 const others=[...kitchen.values()].filter(m=>m.topic===n.topic&&m!==n)
 const related=others.length?'<h3>同主题再看</h3><div class="actions">'+others.map(m=>btn('record:'+index.get(m.key),esc(m.name)+' '+icon('ChevronRight',14),'pill')).join('')+'</div>':''
 const molecule=n.molecule?btn('mol:'+n.molecule.cid,icon('FlaskConical',16)+' 对照分子 · '+n.molecule.name+' '+icon('ArrowRight',16),'pill'):''
 return '<div class="fieldNote kitchenNote"><small>'+icon('BookOpen',16)+' 原理笔记 · '+n.topic+'</small><h3>'+esc(n.question)+'</h3><p>'+esc(n.source)+'</p><p>'+esc(n.effect)+'</p>'+(n.aliases.length>1?'<p class="also">相关检索词　'+esc(n.aliases.slice(1).join(' · '))+'</p>':'')+molecule+link(...noteReadings[n.ref])+'</div>'+related
}
