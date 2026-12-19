import raw from './seedfacts.json?raw'
import {icon,btn,link,esc} from './ui'
export const facts=JSON.parse(raw)
export const sidUrl='https://ser-sid.org/species/'
export const sourceWeights='https://ser-sid.org/definitions/seed-weights'
export const sourceStorage='https://ser-sid.org/definitions/storage'
export const traitsRef='https://github.com/juliajoswig/Repo_ClimateSoil_TraitSpectrum/blob/main/Supplement/tables/Supplement_Tab_5/Supplement_Tab_5.csv'
export const sourceSAG='https://doi.org/10.23708/LK5VUI'
const typeMap={
 orthodox:['正常型','种子通常比较耐干燥。'],
 intermediate:['中间型','可耐受一定程度的干燥，耐受范围较小。'],
 recalcitrant:['顽拗型','种子对失水敏感。'],
 uncertain:['待确定','目前还难以归入一种类型。']
}
const materialMap={'Seed':'种子','Seed excluding pericarp':'去果皮的种子','Seed+pericarp':'种子连果皮','Seed+part of pericarp':'种子连部分果皮','Seed+pericarp+calyx':'种子连果皮和花萼','Seed+pericarp+perianth':'种子连果皮和花被','Seed+pericarp+dewinged involucre':'种子连果皮与去翅总苞','Germinule':'萌发单元'}
export const material=raw=>materialMap[raw]||raw
export const fmt=(v,digits=4)=>v.toLocaleString('zh-CN',{maximumSignificantDigits:digits})
export function storageType(raw){
 if(!raw)return ''
 const k=raw.toLowerCase().replace(/\s*[?p]$/,'')
 if(!typeMap[k])return esc(raw)
 const [label,note]=typeMap[k]
 const suffix=raw.endsWith('?')?'（可能）':raw.toLowerCase().endsWith('p')?'（较可能）':''
 return '<b>'+label+suffix+'</b>　'+note
}
export function seedPanel(sc,uuid,showLink=true){
 const hit=facts[sc],uid=hit?.[0]||uuid
 if(!uid)return ''
 const ref=link(sidUrl+uid,'SID · 种子资料与参考文献')
 if(!hit)return '<div class="externalSeed">'+icon('Sprout',17)+ref+'<small>联网查看</small></div>'
 const [,behavior,groups]=hit
 const block=groups.length?'<strong>千粒重</strong><div class="weightRows">'+groups.map(([name,n,lo,hi,median])=>'<div><span>'+esc(material(name))+'</span><b>'+fmt(median)+' g</b><small>'+(n>1?'中位数　·　'+n+' 条，范围 '+fmt(lo)+'–'+fmt(hi)+' g':'一条记录')+'</small></div>').join('')+'</div><p class="meta">同类称量材料分组统计，可能有细小附属物。含水量与品种有差异，仅供观察。</p>':''
 const tag=behavior?'<p class="storage"><span>种子贮藏类型</span>'+storageType(behavior)+' <small>这描述种子的耐干燥性，和食品的保质期无关。</small></p>':''
 const balance=showLink&&groups.some(a=>a[0]==='Seed')?btn('weigh:'+sc,icon('Scale',16)+' 放上种子天平','pill'):''
 return '<details class="seedsInfo"><summary>'+icon('Sprout',18)+(groups.length?'种子有多重？':'种子怕不怕干？')+icon('ChevronDown',15)+'</summary><div class="seedData"><p class="meta">SID · <i>'+esc(sc)+'</i></p>'+block+tag+balance+'<div class="sources">'+ref+link('https://creativecommons.org/licenses/by/2.0/','SER / INSR / RBG Kew · CC BY 2.0')+'</div></div></details>'
}
export const specs=[['株高','m'],['叶面积','mm²'],['种子干重','mg'],['种子长度','mm']]
export function observed(sc,db){
 const row=db.plants[sc]
 if(!row)return ''
 const [,ipni,lineage,uses,,stats]=row
 const articles=lineage.map(i=>{
  const [name,url]=db.sources[i]
  return '<li>'+(url?link(url,name):esc(name))+'</li>'
 }).join('')
 const records=stats.length?'<details class="bioTraits"><summary>植物性状观察 · '+stats.length+' 个生态区</summary><p class="meta">各生态区内本物种的观测中位数。只列出有记录的指标。单粒干重和 SID 的千粒重采用各自的称量口径。</p>'+stats.map(r=>'<div class="eco"><b>'+esc(r[0])+'</b><div>'+specs.map(([label,unit],i)=>r[i+1]!=null?'<span>'+label+'　<strong>'+fmt(r[i+1])+' '+unit+'</strong></span>':'').join('')+'</div></div>').join('')+'<div class="sources">'+link(sourceSAG,'SAGHAS · 仅取观测列')+link('https://doi.org/10.1038/s41559-021-01616-8','Joswig 等 · 生态区数据')+link(traitsRef,'原始性状与单位对照')+'</div></details>':''
 return records+(uses.length?'<p class="meta">本物种也有这些用途记录　'+esc(uses.join('、'))+'</p>':'')+(ipni||articles?'<details><summary>名称与清单来源</summary>'+(ipni?link('https://www.ipni.org/n/'+ipni,'IPNI · '+ipni):'')+(articles?'<p class="meta">SAGHAS 追溯到的作物清单，用于核对物种名称。单项用途仍请查阅原数据。</p><ul class="bioRefs">'+articles+'</ul>':'')+'</details>':'')
}
