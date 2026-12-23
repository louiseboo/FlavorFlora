import blends from './folios/blends.json'
import { picture, volume } from './folios'
import { norm } from './data'
import { btn, esc, icon, link } from './ui'

// These links describe a particular published label or example. Never give
// a nutrient record the ingredients, weights or allergens of this example.
const grouped = new Map()
for (const [key, { items }] of Object.entries(blends)) {
  for (const [, id] of items) {
    if (!grouped.has(id)) grouped.set(id, new Set())
    grouped.get(id).add(key)
  }
}

// Search a product by the material shown. A link to the same fruit does
// not make mace a match for nutmeg, or white pepper for black pepper.
const names = {
  白胡椒: 'white pepper 胡椒',
  黑胡椒: 'black pepper 胡椒',
  肉豆蔻衣: 'mace 肉蔻衣 豆蔻衣',
  肉豆蔻: 'nutmeg 肉蔻',
  橘皮: '陈皮 陳皮 ちんぴ mandarin peel tangerine peel',
  芫荽籽: '香菜 香菜籽 coriander seed cilantro',
  藤椒: '青花椒 竹叶花椒 green Sichuan pepper tengjiao',
  日本花椒: '山椒 sansho',
  黑绿豆: 'urad dal black gram',
  木豆: 'toor dal pigeon pea',
  鹰嘴豆: 'chana dal chickpea',
  辣椒: 'chilli chili chile',
  红椒粉: '辣椒 paprika',
  麻籽: '火麻仁 hemp seed',
  干姜: '姜 ginger dried ginger',
  生姜: '姜 ginger fresh ginger',
  甘草: 'liquorice licorice',
  黑种草籽: 'nigella kalonji',
}
function itemMatch([label, id], query) {
  const p = volume.get(id)
  return [label, names[label] || p.name, names[label] ? '' : p.en].some(t => norm(t).includes(query))
}

export function blendMatch(key, query) {
  const row = blends[key]
  return Boolean(row && query && (norm(row.title).includes(query) || row.items.some(it => itemMatch(it, query))))
}

export function blendPlate(key, photos, state) {
  const row = blends[key]
  if (!row || state.art === 'study') return
  const id = row.cover
  const slide = photos.findIndex(([pic]) => pic === id)
  if (slide < 0) return
  const q = norm(state.q || '')
  const items = [...row.items]
  if (q) items.sort((a, b) => Number(itemMatch(b, q)) - Number(itemMatch(a, q)))
  const caption = items.map(([label]) => label).join(' · ')
  return { id, slide, caption, label: '拆开香料包', type: items.length + ' 张原料图', drawing: false }
}

export const blendJump = key => blends[key]
  ? btn('jump:blendSheet', '看配料图' + icon('ArrowRight', 14), 'paperJump')
  : ''

export function blendSheet(key, sample) {
  const row = blends[key]
  if (!row) {
    const choices = grouped.get(key)
    if (!choices) return ''
    return `<section class="inBlends"><h3>相关配料图</h3>
      <div>${[...choices].map(id => btn('inspectBlend:' + id, esc(volume.get(id).name) + icon('ArrowRight', 13), 'paperJump')).join('')}</div></section>`
  }
  const tiles = row.items.map(([label, source, photo, part]) =>
    btn('openPart:' + source + ':' + photo,
      `<img src="${esc(picture(photo))}" loading="lazy" alt=""><span>${esc(label)}</span><small>${esc(part)}</small>`, 'blendItem'))
  return `<section id="blendSheet" aria-labelledby="blendTitle" tabindex="-1">
    <div class="blendHead"><span>配料图 · ${tiles.length} 张</span>
      ${btn('shareBlend:' + key, icon('Link2',14) + '复制配料图链接', 'paperJump')}</div>
    <h3 id="blendTitle">${esc(row.title)}</h3>
    <p>${esc(row.note)}</p>
    <div class="blendItems">${tiles.join('')}</div>
    <p class="blendNote">点图查看原料详卡。图中选取一份记录里的原料作形态对照，排列不代表用量。${sample ? '所选营养样品的配方可能不同。' : '同名产品的配方可能不同。'}</p>
    <div class="blendCredit">${link(row.source[1],row.source[0])}</div>
  </section>`
}

export function jumpBlend(dialog) {
  const section = dialog.querySelector('#blendSheet')
  if (section) {
    section.focus({ preventScroll: true })
    section.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
}
