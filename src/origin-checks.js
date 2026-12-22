import cases from './folios/species-cases.json'
import parallels from './folios/case-links.json'
import registry from './folios/us-reference.json'
import { norm } from './data'
import { btn, esc, icon } from './ui'

// Keep source IDs separate from display names. An example explains why
// specific samples were grouped or split. It never changes their identity.
const byId = new Map()
function samplesFor(entry) {
  return parallels[entry[3][0][0]] || []
}
function register(id, tab, entry, raw) {
  if (byId.has(id) || (tab === 'food' && !Object.hasOwn(registry.numbers, id)))
    throw new Error('请核对辨名样本 ' + id)
  byId.set(id, { tab, entry, raw })
}
for (const entry of cases) {
  for (const [id, , raw] of entry[3]) register(id, 'food', entry, raw)
  for (const [tab, id, , raw] of samplesFor(entry)) {
    if (tab === 'local' || tab === 'composition') register(id, tab, entry, raw)
  }
}
export const exampleTab = id => byId.get(id)?.tab
export const exampleSample = id => byId.has(id)

export function sampleNote(tab, id) {
  const found = byId.get(id)
  if (!found || tab !== found.tab) return ''
  const [, status, text] = found.entry
  const sci = tab === 'food' && registry.scientific[id]
  const line = sci ? `原表学名 <i lang="la">${esc(sci)}</i>` : esc(found.raw || '')
  return `<aside class="sourceReview">
    <b>${esc(status)}</b> <span>${line}</span><p>${esc(text)}</p>
  </aside>`
}

function regionalLink([tab, id, title, raw]) {
  if (tab === 'mainland')
    return `<a class="checkLink" target="_blank" rel="noopener noreferrer" href="https://nlc.chinanutri.cn/fq/foodinfo/${id}.html">
      <b>${esc(title)}</b>${icon('ArrowUpRight', 15)}
      <small>中国大陆 · 成分表 ${id} · 联网查看</small></a>`
  const source = tab === 'local' ? '台湾地区' : id.startsWith('J') ? '日本' : '美国'
  return btn('evidence:' + id, `<b>${esc(title)}</b>${icon('ArrowRight', 15)}
    ${raw ? '<span>' + esc(raw) + '</span>' : ''}
    <small>${source} · ${esc(id)}</small>`, 'checkLink')
}

export function originExample(index, volume) {
  const entry = cases[index] || cases[0]
  const [, status, note, rows, peer] = entry
  const samples = rows.map(([id, label, raw]) => {
    const sci = registry.scientific[id]
    return btn('evidence:' + id, `<b>${esc(label)}</b>${icon('ArrowRight', 15)}
      <span>${sci ? '<i lang="la">' + esc(sci) + '</i>' : esc(raw)}</span>
      <small>美国 · FDC ${id} · NDB ${registry.numbers[id]}</small>`, 'checkLink')
  })
  if (peer) {
    const p = volume.get(peer)
    samples.push(btn('folio:' + peer, `<b>${esc(p.name)}</b>${icon('ArrowRight', 15)}
      <span><i lang="la">${esc(p.sci)}</i></span><small>${p.medIndex ? '中国食药物质' : '对照图版'}</small>`, 'checkLink'))
  }
  const also = samplesFor(entry)
  return `<p><strong>${esc(status)}</strong>${esc(note)}</p><div class="checkLinks">${samples.join('')}</div>` +
    (also.length ? `<p class="otherSources">各地原表对照 <small>同名样本可能来自不同物种、部位或配方</small></p>
      <div class="checkLinks">${also.map(regionalLink).join('')}</div>` : '')
}

function caseIndex(query) {
  const q = norm(query).replace(/^(?:fdc|ndb)(?:id)?[:：#]?0*/, '')
  if (!q) return -1
  // Prefer an exact local identifier to a mention within a longer number.
  const match = cases.findIndex(row =>
    row[3].some(([id]) => id === q || String(registry.numbers[id]) === q) ||
    samplesFor(row).some(([,id]) => norm(id) === q))
  if (match !== -1) return match
  return cases.findIndex(entry => norm(entry[0]).includes(q) ||
    entry[3].some(([id, label, raw]) => [id, label, raw, registry.numbers[id], registry.scientific[id]].some(s => norm(s).includes(q))) ||
    samplesFor(entry).some(([,id,label,raw]) => [id,label,raw].some(s => norm(s).includes(q))))
}

export const hasOriginCase = query => caseIndex(query) >= 0

export function originGuide(volume, query = '') {
  const hit = caseIndex(query)
  const selected = Math.max(hit, 0)
  const options = cases.map(([title], i) => `<option value="${i}"${i === selected ? ' selected' : ''}>${esc(title)}</option>`)
  return `<details class="originCases"${hit >= 0 ? ' open' : ''}>
    <summary>同名就能合并吗？看 ${cases.length} 组辨名实例</summary>
    <div><label>对照原表与图鉴<select data-check-name>${options.join('')}</select></label>
    <div class="checkExample" aria-live="polite">${originExample(selected, volume)}</div></div>
  </details>`
}
