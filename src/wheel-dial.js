import { byId } from './data'
import { esc } from './ui'
import { references } from './wheel-guide'

// Polar geometry uses degrees clockwise from the top of a 1,000 unit plate.
// Allocate a minimum angle to short names and singleton notes. Neither arc
// length nor tint encodes a measured sensory intensity.
const point = (angle, radius) => {
  const a = angle * Math.PI / 180
  return [500 + Math.sin(a) * radius, 500 - Math.cos(a) * radius].map(x => +x.toFixed(2))
}
function arc(a, b, r, R) {
  const large = b - a > 180 ? 1 : 0
  return `M${point(a, r)}L${point(a, R)}A${R} ${R} 0 ${large} 1 ${point(b, R)}L${point(b, r)}A${r} ${r} 0 ${large} 0 ${point(a, r)}Z`
}
function rule(angle, from, to) {
  return `M${point(angle, from)}L${point(angle, to)}`
}

// The first reference is the touch-sized example on the smaller plate.
// All associated specimens remain available in the adjacent photo index.
export function layout(families, compact, detail = -1) {
  const overview = detail === -1
  const abbreviated = compact && overview
  const weight = tag => abbreviated ? 1 : Math.max(2.25, references[tag].length)
  const counts = families.map(group => group[3].reduce((n, t) => n + weight(t), 0))
  const base = abbreviated ? 19 : 14
  const unit = (360 - families.length * base) / counts.reduce((a, b) => a + b)
  const spans = counts.map(n => base + n * unit)
  const rings = [[], [], []]
  let start = overview ? -spans[0] / 2 : 0
  families.forEach(([name, , , tags], family) => {
    if (!overview && family !== detail) return
    const size = overview ? spans[family] : 360
    if (overview) rings[0].push({ family, name, a: start, b: start + size, action: 'sector:' + family })
    let a = start
    tags.forEach((tag, j) => {
      const width = size * weight(tag) / counts[family]
      const b = a + width
      const tone = j % 4
      rings[1].push({ family, tag, name: tag, tone, a, b, action: 'note:' + tag })
      const ids = abbreviated ? references[tag].slice(0, 1) : references[tag]
      const step = width / ids.length
      ids.forEach((id, k) => {
        rings[2].push({
          family, tag, id, tone, name: byId(id).name, a: a + k * step,
          b: a + (k + 1) * step, action: 'wheelSample:' + id,
        })
      })
      a = b
    })
    start += size
  })
  return rings
}

const ticks = Array.from({ length: 180 }, (_, i) => rule(i * 2, i % 5 ? 488 : 484, 494)).join('')
const hub = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="44.8"/>
  <g transform="translate(50 36)">
    <path d="M-21 0H21M0 -21V21M-12 -12L12 12M12 -12L-12 12"/>
    <path d="M0 -21L4 -4L20 0L4 4L0 21L-4 4L-20 0L-4 -4Z" fill="var(--paper)"/>
    <path d="M0 -21V0L-4 -4ZM20 0H0L4 -4ZM0 21V0L4 4ZM-20 0H0L-4 4Z" fill="currentColor"/>
    <circle r="2.5" fill="var(--paper)"/>
  </g>
