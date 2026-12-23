import monographs from './folios/monographs.json'
import microscopy from './folios/microscopy.json'
import farmGarden from './folios/farm-garden.json'
import nanjing from './folios/nanjing.json'
import outsidePlates from './folios/outside-plates.json'
import { herbarium, specimenModel } from './herbarium'
import specimenNotes from './folios/specimen-notes.json'
import { btn, esc, icon, link } from './ui'
import { drawStudy } from './studies'
import { detailFor, detailImage, selectedDetail } from './closeups'

// These are navigation cues, not a life cycle. A seed, a spore and a shoot
// each need their own explicit record. No role is inferred from a food name.
const stages = [
  ['株', '原株'], ['源', '原料'], ['籽', '籽实'], ['核', '果核'],
  ['孢', '孢子'], ['芽', '芽与繁殖'], ['部', '取材部位'],
  ['鲜', '鲜品'], ['干', '干品'], ['粉', '粉与碎粒'], ['制', '加工'],
]
// Show the plant's different edible parts and make clear which one is
// ground. A shared ingredient can yield more than one distinct powder.
const leads = {
  C79: { 部: 'w2fbbea8c5348f', 粉: 'd807f39ef55242' },
  C88: { 籽: 'of304dae1444ff' },
  M56: { 籽: 'o105eb924ca1e9' },
}
export const preferredPlate = (key, role, id) => !!id && leads[key]?.[role] === id
const number = n => String(n).padStart(2, '0')
const drawn = item => item.sketch || item.id?.startsWith('v')

// A few published plates depict multiple stages. Use a separate frame only
// when a specific region was annotated for this subject. Otherwise combine
// the captions so that one image doesn't fill several squares.
export function arrangeForms(key, deck) {
  const featured = new Map()
  const seen = new Set()
  for (const [role, label] of stages) {
    const options = []
    deck.forEach((item, i) => {
      if (item.relative || !(item.role + (item.also || '')).includes(role)) return
      const panel = item.id && detailFor(item.id, role, key)
      const view = i + '/' + (panel || 'whole')
      // Dedicated photographs take precedence over drawings. Use a second
      // image for a second role when two equally relevant pictures exist.
      const archival = role === '株' && ['馆藏标本', '历史图绘'].includes(item.kind)
      const pinned = preferredPlate(key, role, item.id)
      // Keep ground samples ahead of microscopic fields when both exist.
      const micro = role === '粉' && /显微/.test(item.kind)
      const score = pinned ? -1 : (drawn(item) ? 16 : 0) + (archival || micro ? 8 : 0) + (featured.has(view) ? 4 : 0) +
        (item.role === role ? 0 : 2) + (panel ? 0 : 1)
      options.push({ view, score, i, panel })
    })
    const best = options.sort((a, b) => a.score - b.score)[0]
    if (!best) continue
    const { i, view, panel } = best
    seen.add(i)
    if (!featured.has(view)) featured.set(view, { i, panel, labels: [], roles: [] })
    const found = featured.get(view)
    found.labels.push(role === '芽' && deck[i].sketch ? deck[i].name : label)
    found.roles.push(role)
  }
  const rest = []
  deck.forEach((item, i) => {
    if (!seen.has(i)) rest.push({ i, labels: [item.name], roles: [] })
  })
  const first = [...featured.values()]
  // For short records, use the full width for every available source.
  if (rest.length < 3 || first.length < 2) return { first: [...first, ...rest], rest: [] }
  return { first, rest }
}

// The original plates remain with their publishers. Opening an atlas or
// its index offline issues no third-party requests. PDF page numbers refer to
// the file, which may include an unnumbered cover and front matter.
function indexRows(rows) {
  const groups = new Map()
  for (const [label, entry] of rows) {
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label).push(entry)
  }
  return [...groups].map(([label, entries]) =>
    `<div><dt>${esc(label)}</dt><dd>${entries.join('')}</dd></div>`).join('')
}

