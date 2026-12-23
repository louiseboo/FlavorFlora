import {historical, microscopeFocus} from './microscope'
import plates from './folios/closeups.json'
import legends from './folios/figure-keys.json'
import {esc} from './ui'

// Each rectangle is measured in pixels on the credited WebP. The image
// remains intact. Changing the frame never creates an extra gallery entry.
export const hasDetail = id => Object.hasOwn(plates, id)

export function detailCount(id) {
  return hasDetail(id) ? Object.keys(plates[id][2]).length : 0
}

// A paper may place two different ingredients on one plate. Limit the
// suggested focus to the current ingredient while keeping the other views.
export function detailFor(id, role, subject) {
  if (!hasDetail(id)) return
  if (id.startsWith('q')) return 'field'
  if (['微', '谱', '单', '混'].includes(role)) {
    if (!historical(id)) return microscopeFocus(id, subject)
    role = '粉'
  }
  // A shared control (e.g. plain maize grits) can precede all study subjects.
  const panels = Object.entries(plates[id][2])
  const parts = [
    ...panels.filter(([, part]) => part[7] && part[7] === subject),
    ...panels.filter(([, part]) => !part[7]),
  ]
  return parts.find(([, part]) => part[1].includes(role))?.[0] ||
    (role === '细' ? parts[0]?.[0] : undefined)
}

export function selectedDetail(id, token) {
  const [width, height, parts] = plates[id]
  const [title, , x, y, w, h, note] = Object.hasOwn(parts, token) ? parts[token] :
    ['全图', '', 0, 0, width, height, '选择图中一处，放大看它的形状和纹理。']
  const pct = n => Number((100 * n).toFixed(5)) + '%'
  const style = `--ratio:${w / h};--extent:${pct(width / w)};--start-x:${pct(-x / w)};--start-y:${pct(-y / h)}`
  return { title, note, style }
}

export function detailImage(id, image, caption, token = 'whole', lazy = false) {
  const loading = lazy ? ' loading="lazy"' : ''
  if (!hasDetail(id)) return `<img alt="${esc(caption)}" src="${image}"${loading}>`
  const { note, style } = selectedDetail(id, token)
  const alt = token === 'whole' ? caption : note
  return `<span class="detailFrame"><span class="detailCrop" style="${style}"><img alt="${esc(alt)}" data-caption="${esc(caption)}" src="${image}"${loading}></span></span>`
}

// The address describes two distinct details of the same published figure.
// It never replaces the author, source caption or original scale bars.
const naturalPairs = {
  'p11-3': [['long', 'cross'], ['flowers', 'flower']],
  'p56-3': [['seed', 'cut'], ['bloom', 'flower']],
  w4a60206bcaa55: [['leaf', 'root'], ['flower', 'ovary']],
  w5d76b77dba863: [['fruit', 'seed'], ['cut', 'embryo']],
  wda66ca2590e06: [['rhizome', 'dry']],
  w07ae224af912e: [['cluster', 'cut']],
  w5b9505ed87df1: [['fruit', 'seed']],
  w504578189c7e0: [['seed', 'cut']],
  w431588a3dcdbf: [['nut', 'seed']],
  wc7e8c892bda79: [['fruit', 'cut']],
  w3bf9b6f5cfbc5: [['fruit', 'cut']],
  wee942f851d2e4: [['young', 'ripe']],
  w8e75712c002a0: [['pod', 'seed']],
  w92ab3c6dbb00d: [['fruit', 'meat']],
  o1bcece68899ae: [['layered', 'red'], ['green', 'red']],
  oa3998deff1f20: [['fresh', 'roll'], ['flower', 'fruit']],
  oe0072b2b17462: [['vegetative', 'root'], ['bolting', 'rest']],
  o6c3176adc5b9c: [['stem', 'base'], ['plant', 'leaf']],
  o6e44607caa1ea: [['root', 'powder'], ['ginger', 'sand'], ['finger', 'galangal']],
  o579364b66a581: [['true', 'saigon'], ['true-crystal', 'saigon-crystal'], ['true-fibre', 'saigon-fibre'], ['true-cork', 'saigon-cork']],
  o90bbd4c0bda26: [['cluster', 'free'], ['starch', 'needles']],
  o93dea1fc14111: [['turmeric', 'ginger'], ['cardamom', 'coriander'], ['group', 'cells']],
  o8dbb243ae87ec: [['inside', 'cross'], ['first', 'late']],
  o2ac4989d1258d: [['long', 'round']],
  o918f7ef340e63: [['husk', 'powder']],
  o8f6ab0b1adabb: [['bud', 'ripe'], ['seed', 'open']],
}

// Printed keys are tiny on a phone. Keep the facsimile in the frame,
// with a separate, reflowable reading of the letter and number labels.
function readLegend(id) {
  return (legends[id] || []).map(item => {
    const split = item.indexOf(' ')
    return `<span class="figureLabel"><b>${esc(item.slice(0, split))}</b> ${esc(item.slice(split + 1))}</span>`
  }).join('')
}

export function detailKeys(id, subject = '') {
  if (!hasDetail(id)) return ''
  const items = [['whole', ['全图']], ...Object.entries(plates[id][2])]
  return `<div class="detailKeys" data-sheet="${id}" data-subject="${esc(subject)}" data-panel="whole">
    <div class="detailTabs" role="group" aria-label="看图中细节">${items.map(([key, [title]]) =>
      `<button type="button" data-act="inspect:${key}" aria-pressed="${key === 'whole'}">${esc(title)}</button>`
    ).join('')}
    <button type="button" class="pinDetail" data-act="pairDetail" aria-pressed="false" title="同时放大这幅图的两个局部"><span aria-hidden="true"></span>局部对照</button></div>
    <p aria-live="polite" aria-atomic="true">${selectedDetail(id, 'whole').note}</p>
  </div>`
}

