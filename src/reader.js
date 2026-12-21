import {volume,picture,sourcePhoto,sourceUid} from './folios'
import {byId,herbs} from './data'
import {icon,btn,link,esc} from './ui'
import {seedPanel} from './biology'
import {allMolecules} from './molecule'
import {shareLink} from './edition'

let book,registry,chemistry
export const ready=()=>!!book
export async function loadFolios(load){
 if(book)return
 const loaded=await Promise.all(['dossiers','plateCredits','phytochem'].map(load))
 ;[book,registry,chemistry]=loaded
}
const fmt=n=>String(n).padStart(2,'0')
export const labels={株:'原株',花:'花与花序',叶:'茎叶',穗:'穗',籽:'种子与果',果:'果实',鲜:'鲜品',干:'干品',粉:'粉与碎粒',制:'加工',用:'应用',源:'原料',图:'图版',芽:'芽苗',核:'果核',田:'生境',壳:'果皮与壳'}
const origin={world:'物种与分布',crops:'作物用途',guide:'厨房笔记',codex:'国际分类',sea:'水产名录',gb:'食品添加剂国标',notices:'原料公告',forms:'食物分类',additives:'辅料索引'}
const sources={cn:'中国大陆 · 分类名称',local:'台湾地区 · 食品成分',food:'美国 · USDA 历史库',us:'美国 · USDA 基础库',jp:'日本 · 食品成分'}
const regions=['cn','local','food','us','jp']
const region=([t,u])=>t==='composition'?u[0]==='F'?'us':'jp':t
const caution={
 wildgame:'仅收录各地原始名称。中国大陆《野生动物保护法》第三十一条禁止食用陆生野生动物。',
 bracken:'蕨菜含原蕨苷，存在潜在致癌风险。请查阅食物安全中心的风险说明，勿凭图采食。',
 hijiki:'羊栖菜可能含有较高水平的无机砷。香港食物安全中心建议避免食用，详见下方资料。',
 forbidden:'中国大陆禁止采集、收购、加工、销售和出口发菜。仅作历史名录与生态资料对照。',
 conflict:'这条记录的中英文或俗名指向不同原料。保留原始名称与测定值，图版用于辨名，不把数据归到任何一种植物。',
 names:'这个名称可能指不同原料。请结合品种、产地和部位核对。',
 class:'这是一个商品类别或通名。配图仅示例，不能单凭名称认定具体物种。',
 archive:'仅作境外名录与植物学对照，请勿据此采食或添加。'
}
export function creditLine(id){
 const [title,author,license,licenseUrl,source]=registry[id]
 return `<span class="proofLine">${link(source,title)} · ${esc(author)} · ${link(licenseUrl,license)} · 缩放转 WebP</span>`
}
function step(key,pos,dir,zoom=false){
 const n=book[key].photos.length
 if(n===1)return ''
 const target=(pos+dir+n)%n
 return btn((zoom?'expandView:':'view:')+key+':'+target,icon(dir===1?'ChevronRight':'ChevronLeft',19),'viewArrow',dir===1?'下一幅':'上一幅')
}
export function enlarge(key,pos){
 const p=volume.get(key),photos=book[key].photos
 const i=(pos+photos.length)%photos.length
 const [id,,caption]=photos[i]
 return `<div class="zoomview">${step(key,i,-1,true)}<img alt="${esc(caption)}" src="${picture(id)}">${step(key,i,1,true)}</div>
 <div class="enlargedFooter"><strong id="zoomTitle">${esc(p.name)} · ${esc(caption)}</strong>　${i+1} / ${photos.length}${creditLine(id)}</div>`
}
export function viewer(key,pos){
 const pictures=book[key].photos
 const [id,type,caption]=pictures[pos]
 const n=pictures.length
 const description=`${labels[type]||'观察'} · ${caption}`
 return `<div class="viewPage">
    ${btn('expandView:'+key+':'+pos,`<img alt="${esc(caption)}" src="${picture(id)}"><span>${icon('ZoomIn',16)}</span>`,'viewZoom','放大查看'+caption)}
    <div class="viewCap">${step(key,pos,-1)}<span aria-live="polite"><small>${fmt(pos+1)} / ${fmt(n)}</small>${esc(description)}</span>${step(key,pos,1)}</div>
    ${n>1?`<div class="proofStrip" role="group" aria-label="选择形态图">${pictures.map(([path,kind,name],i)=>`<button aria-pressed="${pos===i}" aria-label="${labels[kind]||'观察'} · ${esc(name)}" data-act="view:${key}:${i}"><img loading="lazy" src="${picture(path)}" alt=""><span>${labels[kind]||'观察'}</span></button>`).join('')}</div>`:''}
    <details class="viewSource"><summary>图像来源与许可</summary>${creditLine(id)}</details>
 </div>`
}
function nutrition(row){
 const [t,,,,,kcal]=row
 if(t==='cn')return ''
 return `<span class="sampleValue">${kcal==null?'能量未列':esc(kcal)+' kcal'}</span>`
}
export function sourceAt(key,kind,i){
 return book[key]?.[kind==='sample'?'samples':'references']?.[i]
}
function variants(p,d){
 const notes=d.variants||[]
 if(!notes.length)return ''
 return `<details class="further"><summary>厨房里的不同形态 · ${notes.length}</summary>${notes.map(([n,pt,line])=>`<div class="formNote"><b>${esc(n)}</b> · ${esc(pt)}<p>${esc(line)}</p></div>`).join('')}</details>`
}
export function componentNotes(sc){
 const records=chemistry?.parts[sc]
 if(!Array.isArray(records)||!records.length)return ''
 const refs=new Set()
 const lines=records.map(([part,items])=>`<div class="substances"><b>${esc(part)}</b><div>${items.map(([en,ref])=>{
  for(const r of ref.split(' '))if(chemistry.refs[r])refs.add(r)
  return `<span>${esc(chemistry.compounds[en])} <small lang="en">${esc(en.toLowerCase())}</small></span>`
 }).join('')}</div></div>`)
 return `<details class="further phyto"><summary>按部位看成分 · ${records.length} 组</summary><p>美国农业部 Dr. Duke 数据库中，学名为 <em>${esc(sc)}</em> 的部分记录。只说明有过检出，主香还取决于浓度、气味阈值与加工条件。原料与制品的组成也有差别。</p>${lines.join('')}
 ${refs.size?`<details><summary>成分资料来源</summary>${Array.from(refs,r=>`<p lang="en">${esc(chemistry.refs[r])}</p>`).join('')}</details>`:''}
 ${link(chemistry.source,'USDA · 植物成分档案')}</details>`
}
function moleculeLinks(value){
 if(!value)return ''
 const ms=allMolecules.filter(m=>value.includes(m.name))
 if(!ms.length)return ''
 return '<div class="chemLinks">'+ms.map(m=>btn('mol:'+m.cid,m.name+icon('ArrowRight',14),'pill','查看'+m.name+'的结构式与风味')).join('')+'</div>'
}
const para=(title,content)=>content?`<div class="essay"><h3>${title}</h3><p>${esc(content)}</p></div>`:''
function sampleGroup(p,d,tab,uid){
 if(!d.samples?.length)return ''
 const output=regions.map(g=>{
  const rows=d.samples.map((r,i)=>{
   if(g!==region(r))return ''
   const [t,u,zh,original,form]=r
   const active=tab===t&&u===uid
   const text=`<span class="sampleText"><b>${esc(zh||original)}</b>${zh&&original?'<span>'+esc(original)+'</span>':''}${form?'<span>'+esc(form)+'</span>':''}</span>${nutrition(r)}`
   return active?`<div class="folioSample currentSource" aria-current="true">${text}<small>本条</small></div>`:btn('sample:'+p.key+':'+i,text+icon('ChevronRight',15),'folioSample')
  }).filter(Boolean)
  if(!rows.length)return ''
  const more=rows.length>4?`<details${rows.slice(3).some(s=>s.includes('aria-current="true"'))?' open':''}><summary>另看 ${rows.length-3} 条记录</summary>${rows.slice(3).join('')}</details>`:''
  return `<div class="sampleGroup"><h4>${sources[g]} <span>${rows.length}</span></h4>${rows.slice(0,more?3:4).join('')}${more}</div>`
 }).join('')
 return `<section class="folioSamples" tabindex="-1" id="regional"><h3>各地叫法与样本</h3><p>同一主题下保留各地的原名、部位和加工方式。能量按每 100 克可食部分列出。各库样本与算法有别，请先分清鲜、干、生、熟。</p>${output}</section>`
}
function discover(p,d,tab,uid){
 const refs=(d.references||[]).map(([t,u,title],i)=>tab===t&&u===uid?'':btn('refer:'+p.key+':'+i,`<span><small>${origin[t]||'名录'}</small>${esc(title)}</span>${icon('ChevronRight',16)}`,'folioRef')).filter(Boolean)
 const citations=d.literature||[]
 const siblings=(d.related||[]).map(key=>volume.get(key)).filter(Boolean)
 return `${siblings.length?`<section class="cousins"><h3>相关食材与制品</h3>${siblings.map(c=>btn('folio:'+c.key,esc(c.name)+icon('ArrowRight',15),'pill')).join('')}</section>`:''}
 ${refs.length?`<details class="further"><summary>对照原始名录 · ${refs.length}</summary>${refs.join('')}</details>`:''}
 ${citations.length?`<details class="further bibliography"><summary>文献与延伸阅读 · ${citations.length}</summary>${citations.map(([label,href])=>link(href,label)).join('')}</details>`:''}`
}
function legal(p,tab){
 const r=herbs[p.medIndex]
 if(!r)return ''
 const same=tab==='med'
 const advice=r.year==='2019'?'仅作为香辛料和调味品使用。':r.year==='2002'?'文件只列名称，图中基原与部位用于观察。':'品种、基原、部位及人群提示以公告为准。'
 const line=`中国食药物质 · ${esc(r.name)} · ${r.year} 年`
 return `<div class="articleLaw">${same?`<b>${line}</b>`:btn('quick:med:'+p.medIndex,line+icon('ChevronRight',15),'textbutton')}<p>${advice}列名不延伸至其他部位、提取物或所有加工形态。</p></div>`
}
export function folioHtml(p,{record,close,back,heart,slide}){
 const d=book[p.key],old=byId(p.legacy)
 const {tab,row,title,sub,body,source,mark}=record||{}
 const uid=row?sourceUid(tab,row):null
 const current=d.samples?.find(([t,u])=>t===tab&&u===uid)
 const firstPhoto=record?sourcePhoto(tab,row,p):p.cover
 const initial=slide??Math.max(0,d.photos.findIndex(([id])=>id===firstPhoto))
 const name=tab==='food'?current?.[2]||p.name:title||p.name
 const subtitle=tab==='food'?title:tab&&title!==p.name?p.name:p.en
 const tag=source||p.groups.join(' · ')
 const rowBtn=body?btn('jump:sourceDetails',(tab==='med'?'文件与适用范围':current&&tab!=='cn'?'完整成分表':'原始条目')+icon('ArrowRight',14),'paperJump'):''
 const samplesBtn=d.samples?.length?btn('jump:regional','各地对照 '+d.samples.length+icon('ArrowRight',14),'paperJump'):''
 const note=d.caution?caution[d.caution]:d.risk?'该物种另有毒物用途记录。所示部位只作观察，请勿据图采集或试吃。':''
 return `<article class="folioSpread" data-key="${p.key}">
 ${close}
 <div class="folioTop">
  <div class="folioTrail">${back?btn('back',icon('ArrowLeft',16)+' 返回','textbutton'):''}<span>图版 ${fmt(p.number)}</span><span>${esc(tag)}</span></div>
  <div class="folioActions">${record?mark:heart}${shareLink({...p,id:p.key})}</div>
 </div>
 <div class="folioTitle"><h2 id="dialogTitle">${esc(name)}</h2>${subtitle&&subtitle!==name?`<span>${esc(subtitle)}</span>`:''}
 ${sub?`<small>${esc(sub)}</small>`:''}</div>
 <div class="folioViews">${viewer(p.key,initial)}</div>
 <div class="folioText">
  <div class="folioSpec">${[p.family,p.sci,d.part].filter(Boolean).map(s=>s===p.sci?`<em lang="la">${esc(s)}</em>`:'<span>'+esc(s)+'</span>').join('')}</div>
  ${current&&tab!=='cn'?`<p class="viewEnergy">${nutrition(current)}${current[5]!=null?' / 100 g':''}${current[4]?' · '+esc(current[4]):''}</p>`:''}
  <div class="paperNav">${rowBtn}${samplesBtn}${old?btn('item:'+old.id,'互动图鉴 · '+esc(old.name)+icon('ArrowRight',14),'paperJump'):''}</div>
  ${legal(p,tab)}
  ${note?`<p class="folioAlert">${esc(note)}</p>`:''}
  <section class="tasting"><h3>香气与味道</h3>
  ${d.aroma?`<div>${d.taste?'<b>闻</b>':''}<p>${esc(d.aroma)}</p></div>`:''}
  ${d.taste?`<div><b>味</b><p>${esc(d.taste)}</p></div>`:''}
  </section>
  ${para('风味分子与成分',d.chem)}
  ${moleculeLinks(d.chem)}
  ${componentNotes(p.sci)}
  ${para('前世今生',d.history)}
  ${para('观察形态',d.shape)}
  ${old?para('生命起点与原料',old.seed)+para('生物形态',old.habit):tab!=='med'&&p.med?para('生物观察',herbs[p.medIndex].nature):''}
  ${tab==='world'||tab==='crops'?'':seedPanel(p.sci)}
  ${variants(p,d)}
  ${body?`<section id="sourceDetails" tabindex="-1" class="sheet folioOriginal"><h3>${esc(source)} · 原始条目</h3>${body}</section>`:''}
  ${sampleGroup(p,d,tab,uid)}
  ${discover(p,d,tab,uid)}
  <p class="folioCaveat">图版展示原料与形态实例，非特定批次的检验样品。感官记录受品种和处理影响，不作为采食、用药或食品准入依据。</p>
 </div></article>`
}