function volume(source, title, base, pages, legacy = false) {
  const rows = pages.map(([n, kind, caption]) => [
    kind, link(base + '#page=' + n, caption + ' · p.' + n),
  ])
  return `<div class="bookIndex${legacy ? ' folioPages' : ''}">
    <h4>${esc(source)} <span>${esc(title)}</span></h4>
    <dl>${indexRows(rows)}</dl>
  </div>`
}

function referenceAlbums(key, literature) {
  const record = monographs[key]
  const books = []
  const hk = record && literature.find(([, url]) => url.startsWith('https://www.cmro.gov.hk/files/hkcmms/'))
  if (hk) books.push(['香港中药材标准', record[0], hk[1].split('#')[0], record[1], true])
  for (const [code, title, pages] of microscopy[key] || []) {
    const base = `https://qatcm.nricm.edu.tw/images/uploads/qatcm/${code}.pdf`
    books.push(['台湾地区 · 中药品质分析', title, base, pages])
  }
  return books
}

function referenceGardens(key) {
  const gardens = (farmGarden[key] || []).map(([path, kind, name]) => [
    kind, link('https://wdbcy.hbmu.edu.cn' + path, '武当百草园 · ' + name),
  ])
  for (const [id, type, caption] of nanjing[key] || []) {
    const url = `https://zybb.njucm.edu.cn/yaocai_pic_list.asp?ycid=${id}&leibie=${type}`
    gardens.push([type === 1 ? '原植物' : '药材标本', link(url, '南京中医药大学 · ' + caption)])
  }
  for (const [kind, caption, url] of outsidePlates[key] || []) gardens.push([kind, link(url, caption)])
  for (const {code, label, name, url, catalogOnly} of herbarium(key)) {
    if (catalogOnly) continue
    const note = key === 'B475' ? '（地上部对照）' : ''
    gardens.push([label, link(url, '香港卫生署 · ' + name + note + ' · ' + code)])
  }
  return gardens
}

// Make a linked seed plate or microscopic view findable beside the local
// gallery. Only explicit links leave the atlas, even in the single-file build.
export function linkedPlates(key, literature) {
  const books = referenceAlbums(key, literature)
  const gardens = referenceGardens(key)
  if (!gardens.length && !books.length) return ''
  const special = (outsidePlates[key] || []).map(([kind]) => kind)
  const rows = gardens.slice()
  const kinds = new Set()
  for (const [source, title, base, pages] of books) {
    for (const [page, kind, name] of pages) {
      kinds.add(kind)
      rows.push([kind, link(base + '#page=' + page, `${title} · ${name} · ${source} p.${page}`)])
    }
  }
  const powder = kinds.has('粉末显微') ? ['粉末显微'] : []
  const headings = [...new Set([...special, ...powder, ...kinds, ...gardens.map(([kind]) => kind)])]
  const lead = headings.filter(kind => /种子|种实|坚果|粉末|瘦果/.test(kind))
  const firstKinds = [...new Set([...lead, ...headings])]
  const preview = firstKinds.slice(0, 2).join('、')
  rows.sort(([a], [b]) => firstKinds.indexOf(a) - firstKinds.indexOf(b))
  return `<details class="linkedPlates">
    <summary><span>馆藏与文献</span><b>${esc(preview)} · ${rows.length} 项</b>${icon('ChevronDown', 15)}</summary>
    <p>联网查看馆藏与原图。${books.length ? 'PDF 页码从文件首页算起。' : ''}${esc(specimenNotes[key] || '')}</p>
    <dl>${indexRows(rows)}</dl>
  </details>`
}

export function referencePages(key, literature) {
  const books = referenceAlbums(key, literature).map(args => volume(...args))
  const gardens = referenceGardens(key)
  if (!books.length && !gardens.length) return ''
  const sources = books.length + (gardens.length ? 1 : 0)
  return `<section class="referenceBooks">
    <h3>图版索引 <span>联网查看原图</span></h3>
    ${specimenNotes[key] ? `<p class="readingNote">${esc(specimenNotes[key])}</p>` : ''}
    ${specimenModel(key)}
    <div class="referenceColumns" data-count="${sources}">
      ${gardens.length ? `<div class="bookIndex gardenIndex">
        <h4>对照标本</h4><dl>${indexRows(gardens)}</dl>
      </div>` : ''}
      ${books.join('')}
    </div>
    <p>${books.length ? '页码按 PDF 文件顺序。' : ''}外部图版仅供形态比对，不能据此判断可食用部位或许可范围。</p>
  </section>`
}

