import sheets from './folios/microscopy.json'
import {esc} from './ui'
import {hasDetail} from './closeups'
import './research-plates.css'

// One publication can contain several materials. For example black and
// white pepper are distinct rows in a single file. Preserve every page.
const types = {'外观': 'd', '切面显微': 'm', '粉末显微': 'p', '外观与切面': 'b'}
const groups = ['外观', '切面', '粉末']
export const publicationId = (code, kind, page) =>
  'q' + code.replace('-1', 'a').replace('-2', 'b') + types[kind] + page

const catalogue = new Map()
for (const [subject, sources] of Object.entries(sheets)) {
  const pages = []
  for (const [code, heading, entries] of sources) {
    for (const [page, kind, rawPart] of entries) {
      const id = publicationId(code, kind, page)
      const section = kind === '粉末显微' ? 2 : kind === '切面显微' ? 1 : 0
      const part = rawPart === '外观与切面' ? heading : rawPart
      pages.push({id, section, part, kind, code, heading})
    }
  }
  catalogue.set(subject, pages)
}

export function researchPlates(key, photos, selected) {
  const entries = catalogue.get(key)
  if (!entries) return ''
  const page = entries.find(row => row.id === photos[selected][0])
  const button = (row, label) => {
    const {id, part, heading, code, kind} = row
    const i = photos.findIndex(p => p[0] === id)
    if (i < 0) return ''
    const full = esc([...new Set([label, heading, part, kind, code])].join(' · '))
    const focus = hasDetail(id) ? ' data-panel="field"' : ''
    return `<button type="button" data-act="referencePlate:${key}:${i}"${focus} aria-pressed="${selected === i}" aria-label="${full}">${esc(label)}</button>`
  }
  const buckets = groups.map((_, i) => entries.filter(row => row.section === i)).filter(rows => rows.length)
  const kindName = row => types[row.kind] === 'b' ? row.kind : groups[row.section]
  const many = buckets.some(rows => rows.length > 1)
  const steps = buckets.map(rows => {
    const row = rows.find(r => r.part === page?.part) || rows[0]
    const label = row.id === 'q137p3' ? '浸膏与粉末' : kindName(row)
    return button(row, label)
  }).join('')
  // If every sample has the same views, keep its identity when switching
  // magnification, and keep the view when switching samples.
  const across = many && buckets.length > 1 && buckets.every(rows =>
    rows.length === buckets[0].length && rows.every((r, j) => r.part === buckets[0][j].part))
  const line = (heading, controls) => `<div class="researchStep" role="group" aria-label="${heading}"><span>${heading}</span><div>${controls}</div></div>`
  let lines = steps
  if (page && across) {
    const variants = buckets.find(rows => rows.includes(page))
    lines = line('样本', variants.map(r => button(r, r.part)).join('')) + line('视图', steps)
  } else if (page && many) {
    lines = buckets.map(rows =>
      line(groups[rows[0].section], rows.map(r => button(r, r.part)).join(''))
    ).join('')
  }
  return `<div class="researchStrip" role="group" aria-label="研究图版">
    <span>${page ? '图录 ' + esc(page.code) : '研究图版'}</span>${lines}
    ${page ? '<small>药材样本供形态对照。食用范围请查对应目录。</small>' : ''}
  </div>`
}
