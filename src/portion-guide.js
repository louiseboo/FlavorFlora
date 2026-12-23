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

export function portionGuide(key, samples, tab, uid) {
  if (!samples || (uid && (tab !== 'composition' || !ratios.has(uid)))) return ''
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
  const root = 'https://www.mext.go.jp/content/20201225-mxt_kagsei-mext_01110_011.pdf#page='
  const sources = [...pages].sort().map(n=>link(root+n, '第 '+n+' 页')).join(' ')
  return `<section class="portionGuide">
    <h3>馅占了多少？</h3>
    <p>按日本成分表使用的重量份换算。深绿代表外层，赭色代表馅。不同店家的实际用量会有变化。</p>
    <div>${rows.join('')}</div>
    <p>日本文部科学省 · 配方说明　${sources}</p>
  </section>`
}
