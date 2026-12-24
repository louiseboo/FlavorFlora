import { icon, btn, esc } from './ui'
import { taking, partName } from './plant-map'
import { lensControl } from './lens'
import { sharedKey } from './folios'
import { photoMode } from './growing'
import { amount, herbs } from './data'

const uses = ['全部', '香草', '香辛料', '蔬菜', '水果', '谷豆']
const additional = ['菌藻', '饮品', '辅料']
const life = [
  ['seed', '种子与核'],
  ['growth', '芽与孢子'],
  ['plant', '原株'],
  ['leaf', '茎叶'],
  ['flower', '花'],
  ['fruit', '果实'],
]
const finish = [
  ['fresh', '鲜品'],
  ['dry', '干品'],
  ['powder', '研磨'],
  ['prepared', '加工品'],
]

const groupControl = (name, state, label = name) =>
  `<button type="button" data-act="group:${name}" aria-pressed="${name === state.group}" class="cat">${label}</button>`
function observation(label, choices, state) {
  return `<div class="plateGroup" role="group" aria-label="${label}">
  <span class="atlasLabel">${label}</span><div>
  ${choices.map(([id, title]) => `<button type="button" data-act="observe:${id}" aria-pressed="${state.look === id}">${title}</button>`).join('')}</div>
 </div>`
}
function harvest(state) {
  return `<label class="plantPicker takePart ${state.take ? 'inUse' : ''}"><span>${partName(state.take) || '取用部位'}</span>${icon('ChevronDown', 15)}
 <select id="takePart" aria-label="按取用部位筛选">
 <option value="">所有部位</option>${Object.entries(taking)
   .map(([id, name]) => `<option value="${id}" ${state.take === id ? 'selected' : ''}>${name}</option>`)
   .join('')}
 </select></label>`
}
export function options(state) {
  return `<div class="illustratedIndex">
   ${observation('看生长', life, state)}
   ${observation('看形态', finish, state)}
   ${lensControl(state)}
 </div>
 <div class="atlasBrowse">
  <div class="categories" role="group" aria-label="按食材用途筛选">
   <span class="atlasLabel">找食材</span><div>${uses.map((n) => groupControl(n, state)).join('')}</div>
  </div>
  <div class="partTools">
    <div class="supplement" role="group" aria-label="其他食材"><span class="atlasLabel">另册</span>${additional.map((n) => groupControl(n, state)).join('')}</div>
    ${harvest(state)}${photoMode()}
  </div>
 </div>
 <div class="subjectLinks" role="group" aria-label="查专题">
  <div><span class="atlasLabel">查专题</span>${groupControl('药食同源', state, '药食同源 <span>' + herbs.length + '</span>')}${groupControl(sharedKey, state)}<a class="allSources" href="#pantry" data-act="go:pantry">食材总索引 ${icon('ArrowRight', 15)}</a></div>
  <div class="specialBooks">
    <a class="linkCT" href="#plates/all/detail" data-act="visitDetails">局部放大</a>
    <a class="linkCT" href="#plates/all/micro" data-act="visitMicro">显微镜</a>
    <a class="linkCT" href="#plates/all/ct" data-act="visitScans">CT 断层</a>
    <a class="linkCT" href="#plates/all/model" data-act="visitModels">3D 标本</a>
  </div>
 </div>`
}
export function referenceBar(total) {
  return `<div class="indexLine">
   <a href="#pantry" data-act="go:pantry">食材总索引 <small>${amount(total)} 条</small> ${icon('ArrowRight', 16)}</a>
   <div class="hot"><span>从这些食材开始</span>${['香菜', '八角', '薄荷', '姜黄'].map((t) => btn('try:' + t, t)).join('')}</div>
   <a href="#atlas/med" data-act="topic:med">食药物质选录 <small>${herbs.length} 项</small> ${icon('ArrowRight', 16)}</a>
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