export function nextDetail(keys, pick) {
  const {sheet, subject, panel} = keys.dataset
  const [a, b] = panel.split('~')
  if (pick === 'whole') return pick
  if (b) {
    if (!pick) return a
    // The first detail stays in place. Tap it to reverse the two positions.
    return pick === a ? b + '~' + a : a + '~' + pick
  }
  if (pick) return pick
  const options = Object.keys(plates[sheet][2])
  const study = historical(sheet) || sheet.startsWith('q')
  const preferred = naturalPairs[sheet] || (study ? [['one', 'two']] : [])
  const overview = a === 'whole' || (study && a === 'field')
  const focus = microscopeFocus(sheet, subject)
  const start = overview ? focus || preferred[0]?.[0] || detailFor(sheet, '细', subject) || options[0] : a
  const neighbour = preferred.find(pair => pair.includes(start))?.find(t => t !== start)
  const owner = plates[sheet][2][start]?.[7]
  const same = options.find(t => t !== start && owner && plates[sheet][2][t][7] === owner)
  return start + '~' + (neighbour || same || options[(options.indexOf(start) + 1) % options.length])
}

function pairNote(rows) {
  return `<span class="pinNote">点名称更换图 2，点图 1 的名称互换位置。比例见原图。</span>` +
    rows.map(({title, note}, i) => `<span class="pairReading"><b>${i + 1} · ${esc(title)}</b> ${esc(note)}</span>`).join('')
}

function framePart(row, i, img) {
  const plate = document.createElement('span')
  plate.className = 'platePart'
  const mount = document.createElement('span')
  mount.className = 'plateWindow'
  const crop = document.createElement('span')
  crop.className = 'detailCrop'
  crop.style.cssText = row.style
  const copy = img.cloneNode(false)
  copy.alt = row.note
  crop.append(copy)
  mount.append(crop)
  const title = document.createElement('span')
  title.className = 'partTitle'
  title.textContent = (i + 1) + ' · ' + row.title
  plate.append(title, mount)
  return plate
}

export function setDetail(root, token) {
  const keys = root?.querySelector('.detailKeys')
  const frame = root?.querySelector('.detailFrame')
  const img = frame?.querySelector('img')
  if (!keys || !img || typeof token !== 'string' || !token) return false
  const id = keys.dataset.sheet
  if (!hasDetail(id)) return false
  const entries = plates[id][2]
  const ids = token.split('~')
  const paired = ids.length === 2
  if (token !== 'whole' && (ids.length > 2 || ids[0] === ids[1] || ids.some(k => !Object.hasOwn(entries, k)))) return false

  const rows = ids.map(k => selectedDetail(id, k))
  keys.dataset.panel = token
  frame.classList.toggle('detailPair', paired)
  // Wide details (e.g. the two rows of a time series) read better stacked.
  const ratio = paired ? Math.min(...ids.map(k => entries[k][4] / entries[k][5])) : 1
  frame.classList.toggle('detailRows', ratio > 1.48)
  frame.classList.toggle('squareParts', ratio > 1.1 && ratio <= 1.48)
  frame.style.setProperty('--pair-ratio', String(ratio))
  if (paired) {
    frame.replaceChildren(...rows.map((row,i) => framePart(row, i, img)))
  } else {
    const crop = img.parentElement
    if (crop.parentElement !== frame) frame.replaceChildren(crop)
    crop.style.cssText = rows[0].style
    img.alt = token === 'whole' ? img.dataset.caption : rows[0].note
  }
  const opener = frame.closest('.viewZoom')
  if (opener) {
    const type = opener.querySelector('.medium').textContent
    // Keep both numbered plate labels in reading order for voice control.
    // The full readings are already available in the live note below.
    const label = paired
      ? [...frame.querySelectorAll('.partTitle')].map(el => el.textContent).join(' ') + ' ' + type + ' · 放大对照'
      : type + ' · 放大查看' + (token === 'whole' ? img.alt : rows[0].title + ' · ' + rows[0].note)
    opener.setAttribute('aria-label', label)
    opener.title = label
  }
  for (const button of keys.querySelectorAll('[data-act^="inspect:"]')) {
    const key = button.dataset.act.slice(8)
    const at = ids.indexOf(key)
    button.setAttribute('aria-pressed', String(at >= 0))
    if (paired && at >= 0) button.dataset.slot = String(at + 1)
    else delete button.dataset.slot
  }
  const toggle = keys.querySelector('.pinDetail')
  toggle.setAttribute('aria-pressed', String(paired))
  toggle.title = paired ? '结束对照，保留第一处' : '同时放大这幅图的两个局部'
  toggle.lastChild.textContent = paired ? '退出对照' : '局部对照'
  const note = keys.querySelector('p')
  if (paired) note.innerHTML = pairNote(rows)
  else note.textContent = rows[0].note
  if (ids.includes('key') && Object.hasOwn(legends, id)) {
    note.insertAdjacentHTML('beforeend', `<span class="figureKey">${readLegend(id)}</span>`)
  }
  return true
}
