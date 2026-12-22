import {referenceNumber,sampleTerms,usWords} from './readings'
import { norm } from './data'
import { mainlandLinks, markets, picture } from './folios'
import { btn, esc, link, icon } from './ui'

const fields = ['q','market','part','family','flavor']
export function regionAddress(f) {
  const params = new URLSearchParams()
  for (const key of fields) if (f[key]) params.set(key,f[key])
  return '#regions'+(f.names?'/names':'')+(params.size?'?'+params:'')
}
export function readRegions(hash) {
  const [path,query] = hash.split('?')
  const state = { names:path==='#regions/names' }
  const params = new URLSearchParams(query)
  for (const k of fields) state[k]=params.get(k)||''
  if (!markets.includes(state.market)) state.market=''
  state.panel=!!(state.part||state.family||state.flavor)
  return state
}

const cache=new WeakMap()
const regions=['中国大陆','台湾地区','美国']
const terms=q=>sampleTerms(q).split(/\s+/).map(norm).filter(Boolean)
function rows(key,samples) {
  // Keep the original sample offset for data-act. The display order, source
  // grouping and text search must never change the chosen record.
  if(cache.has(samples))return cache.get(samples)
  const output=[]
  const add=(r,title,sub,source,code,i,keywords=[])=>{
    output.push({r,title,sub,source,code,i,search:norm([regions[r],title,sub,source,code,...keywords].join(' '))})
  }
  for(const [id,label] of mainlandLinks(key))add(0,label,'成分表','中国疾控中心',String(id),-1)
  samples.forEach(([tab,id,zh,en,form],i)=>{
    if(tab==='cn')add(0,zh,en,'分类名',id,i)
    if(tab==='local')add(1,zh,en,'食品成分',id,i)
    if(tab==='food'||(tab==='composition'&&id.startsWith('F'))){
      const title=en||zh
      const detail=[zh===title?'':zh,form].filter(Boolean).join(' · ')
      add(2,title,detail,tab==='food'?'USDA 历史库':'USDA 基础库','FDC '+id.replace(/^F/,'')+' · NDB '+referenceNumber(id),i,usWords(id))
    }
  })
  cache.set(samples,output)
  return output
}

export function nameMatch(p,samples,query) {
  if(!query||!samples)return false
  const words=terms(query)
  return rows(p.key,samples).some(row=>words.every(word=>row.search.includes(word)))
}
function entry(p,x) {
  const {r,title,sub,source,code,i}=x
  if(i===-1)return `<div class="nameLink">${link('https://nlc.chinanutri.cn/fq/foodinfo/'+code+'.html',title)}
    <small>中国疾控中心成分表 · ${esc(code)}</small></div>`
  const label=source==='分类名'?'分类名':source+' · '+code
  return btn('sample:'+p.key+':'+i,`<span${r===2?' lang="en"':''}>${esc(title)}</span>
      ${sub?'<small>'+esc(sub)+'</small>':''}<small>${esc(label)}</small>`,'nameLink')
}
function column(p,index,all,query) {
  const pool=all.filter(row=>row.r===index)
  const words=terms(query)
  const rank=row=>words.length&&words.every(w=>row.search.includes(w))?-1:
    index===0&&row.i===-1?0:index===2&&/\braw\b/i.test(row.title)?1:2
  pool.sort((a,b)=>rank(a)-rank(b))
  const visible=pool.slice(0,3).map(x=>entry(p,x)).join('')
  const extra=pool.length>3?`<details><summary>另有 ${pool.length-3} 条</summary>
    ${pool.slice(3).map(x=>entry(p,x)).join('')}</details>`:''
  return `<section><h4>${regions[index]}</h4>${visible||'<p>尚无对照记录</p>'}${extra}</section>`
}
export function regionRows(plates,samplesOf,query) {
  return plates.map((p,i)=>{
    const first=btn('folio:'+p.key,`<img src="${picture(p.cover)}" alt="" width="96" height="90"${i>4?' loading="lazy"':''}>
      <span>${esc(p.name)} ${icon('ArrowRight',15)}</span>`)
    const items=rows(p.key,samplesOf(p.key)||[])
    return `<article class="nameRow" data-name-row="${p.key}">
      <h3>${first}${p.sci?'<i lang="la">'+esc(p.sci)+'</i>':''}</h3>
      ${regions.map((_,j)=>column(p,j,items,query)).join('')}
    </article>`
  }).join('')
}
