import cases from './folios/species-cases.json'
import registry from './folios/us-reference.json'
import { norm } from './data'
import { btn, esc, icon } from './ui'

// The keys are source sample IDs. A common name or even a shared scientific
// name cannot, on its own, tell us to merge samples or inherit a food use.
const byId = new Map()
for (const entry of cases) {
  for (const [id] of entry[3]) {
    if (byId.has(id) || !Object.hasOwn(registry.numbers, id))
      throw new Error('请核对辨名样本 ' + id)
    byId.set(id, entry)
  }
}
export const exampleSample = id => byId.has(id)

export function sampleNote(tab, id) {
  const row = tab === 'food' && byId.get(id)
  if (!row) return ''
  const [, status, text] = row
  const raw = registry.scientific[id]
  const line = raw ? `原表学名 <i lang="la">${esc(raw)}</i>` : '原表未单列学名'
  return `<aside class="sourceReview">
    <b>${esc(status)}</b> <span>${line}</span><p>${esc(text)}</p>
  </aside>`
}

export function originExample(index, volume) {
  const [, status, note, rows, peer] = cases[index] || cases[0]
  const samples = rows.map(([id, label]) => {
    const raw = registry.scientific[id]
    return btn('evidence:' + id, `<b>${esc(label)}</b>${icon('ArrowRight', 15)}
      <span>${raw ? '<i lang="la">' + esc(raw) + '</i>' : '原表未单列学名'}</span>
      <small>美国 · FDC ${id} · NDB ${registry.numbers[id]}</small>`, 'checkLink')
  })
  if (peer) {
    const p = volume.get(peer)
    samples.push(btn('folio:' + peer, `<b>${esc(p.name)}</b>${icon('ArrowRight', 15)}
      <span><i lang="la">${esc(p.sci)}</i></span><small>${p.medIndex ? '中国食药物质' : '对照图版'}</small>`, 'checkLink'))
  }
  return `<p><strong>${esc(status)}</strong>${esc(note)}</p><div class="checkLinks">${samples.join('')}</div>`
}

export function originGuide(volume, query = '') {
  const q = norm(query).replace(/^(?:fdc|ndb)(?:id)?[:：#]?0*/, '')
  const hit = q ? cases.findIndex(([title, , , rows]) => norm(title).includes(q) ||
    rows.some(([id, label]) => [id, label, registry.numbers[id], registry.scientific[id]].some(s => norm(s).includes(q)))) : -1
  const selected = Math.max(hit, 0)
  const options = cases.map(([title], i) => `<option value="${i}"${i === selected ? ' selected' : ''}>${esc(title)}</option>`)
  return `<details class="originCases"${hit >= 0 ? ' open' : ''}>
    <summary>同名就能合并吗？看 ${cases.length} 组辨名实例</summary>
    <div><label>对照原表与图鉴<select data-check-name>${options.join('')}</select></label>
    <div class="checkExample" aria-live="polite">${originExample(selected, volume)}</div></div>
  </details>`
}
