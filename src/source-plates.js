import { ingredients } from './materials'
import { microscopeRoles } from './microscope'
import { preferredPlate } from './form-sheet'
import { detailFor, detailImage, selectedDetail } from './closeups'
import { picture } from './folios'
import { esc, icon } from './ui'

// The relation table includes recipe examples as well as similar products.
// Never turn a linked specimen into a photo or a sample of the parent food.
const mixes = new Set('G72 G73 G74 G75 G76 G77 G78 G79 G80 G81 G100 F26 F37 F38 F51 F52'.split(' '))
const layers = [
  ['pick', '取材示例', ''],
  ['plant', '原株', '株'],
  ['bloom', '花与果', '花果穗'],
  ['seed', '籽与核', '籽核'],
  ['fresh', '鲜品', '鲜'],
  ['dry', '干品', '干'],
  ['powder', '粉与碎粒', '粉'],
  ['lens', '镜下', '微'],
]

function match({ p, name, role }, book, roles, medium) {
  let best
  const photos = book[p.key].photos
  photos.forEach(([id, kind, caption, also = ''], i) => {
    const magnified = microscopeRoles(id)
    if (roles === '粉' && magnified) return
    const code = roles ? [...roles].find(c => (kind + also + magnified).includes(c)) : kind === role && role
    if (!code) return
    const type = medium(id, caption)
    const panel = detailFor(id, code, p.key)
    const historic = ['历史图绘', '馆藏标本', '图绘'].includes(type)
    const score = !roles ? 0 : preferredPlate(p.key, code, id) ? -1 :
      (id.startsWith('v') ? 16 : 0) + (historic ? 4 : 0) +
      (roles === '微' ? (magnified.includes('单') ? 0 : magnified.includes('混') ? 8 : 1) :
        (kind === code ? 0 : 2)) + (panel ? 0 : 1)
    if (best && best.score <= score) return
    best = { key: p.key, name: roles ? p.name : name, id, i, type, panel, score,
      caption: panel ? selectedDetail(id, panel).note : caption }
  })
  return best
}

export function sourceLayers(key, book, medium) {
  const group = ingredients.get(key)
  if (!group) return []
  return layers.map(([id, label, roles]) => {
    const items = group.items.map(item => match(item, book, roles, medium)).filter(Boolean)
    return { id, label: !roles && !mixes.has(key) ? '对照图' : label, items }
  }).filter(layer => layer.items.length)
}

export function sourcePlates(key, rows, stage, open = mixes.has(key)) {
  if (!rows.length) return ''
  const { text, items } = ingredients.get(key)
  const active = rows.find(row => row.id === stage) || rows[0]
  const title = mixes.has(key) ? '拆开看原料' : '相关图版'
  const tabs = rows.map(row =>
    `<button type="button" data-act="sourceStage:${row.id}" aria-pressed="${row.id === active.id}">${row.label}</button>`
  ).join('')
  const prints = active.items.map(({id, name, type, panel, caption}, index) =>
    `<button type="button" data-act="sourcePrint:${index}" aria-label="${esc(name)} ${esc(type)}${panel ? '局部' : ''}，放大查看 · ${esc(caption)}">
       <span class="sheetPhoto">${detailImage(id, picture(id), caption, panel, true)}</span>
       <strong>${esc(name)}</strong><span>${esc(type)}${panel ? '局部' : ''}</span>
     </button>`
  ).join('')
  return `<details class="sourcePlates"${open ? ' open' : ''}>
    <summary><strong>${title}</strong><span>${items.length} 项</span>${icon('ChevronDown', 16)}</summary>
    <p>${esc(text)}</p>
    ${rows.length > 1 ? `<div class="sourceStages" role="group" aria-label="按形态看相关图版">${tabs}</div>` : ''}
    <div class="sourcePrints">${prints}</div>
    <div class="sourceCount" role="status">${active.label} · ${active.items.length} / ${items.length} 项有图　点图查看原图与出处</div>
  </details>`
}
