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

const sections = new Map()
cases.forEach(([title,,,,, group], index) => {
  if (!sections.has(group)) sections.set(group, [])
  sections.get(group).push([index, title])
})

function noteFold(entry, volume, current = '', key = '') {
  const [title, , , rows] = entry
  return `<details class="reviewFold" data-review="${rows[0][0]}">
    <summary>${esc(title)}${icon('ChevronDown', 16)}</summary>
    ${comparison(entry, volume, current, key)}
  </details>`
}

// With a source open the selected review sits beside its label. A direct
// visit to the food itself should also offer the same comparisons.
export function sampleReviews(volume, key, rows, tab, id) {
  const active = byId.get(id)
  const entries = new Set()
  for (const [source, uid] of rows) {
    const hit = byId.get(uid)
    if (hit && hit.tab === source) entries.add(hit.entry)
  }
  for (const entry of cases) if (entry[4] === key) entries.add(entry)
  if (active && active.tab === tab) entries.delete(active.entry)
  if (!entries.size) return ''
  return `<div class="sampleReviews"><h4>辨名对照</h4>${[...entries].map(entry =>
    noteFold(entry, volume, '', key)).join('')}</div>`
}

export function sampleNote(tab, id, volume, key) {
  const found = byId.get(id)
  if (!found || tab !== found.tab) return ''
  const [, status, text] = found.entry
  const sci = tab === 'food' && registry.scientific[id]
  const line = sci ? `原表学名 <i lang="la">${esc(sci)}</i>` : esc(found.raw || '')
  return `<aside class="sourceReview">
    <b>${esc(status)}</b> <span>${line}</span><p>${esc(text)}</p>
    ${volume ? noteFold(found.entry, volume, id, key) : ''}
  </aside>`
}

function sampleLink(id, title, description, source, current) {
  const here = current === id
  const label = `<b>${esc(title)}</b>${here ? icon('Check', 15) : icon('ArrowRight', 15)}
      ${description}<small>${source}${here ? ' · 本条' : ''}</small>`
  return here ? `<div class="checkLink" aria-current="true">${label}</div>`
    : btn('evidence:' + id, label, 'checkLink')
}

function regionalLink([tab, id, title, raw], current) {
  if (tab === 'mainland')
    return `<a class="checkLink" target="_blank" rel="noopener noreferrer" href="https://nlc.chinanutri.cn/fq/foodinfo/${id}.html">
      <b>${esc(title)}</b>${icon('ArrowUpRight', 15)}
      <small>中国大陆 · 成分表 ${id} · 联网查看</small></a>`
  const source = tab === 'local' ? '台湾地区' : id.startsWith('J') ? '日本' : '美国'
  const code = id.startsWith('F') ? 'FDC ' + esc(id.slice(1)) : esc(id)
  return sampleLink(id, title, raw ? `<span>${esc(raw)}</span>` : '', source + ' · ' + code, current)
}

export function originExample(index, volume) {
  return comparison(cases[index] || cases[0], volume)
}

function comparison(entry, volume, current, key) {
  const [, status, note, rows, peer] = entry
  const samples = rows.map(([id, label, raw]) => {
    const sci = registry.scientific[id]
    const name = `<span lang="en">${esc(raw)}</span>` +
      (sci ? `<i lang="la">${esc(sci)}</i>` : '')
    return sampleLink(id, label, name, `美国 · FDC ${id} · NDB ${registry.numbers[id]}`, current)
  })
  if (peer && peer !== key) {
    const p = volume.get(peer)
    samples.push(btn('folio:' + peer, `<b>${esc(p.name)}</b>${icon('ArrowRight', 15)}
      ${p.sci ? '<i lang="la">' + esc(p.sci) + '</i>' : ''}
      <small>${p.medIndex != null ? '中国食药物质' : '对照图版'}</small>`, 'checkLink'))
  }
  const also = samplesFor(entry)
  const intro = current ? '' : `<p><strong>${esc(status)}</strong>${esc(note)}</p>`
  return intro + `<div class="checkLinks">${samples.join('')}</div>` +
    (also.length ? `<p class="otherSources">各地原表对照 <small>同名样本可能来自不同物种、部位或配方</small></p>
      <div class="checkLinks">${also.map(row => regionalLink(row, current)).join('')}</div>` : '')
}

// A short ingredient name can also occur in a longer recipe. Wafer is
// its own comparison, while the full vanilla-wafer pie crust stays a crust.
const exactCases = new Map()
const headings = cases.map(entry => norm(entry[0]))
cases.forEach((entry, index) => {
  for (const [, , label, raw] of [...entry[3].map(row => ['food', ...row]), ...samplesFor(entry)]) {
    for (const field of [label, raw]) {
      const key = norm(field)
      if (key && !exactCases.has(key)) exactCases.set(key, index)
    }
  }
})

function caseIndex(query) {
  const q = norm(query).replace(/^(?:fdc|ndb)(?:id)?[:：#]?0*/, '')
  if (!q) return -1
  // Prefer an exact local identifier to a mention within a longer number.
  const match = cases.findIndex(row =>
    row[3].some(([id]) => id === q || String(registry.numbers[id]) === q) ||
    samplesFor(row).some(([,id]) => norm(id) === q || (id[0] === 'F' && id.slice(1) === q)))
  if (match !== -1) return match
  if (exactCases.has(q)) return exactCases.get(q)
  const heading = headings.findIndex(name => name.startsWith(q))
  if (heading !== -1) return heading
  const mentioned = headings.findIndex(name => name.includes(q))
  if (mentioned !== -1) return mentioned
  return cases.findIndex(entry =>
    entry[3].some(([id, label, raw]) => [id, label, raw, registry.numbers[id], registry.scientific[id]].some(s => norm(s).includes(q))) ||
    samplesFor(entry).some(([,id,label,raw]) => [id,label,raw].some(s => norm(s).includes(q))))
}

export const hasOriginCase = query => caseIndex(query) >= 0

export function originGuide(volume, query = '') {
  const hit = caseIndex(query)
  const selected = Math.max(hit, 0)
  const options = [...sections].map(([group, list]) =>
    `<optgroup label="${esc(group)}">${list.map(([i, title]) =>
      `<option value="${i}"${i === selected ? ' selected' : ''}>${esc(title)}</option>`
    ).join('')}</optgroup>`)
  return `<details class="originCases"${hit >= 0 ? ' open' : ''}>
    <summary>同名就能合并吗？看 ${cases.length} 组辨名实例</summary>
    <div><label>对照原表与图鉴<select data-check-name>${options.join('')}</select></label>
    <div class="checkExample" aria-live="polite">${originExample(selected, volume)}</div></div>
  </details>`
}
