import {btn, esc, link} from './ui'
import './portion-guide.css'

// Weight parts from MEXT's notes on the Japanese reference foods.
// The stable identifiers belong to the composition table, not to a recipe
// we can apply to other countries' samples with similar names.
const ratios = new Map()
function split(page, base, filling, left, right, ...samples) {
  for (const sample of samples)
    ratios.set('J'+sample, {page, base, filling, left, right})
}
split(303, '面包', '细豆沙', 10, 7, 15069)
split(303, '面包', '粒馅', 10, 7, 15168)
split(303, '面包', '细豆沙', 22, 78, 15126)
split(303, '面包', '粒馅', 22, 78, 15169)
split(303, '面包', '卡仕达', 5, 3, 15070)
split(303, '面包', '卡仕达', 31, 69, 15130)
split(303, '面包', '草莓酱', 5, 3, 15071)
split(303, '面包', '巧克力馅', 5, 4, 15072)
split(303, '面包', '巧克力馅', 31, 69, 15131)
split(304, '泡芙皮', '卡仕达', 1, 5, 15073)
split(306, '酥皮面包', '细豆沙', 10, 7, 15183, 15171)
split(306, '酥皮面包', '粒馅', 10, 7, 15184, 15172)
split(306, '酥皮面包', '卡仕达', 5, 3, 15185, 15173)
split(306, '甜甜圈', '细豆沙', 10, 7, 15174)
split(306, '甜甜圈', '粒馅', 10, 7, 15175)
split(307, '甜甜圈', '细豆沙', 10, 7, 15177)
split(307, '甜甜圈', '粒馅', 10, 7, 15178)
split(307, '甜甜圈', '卡仕达', 5, 3, 15176, 15179)
split(307, '派皮', '糖煮苹果', 1, 1, 15080)
split(307, '派皮', '肉馅', 8, 2, 15081)
split(308, '华夫饼', '卡仕达', 1, 1, 15084)
split(308, '华夫饼', '草莓酱', 1, 1, 15085)

// MEXT gives ingredients as input weights, not as an analysis of the finished food.
const mixtures = new Map()
function mix(id, page, title, ingredients, focus) {
  mixtures.set('J'+id, {page,title,ingredients,focus})
}
mix(15136, 308, '牛奶寒天', {水:200,牛奶:100,上白糖:30,琼脂粉:1.8}, '琼脂粉')
mix(15087, 309, '橙味果冻', {还原橙汁:300,上白糖:30,明胶粉:5}, '明胶粉')
mix(15088, 309, '咖啡冻', {水:300,上白糖:30,明胶粉:5,速溶咖啡:4}, '明胶粉')
mix(15089, 309, '牛奶果冻', {牛奶:400,上白糖:40,明胶粉:5}, '明胶粉')
mix(15090, 309, '葡萄酒冻', {水:115,砂糖:20,红葡萄酒:15,明胶粉:3}, '明胶粉')
mix(15091, 309, '巴伐利亚奶冻', {牛奶:150,稀奶油:60,砂糖:60,蛋黄:40,水:30,明胶粉:6}, '明胶粉')

mix(15141, 309, '夹心威化', {威化片:100,上白糖:15,起酥油:15}, '威化片')
mix(15095, 310, '沙布列', {低筋面粉:110,上白糖:70,起酥油:30,全蛋:30}, '低筋面粉')
mix(15054, 310, '中式曲奇', {低筋面粉:100,上白糖:70,猪油:65,全蛋:30,膨松剂:1,食盐:0.3}, '猪油')
mix(15096, 311, '叶子酥', {低筋面粉:100,起酥油:50,上白糖:5,食盐:0.2}, '起酥油')
mix(15101, 311, '小麦粉霰', {低筋面粉:100,起酥油:20,食盐:2}, '低筋面粉')

// MEXT lists the three parts of a baked biscuit by weight, then a separate
// formula for each part. There is no common denominator across the formulas.
const layers = new Map([
  ['J15108', {page:312, title:'软心糖豆', heading:'一粒糖豆有多少糖衣？', parts:[
    ['糖衣', 5, {上白糖:100,阿拉伯胶:'少量'}],
    ['软心', 6, {水饴:200,上白糖:100,马铃薯淀粉:90,条状琼脂:9}],
  ]}],
  ['J15100', { page:311, title:'日式双烤曲奇', parts:[
    ['饼干底', 4, {低筋面粉:60,上白糖:20,起酥油:18.5,全脂奶粉:1.2,食盐:0.7,膨松剂:0.3}],
    ['坚果蛋白层', 2, {糖粉:90,蛋白:45,扁桃仁:45}],
    ['乳霜', 1, {起酥油:100,上白糖:100}],
  ]}],
])

function layerGuide(key,samples,tab,uid) {
  const index = samples.findIndex(([source,id]) => source==='composition' && layers.has(id) &&
    (!uid || (tab===source && id===uid)))
  if(index<0) return ''
  const id = samples[index][1]
  const {page,title,parts,heading='这块饼分几层？'} = layers.get(id)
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
mix(15107, 312, '琼脂软糖', {水饴:300,上白糖:100,条状琼脂:5}, '条状琼脂')
mix(15110, 312, '硬糖', {上白糖:55,水饴:45}, '水饴')
mix(15111, 312, '奶油硬糖', {上白糖:100,水饴:20,黄油:10,食盐:0.5}, '黄油')
mix(15112, 312, '花生脆糖', {炒花生:150,上白糖:100,水饴:50,起酥油:5,食盐:0.4,小苏打:0.2}, '炒花生')
mix(15113, 313, '棉花软糖', {上白糖:55,水饴:50,水:20,明胶粉:3}, '明胶粉')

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
  const mixture = inputGuide(key,samples,tab,uid) || layerGuide(key,samples,tab,uid)
  if (mixture) return mixture
  if (uid && (tab !== 'composition' || !ratios.has(uid))) return ''
  const pages = new Set()
  const rows = []
  samples.forEach(([source, id, , , form], index) => {
    if (source !== 'composition' || !ratios.has(id)) return
    const {page,base,filling,left,right} = ratios.get(id)
    pages.add(page)
    const share = Number((100 * right / (right + left)).toFixed(1))
    const description = `${base} ${left} 份，${filling} ${right} 份`
    const name = form && samples.length>1 ? form : filling
    const row = `<span class="partName"><b>${esc(name)}</b><span>馅约占 ${share}%</span></span>
      <span class="partRule" aria-hidden="true"><i style="flex:${left}"></i><i style="flex:${right}"></i></span>
      <span class="partCaption"><span>${description}</span><span>${id.slice(1)} ${uid===id?'· 本条':'· 查看'}</span></span>`
    rows.push(uid===id
      ? `<div aria-current="true" class="partRow">${row}</div>`
      : btn('sample:'+key+':'+index, row, 'partRow'))
  })
  if (!rows.length) return ''
  const sources = [...pages].sort().map(n=>link(portionSource+n, '第 '+n+' 页')).join(' ')
  return `<section class="portionGuide">
    <h3>馅占了多少？</h3>
    <p>按日本成分表使用的重量份换算。深绿代表外层，赭色代表馅。不同店家的实际用量会有变化。</p>
    <div>${rows.join('')}</div>
    <p>日本文部科学省 · 配方说明　${sources}</p>
  </section>`
}
