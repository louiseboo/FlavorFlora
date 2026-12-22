import plates from './folios/closeups.json'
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
  const parts = Object.entries(plates[id][2]).filter(([, part]) => !part[7] || part[7] === subject)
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

export function detailKeys(id) {
  if (!hasDetail(id)) return ''
  const items = [['whole', ['全图']], ...Object.entries(plates[id][2])]
  return `<div class="detailKeys" data-sheet="${id}" data-panel="whole">
    <div class="detailTabs" role="group" aria-label="看图中细节">${items.map(([key, [title]]) =>
      `<button type="button" data-act="inspect:${key}" aria-pressed="${key === 'whole'}">${esc(title)}</button>`
    ).join('')}</div>
    <p aria-live="polite">${selectedDetail(id, 'whole').note}</p>
  </div>`
}

export function setDetail(root, token) {
  const keys = root?.querySelector('.detailKeys')
  const frame = root?.querySelector('.detailCrop')
  if (!keys || !frame || !token) return false
  const id = keys.dataset.sheet
  if (!hasDetail(id) || (token !== 'whole' && !Object.hasOwn(plates[id][2], token))) return false
  const { title, note, style } = selectedDetail(id, token)
  keys.dataset.panel = token
  frame.style.cssText = style
  const img = frame.querySelector('img')
  img.alt = token === 'whole' ? img.dataset.caption : note
  const opener = frame.closest('.viewZoom')
  if (opener) {
    const type = opener.querySelector('.medium').textContent
    const label = type + ' · 放大查看' + (token === 'whole' ? img.alt : title + ' · ' + note)
    opener.setAttribute('aria-label', label)
    opener.title = label
  }
  for (const b of keys.querySelectorAll('button'))
    b.setAttribute('aria-pressed', String(b.dataset.act === 'inspect:' + token))
  keys.querySelector('p').textContent = note
  return true
}
