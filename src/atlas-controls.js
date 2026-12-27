import { icon, btn, esc } from './ui'
import { taking, partName } from './plant-map'
import { lensControl } from './lens'
import { sharedKey } from './folios'
import { photoMode } from './growing'
import { amount, herbs } from './data'

const uses = ['全部', '香草', '香辛料', '蔬菜', '水果', '谷豆', '菌藻']
// Older shared links still resolve, but finished drinks and pantry products
// no longer compete with the plant categories on the front page.
const additional = ['饮品', '辅料']

const groupControl = (name, state, label = name) =>
  `<button type="button" data-act="group:${name}" aria-pressed="${name === state.group}" class="cat">${label}</button>`
function harvest(state) {
  return `<label class="plantPicker takePart ${state.take ? 'inUse' : ''}"><span>${partName(state.take) || '取用部位'}</span>${icon('ChevronDown', 15)}
 <select id="takePart" aria-label="按取用部位筛选">
 <option value="">所有部位</option>${Object.entries(taking)
   .map(([id, name]) => `<option value="${id}" ${state.take === id ? 'selected' : ''}>${name}</option>`)
   .join('')}
 </select></label>`
}
export function options(state) {
  const canReset = state.take || state.look || state.flavor || state.part || state.family || state.group === sharedKey || additional.includes(state.group)
  return `<div class="atlasBrowse">
   <div class="categories" role="group" aria-label="食材分类">
     ${uses.map((n) => groupControl(n, state)).join('')}
     ${groupControl('药食同源', state)}
   </div>
   <div class="compactModes${state.panel || canReset ? ' showing' : ''}">
     ${harvest(state)}${lensControl(state)}
     ${canReset && !state.panel ? btn('reset', '清空条件', 'textbutton') : ''}
   </div>
  </div>
  <div class="advancedViews" ${state.panel ? '' : 'hidden'}>
    ${groupControl(sharedKey, state)}
    <a href="#plates/all/detail" data-act="visitDetails">局部放大</a>
    <a href="#plates/all/micro" data-act="visitMicro">显微镜</a>
    <a href="#plates/all/ct" data-act="visitScans">CT 断层</a>
    <a href="#plates/all/model" data-act="visitModels">3D 标本</a>
    ${photoMode()}
  </div>`
}
// The medicine shortcut and the topic link open the same records. When
// searching, carry the term into the catalogue just like the other sources.
const sources = [
  ['crops', '作物'],
  ['world', '植物'],
  ['local', '营养'],
  ['forms', '分类'],
  ['additives', '辅料'],
]
export function referenceBar(total, query = '') {
  const map = query ? '' : btn('exploreEarth', icon('Globe2', 16) + '分布地图')
  const suffix = query ? '?' + new URLSearchParams({ q: query }) : ''
  return `${query ? `<p class="referenceQuery">在全球名录继续查“${esc(query)}”</p>` : ''}
  <div class="referenceTopics">
    ${map}${sources.map(([key, label]) => btn('extend:' + key, label)).join('')}
  </div>
  <div class="indexLine">
    <a href="#pantry" data-act="go:pantry">食材总索引 <small>${amount(total)} 条</small> ${icon('ArrowRight', 16)}</a>
    <a href="#atlas/med${suffix}" data-act="${query ? 'extend:med' : 'topic:med'}">食药物质选录 <small>${herbs.length} 项</small> ${icon('ArrowRight', 16)}</a>
  </div>`
}

export function takeAddress(f) {
  const query = new URLSearchParams()
  for (const k of ['q', 'flavor', 'part', 'family']) if (f[k]) query.set(k, f[k])
  if (f.group !== '全部') query.set('group', f.group)
  return '#parts/' + f.take + (query.size ? '?' + query : '')
}
export function readTaking(hash) {
  const [path, q] = hash.split('?')
  const take = path.split('/')[1]
  if (!partName(take)) return
  const query = new URLSearchParams(q)
  const o = { take }
  for (const k of ['q', 'flavor', 'part', 'family']) o[k] = query.get(k) || ''
  const group = query.get('group')
  if ([...uses, ...additional, '药食同源'].includes(group)) o.group = group
  return o
}
export function filterHint(f) {
  const flower = f.look === 'flower'
  const part = partName(f.take)
  if (!part && !flower) return ''
  return `<p class="partHelp">${
    part
      ? '取用记录涉及' + esc(part) + '，请在详卡核对实际部位和处理方式。'
      : '这里收的是开花的样子。想找取花的食材，可按部位筛选。'
  }${flower && !part ? btn('takeFlower', '看取花的食材 ' + icon('ArrowRight', 15), 'textbutton') : ''}</p>`
}
