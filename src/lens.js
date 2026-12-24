import { blendPlate } from './blends'
import { isMicroscope } from './microscope'
import models from './folios/model-viewers.json'
import { firstPlate } from './sights'
import { partMatch } from './part-names'
import { detailFor, detailImage, detailCount, selectedDetail } from './closeups'
import { esc, icon, btn } from './ui'
import { medium, galleryOf, labels } from './reader'
import { picture } from './folios'
import { drawStudy, illustrations } from './studies'

// Only explicit roles qualify. A fruit does not imply a seed photograph,
// and a powdered raw material does not imply permission to consume it.
export const lenses = {
  plant: ['原株', '株'],
  harvest: ['取用部位', '部'],
  source: ['来源与部位', '源部'],
  seed: ['籽实与核', '籽核'],
  micro: ['显微镜', '微'],
  powderphoto: ['粉末显微', '末'],
  tissue: ['组织切片', '剖'],
  spicescope: ['香辛料显微', '单'],
  blend: ['混合粉显微', '混'],
  powders: ['粉末图谱', '谱'],
  ct: ['CT 断层', '层'],
  detail: ['局部放大', '细'],
  growth: ['芽与孢子', '芽孢'],
  flower: ['花序与花', '花穗'],
  leaf: ['茎叶', '叶'],
  fruit: ['果实与果皮', '果壳'],
  fresh: ['鲜品', '鲜'],
  dry: ['干品', '干'],
  powder: ['粉与碎粒', '粉'],
  prepared: ['加工品', '制'],
  kitchen: ['厨房应用', '用'],
}
// Models open on the museum site, with one credited local preview per card.
// Keep them separate from the roles of photos that travel in the offline book.
export const plateChoices = { ...lenses, model: ['3D 标本'], blends: ['拆开香料包'] }
const kinds = { any: '全部图像', source: '资料图', study: '示意图' }
const groups = {
  all: '全部', spices: '香辛料', herbs: '香草', vegetables: '蔬菜', fruits: '水果', grains: '谷豆',
  fungi: '菌藻', drinks: '饮品', pantry: '辅料', med: '药食同源', regions: '中美对照',
}

export function plateAddress(state) {
  const group = Object.keys(groups).find(k => groups[k] === state.group) || 'all'
  const query = new URLSearchParams()
  for (const k of ['art', 'q', 'flavor', 'part', 'family', 'market','take']) {
    if (state[k] && !(k === 'art' && state[k] === 'any')) query.set(k, state[k])
  }
  return '#plates/' + group + '/' + state.look + (query.size ? '?' + query : '')
}

export function readPlateAddress(hash) {
  const [path, search] = hash.split('?')
  const [, group, look] = path.split('/')
  const q = new URLSearchParams(search)
  if (!Object.hasOwn(groups, group) || !Object.hasOwn(plateChoices, look)) return
  const art = Object.hasOwn(lenses, look) && Object.hasOwn(kinds, q.get('art')) ? q.get('art') : 'any'
  const state = { group: groups[group], look, art }
  if(q.has('take'))state.take=q.get('take')
  for (const k of ['q', 'flavor', 'part', 'family', 'market']) state[k] = q.get(k) || ''
  return state
}

const viewGroups = [
  ['生长阶段', ['seed','growth','plant','leaf','flower','fruit']],
  ['取用与加工', ['fresh','dry','powder','prepared','kitchen','harvest','source']],
  ['细节与结构', ['detail','micro','ct','model','powderphoto','tissue','spicescope','blend','powders','blends']],
]
export function lensControl(state) {
  const options = viewGroups.map(([group,keys])=>`<optgroup label="${group}">${keys.map(key =>
    `<option value="${key}" data-act="observe:${key}"${key === state.look ? ' selected' : ''}>${plateChoices[key][0]}</option>`).join('')}</optgroup>`).join('')
  const title = plateChoices[state.look]?.[0] || '生长与形态'
  return `<label class="lensChoice${state.look ? ' looking' : ''}"><span>${title}</span>${icon('ChevronDown', 14)}
    <select id="look" aria-label="${title}，按图像形态浏览"><option value="">全部形态</option>${options}</select></label>`
}

export function mediumControl(state) {
  if (state.look === 'model' || state.look === 'blends') return ''
  if ((['ct','detail'].includes(state.look) || isMicroscope(state.look)) && state.art !== 'study') return ''
  const items = Object.entries(kinds).map(([key, value]) =>
    `<button data-act="art:${key}" aria-pressed="${state.art === key}">${value}</button>`)
  return `<div class="lensMedia" role="group" aria-label="选择图像类型">${items.join('')}</div>`
}

export function matchingPlate(p, state) {
  const photos = galleryOf(p.key)
  if (!photos || !state.look) return
  if (state.look === 'blends') return blendPlate(p.key, photos, state)
  if (state.look === 'model') {
    const model = models[p.key]
    if (!model || state.art === 'study') return
    const slide = photos.findIndex(([id]) => id === model[2])
    if (slide < 0) return
    const [id,,caption] = photos[slide]
    return { id, caption, label: '3D 标本', type: '3D · 联网', slide, drawing: false }
  }
  const [, roles] = lenses[state.look]
  const choice = partMatch(p.key, state.q)
  const subset = choice && choice.images.map(id => photos.find(row => row[0] === id)).filter(Boolean)
  const target = subset && firstPlate(subset, roles)
  const origin = state.art !== 'study' && (target ?
    {slide: photos.indexOf(subset[target.slide]), role: target.role} : firstPlate(photos, roles))
  const drawing = !origin && state.art !== 'source' && firstPlate(photos, roles, true)
  if (origin || drawing) {
    const { slide, role } = origin || drawing
    const [id, , caption] = photos[slide]
    const type = drawing ? '形态示意' : medium(id, caption)
    return { id, caption, title: target && !drawing ? choice.title : '', panel: detailFor(id, role, p.key), label: labels[role], type, slide, drawing: Boolean(drawing) }
  }
  if (state.art === 'source') return
  const studies = illustrations(p)
  const index = studies.findIndex(s => !s.relative && (roles.includes(s.role) || (s.also && roles.includes(s.also))))
  if (index < 0) return
  const item = studies[index]
  return { item, caption: item.caption, label: item.name, type: '形态示意', slide: photos.length + index, drawing: true }
}

export function formCard(p, view, lazy, medicine) {
  const image = view.item ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawStudy(view.item, 'example', true)) : picture(view.id)
  const title = medicine && p.med || view.title || p.name
  const plain = view.item ? view.item.name + '示意' : view.caption
  const focus = view.panel && selectedDetail(view.id, view.panel)
  const text = focus && !(view.panel === 'field' && view.id.startsWith('q')) ? focus.note : plain
  const caption = text.length > 32 ? text.slice(0, 31) + '…' : text
  const source = view.label === '局部放大' ? detailCount(view.id) + ' 处细节' : view.type
  const number = String(p.number).padStart(2, '0')
  return btn('openForm:' + p.key,
    `<span class="art">${detailImage(view.id, esc(image), plain, view.panel, lazy)}</span>
     <span class="cardId"><span>${number}</span>${esc(source)}</span>
     <span class="cardtext"><strong>${esc(title)}</strong></span>
     <span class="formCaption">${esc(view.item ? view.caption : caption)}</span>`,
    'opencard expandedCard formCard' + (view.label === 'CT 断层' ? ' ctCard' : '') + (view.drawing ? ' drawn' : ''))
}
