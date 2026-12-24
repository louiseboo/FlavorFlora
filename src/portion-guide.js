import {btn, esc, link} from './ui'
import './portion-guide.css'

// Weight parts from MEXT's notes on the Japanese reference foods.
// The stable identifiers belong to the composition table, not to a recipe
// we can apply to other countries' samples with similar names.
// MEXT gives ingredients as input weights, not as an analysis of the finished food.
const mixtures = new Map()
function mix(id, page, title, ingredients, focus) {
  mixtures.set('J'+id, {page,title,ingredients,focus})
}
const layers = new Map([
  ['J15108', {page:312, title:'软心糖豆', heading:'一粒糖豆有多少糖衣？', parts:[
    ['糖衣', 5, {上白糖:100,阿拉伯胶:'少量'}],
    ['软心', 6, {水饴:200,上白糖:100,马铃薯淀粉:90,条状琼脂:9}],
  ]}],
])

function layerGuide(key,samples,tab,uid) {
  const index = samples.findIndex(([source,id]) => source==='composition' && layers.has(id) &&
    (!uid || (tab===source && id===uid)))
  if(index<0) return ''
  const id = samples[index][1]
  const {page,title,parts,heading} = layers.get(id)
  const total = parts.reduce((n,[,weight]) => n + weight,0)
  const bars = parts.map(([name,w])=>`<span class="mixItem"><span>${esc(name)}</span>
    <span aria-hidden="true"><i style="width:${100*w/total}%"></i></span><span>${w} 份</span></span>`).join('')
  const body = `<span class="partName"><b>${esc(title)}</b><span>成品重量比 ${parts.map(r=>r[1]).join(' ∶ ')}</span></span>
    <span class="mixBars">${bars}</span><span class="partCaption">日本 ${id.slice(1)} · ${uid?'本条':'查看样本'}</span>`
  const details = parts.map(([name,,input])=>`<details><summary>${esc(name)}的投料</summary>
    <p>${Object.entries(input).map(([n,x])=>esc(n)+' '+(typeof x==='number'?x+' 份':esc(x))).join('，')}。</p></details>`).join('')
  return `<section class="portionGuide mixGuide layeredGuide">
    <h3>${esc(heading)}</h3>
    <p>图中按成品各部分的重量画。展开看每一层的投料，${parts.length===3?'三':'两'}份配方各自计量。</p>
    <div>${uid ? `<div aria-current="true" class="partRow">${body}</div>` : btn('sample:'+key+':'+index,body,'partRow')}${details}</div>
    <p>日本文部科学省 · 配方说明　${link(portionSource+page,'第 '+page+' 页')}</p>
  </section>`
}

mix(15109, 312, '层层彩糖', {上白糖:100}, '上白糖')
mix(15110, 312, '硬糖', {上白糖:55,水饴:45}, '水饴')

const portionSource = 'https://www.mext.go.jp/content/20201225-mxt_kagsei-mext_01110_011.pdf#page='
function inputGuide(key, samples, tab, uid) {
  const rows = []
  const pages = new Set()
  samples.forEach(([source, id], index) => {
    if (source!=='composition' || !mixtures.has(id) || (uid && (source!==tab || uid!==id))) return
    const {page,title,ingredients,focus} = mixtures.get(id)
    pages.add(page)
    const total = Object.values(ingredients).reduce((a,b)=>a+b,0)
    const part = n=>100*n/total
    const lines = Object.entries(ingredients).map(([name,weight])=>`
      <span class="mixItem${name===focus?' noted':''}">
        <span>${esc(name)}</span>
        <span aria-hidden="true"><i style="width:${part(weight)}%"></i></span>
        <span>${weight} 份</span>
      </span>`).join('')
    const body = `<span class="partName"><b>${esc(title)}</b><span>${esc(focus)}约占 ${+part(ingredients[focus]).toFixed(2)}%</span></span>
      <span class="mixBars">${lines}</span>
      <span class="partCaption"><span>合计 ${+total.toFixed(2)} 份</span><span>日本 ${id.slice(1)} · ${uid?'本条':'查看样本'}</span></span>`
    rows.push(uid ? `<div aria-current="true" class="partRow">${body}</div>`
      : btn('sample:'+key+':'+index,body,'partRow'))
  })
  if (!rows.length) return ''
  const links = [...pages].sort().map(p=>link(portionSource+p,'第 '+p+' 页')).join(' ')
  return `<section class="portionGuide mixGuide">
    <h3>这一份用了什么？</h3>
    <p>按日本成分表的原料重量份绘制。比例按投料时的总重计算，成品的水分和重量还会变化。</p>
    <div>${rows.join('')}</div>
    <p>日本文部科学省 · 配方说明　${links}</p>
  </section>`
}

export function portionGuide(key, samples, tab, uid) {
  if (!samples) return ''
  return inputGuide(key,samples,tab,uid) || layerGuide(key,samples,tab,uid)
}