</svg>`

export function dial(families, selection, compact) {
  const detail = selection.detail
  const rings = layout(families, compact, detail ? selection.family : -1)
  const radii = detail ? [0, 124, 278, 477] : compact ? [103, 218, 327, 477] : [98, 210, 328, 477]
  const art = [], controls = [], dividers = []
  for (const [level, items] of rings.entries()) {
    const r = radii[level], R = radii[level + 1]
    const active = items.find(d => d.family === selection.family && (!d.tag || !selection.tag || d.tag === selection.tag))
    for (const [i, d] of items.entries()) {
      const key = level + '-' + i
      const mid = (d.a + d.b) / 2
      const [x, y] = point(mid, (r + R) / 2)
      const angle = level && !(detail && level === 1) ? (mid + 360) % 180 - 90 : 0
      const chosen = d.family === selection.family && (!level || d.tag === selection.tag)
      const colors = families[d.family][2]
      const fill = level ? colors[d.tone + 1] : colors[0]
      const style = `--pigment:${fill};--inkwell:${colors[0]};--wash:${[54, 65, 58, 69][i % 4]}%`
      const state = chosen ? ' current' : ''
      if (level === 0) dividers.push(rule(d.a, r, 481))
      if (level === 1) dividers.push(rule(d.a, r, 477))
      art.push(`<path data-hit="${key}" class="wedge ring${level}${state}" d="${arc(d.a,d.b,r,R)}" style="${style}"/>`)
      if (chosen && level === 1) {
        art.push(`<path class="registration" d="${arc(d.a + .25,d.b - .25,479,486)}" fill="${colors[0]}"/>`)
      }
      const kind = ['sector', 'descriptor', 'rimLabel'][level]
      const pressed = level < 2 ? `aria-pressed="${chosen}"` : 'aria-haspopup="dialog"'
      controls.push(`<button type="button" class="dialKey ${kind}${state}" data-key="${key}" title="${esc(d.name)}" data-level="${level}"
        data-family="${d.family}" data-tag="${d.tag || ''}" data-act="${d.action}" tabindex="${d === active ? 0 : -1}" ${pressed}
        style="left:${x/10}%;top:${y/10}%;--turn:${angle.toFixed(2)}deg;--inkwell:${colors[0]}"><span data-engraved>${esc(d.name)}</span></button>`)
    }
  }
  return `<div class="rotor${detail ? ' detailRings' : ''}" data-compact="${compact}">
    <svg class="wheelArt" viewBox="0 0 1000 1000" aria-hidden="true">
      <circle class="engraving" cx="500" cy="500" r="497"/>
      <path class="engraving" d="${ticks}"/>
      ${art.join('')}
      <path class="divisions" d="${dividers.join('')}"/>
    </svg>
    ${controls.join('')}
  </div>`
}

export function wheelButtons(families, selection, compact = isCompact()) {
  return `<div class="roulette" role="group" aria-label="风味轮" aria-describedby="dialHelp">
    ${dial(families, selection, compact)}
    <button type="button" data-act="spin" title="转一转，随机选择风味" class="spin">${hub}<span>转一转</span></button>
    <span id="dialHelp" class="sr">左右键沿圆环移动，上下键切换层级，回车键选取。</span>
  </div>`
}

const compactQuery = '(max-width: 719px)'
export const isCompact = () => globalThis.matchMedia?.(compactQuery).matches || false

// The colored SVG and its text button share a single action and focus target.
export function wheelTarget(target) {
  if (!target.dataset?.hit) return
  return target.closest('.rotor').querySelector(`[data-key="${target.dataset.hit}"]`)
}

function moveAcrossRings(e) {
  const current = e.target.closest('.dialKey')
  if (!current || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
  const { family, tag, level } = current.dataset
  const ring = current.closest('.rotor')
  const keys = [...ring.querySelectorAll(`[data-level="${level}"]`)]
  const pos = keys.indexOf(current)
  let next
  switch (e.key) {
    case 'ArrowRight': next = keys[(pos + 1) % keys.length]; break
    case 'ArrowLeft': next = keys[(pos + keys.length - 1) % keys.length]; break
    case 'Home': next = keys[0]; break
    case 'End': next = keys.at(-1); break
    case 'ArrowUp':
    case 'ArrowDown': {
      const dest = +level + (e.key === 'ArrowDown' ? 1 : -1)
      const path = dest === 0 || !tag ? `[data-family="${family}"]` : `[data-tag="${tag}"]`
      next = ring.querySelector(`[data-level="${dest}"]${path}`)
      break
    }
    default: return
  }
  e.preventDefault()
  if (!next) return
  next.focus()
}

function trace(ring, key) {
  for (const node of ring.querySelectorAll('.traced')) node.classList.remove('traced')
  if (!key) return
  const {family, tag} = key.dataset
  const branch = [key, ring.querySelector(`.sector[data-family="${family}"]`)]
  if (tag) branch.push(ring.querySelector(`.descriptor[data-tag="${tag}"]`))
  for (const part of branch.filter(Boolean)) {
    part.classList.add('traced')
    ring.querySelector(`[data-hit="${part.dataset.key}"]`).classList.add('traced')
  }
}

export function installDial(root, families, selection) {
  root.addEventListener('keydown', moveAcrossRings)
  for (const type of ['pointerover', 'focusin', 'pointerout', 'focusout']) {
    root.addEventListener(type, event => {
      const ring = event.target.closest('.rotor')
      if (!ring || event.pointerType === 'touch') return
      const key = type.endsWith('out') ? null : wheelTarget(event.target) || event.target.closest('.dialKey')
      if (type === 'focusin' && key && key.tabIndex < 0) {
        ring.querySelector(`[data-level="${key.dataset.level}"][tabindex="0"]`).tabIndex = -1
        key.tabIndex = 0
      }
      trace(ring, key)
    })
  }
  const media = matchMedia(compactQuery)
  media.addEventListener('change', () => {
    const rotor = root.querySelector('.rotor')
    if (!rotor) return
    const focused = rotor.contains(document.activeElement) ? document.activeElement.dataset : null
    rotor.outerHTML = dial(families, selection, media.matches)
    if (focused) {
      const same = root.querySelector(`.dialKey[data-act="${focused.act}"]`)
      const parent = root.querySelector(`.descriptor[data-tag="${focused.tag}"]`)
      ;(same || parent)?.focus({ preventScroll: true })
    }
  })
}