export function formSheet({ p, deck, part }, literature, current, chosen, expanded = false, related = '') {
  const { first, rest } = arrangeForms(p.key, deck)
  // Comparisons use two distinct works, in their original framing. When
  // choosing a pair, don't offer two details of the same source as a pair.
  if (chosen) {
    const unique = new Map()
    for (const { i, roles, labels } of first) {
      if (!unique.has(i)) unique.set(i, { i, labels: [], roles: [] })
      const view = unique.get(i)
      view.labels.push(...labels)
      view.roles.push(...roles)
    }
    first.splice(0,first.length,...unique.values())
  }
  const total = deck.length
  function plate({ i, panel, labels, roles }, j) {
    const item = deck[i]
    const small = item.sketch
      ? drawStudy(item, 'form-' + i, true)
      : detailImage(item.id, item.image, item.caption, panel, j > 5)
    const caption = panel ? selectedDetail(item.id, panel).note : item.caption
    const name = labels.join(' · ')
    const medium = item.kind + (panel ? '局部' : '')
    const selected = chosen?.includes(i)
    const accessible = esc(`${number(i + 1)}${selected ? ' 已选' : ''} ${name}，${medium}，${caption}`)
    const highlight = i === current && !panel && !chosen ? ' aria-current="true"' : ''
    const compare = chosen
      ? ` aria-pressed="${selected}"`
      : ''
    return `<button type="button" class="sheetPrint" data-act="chooseForm:${i}" data-roles="${roles.join('')}"${panel ? ` data-panel="${panel}"` : ''} aria-label="${accessible}"${compare}${highlight}>
      <span class="sheetPhoto">${small}
        <span class="sheetIndex">${number(i + 1)}</span>
        ${selected ? `<b>${icon('Check',14)} 已选</b>` : ''}
      </span>
      <span class="sheetLegend"><strong>${esc(name)}</strong><span>${esc(medium)}</span></span>
      <span class="sheetCaption">${esc(caption)}</span>
    </button>`
  }
  const illustrations = deck.filter(drawn).length
  const items = (illustrations < total ? (total - illustrations) + ' 幅资料图' : '') +
    (illustrations ? (illustrations < total ? ' · ' : '') + illustrations + ' 幅示意图' : '')
  return `<section class="formSheet" data-book="${p.key}">
    <header>
      <div class="sheetRubric">形态图册 <span>${items}</span></div>
      <h2 id="zoomTitle">${esc(p.name)}${p.sci ? ` <i lang="la">${esc(p.sci)}</i>` : ''}</h2>
      <p>${esc(part)}</p>
    </header>
    ${related}
    <div class="sheetTools">
      <div role="status">${chosen ? chosen.length ? '已选 ' + number(chosen[0]+1) + '，再选一幅' : '依次选两幅图' : '点图放大'}</div>
      ${btn('pairForms',chosen ? '取消对照' : '选两幅对照','sheetCompare')}
      ${btn('copyForms',icon('Link2',16)+'复制链接','copyForms','复制链接 · '+p.name+'形态图册')}
    </div>
    <div class="sheetGrid">${first.map(plate).join('')}</div>
    ${rest.length ? `<details class="sheetMore"${expanded ? ' open' : ''}>
      <summary>其余图版 <span>${rest.length} 幅</span></summary>
      <div class="sheetGrid">${rest.map((row,i)=>plate(row,i+first.length+6)).join('')}</div>
    </details>` : ''}
    ${referencePages(p.key, literature)}
    <footer>图版各有比例。${illustrations ? '示意图用于说明形态，颜色和大小只作参考。' : ''}点开单幅可查来源。</footer>
  </section>`
}
