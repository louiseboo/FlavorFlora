import { esc, link } from './ui'

// Diagrams are local RDKit paths. The displayed name and concentration data
// (if available) always belong to the cited source record, never the diagram.
const pubchem = 'https://pubchem.ncbi.nlm.nih.gov/compound/'
const plate = (data, cid) => {
  const paths = data.diagrams[cid]?.[3]
  if (!paths) return ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 246" fill="none" stroke-width="2.6" fill-rule="evenodd">${paths}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
function structure(store, record, refs) {
  const [label, cid, names = ''] = record
  const codes = names.split(' ').filter(Boolean)
  const sources = codes.map(k => refs?.[k]).filter(Boolean)
  const missing = codes.filter(k => !refs?.[k])
  const note = missing.length ? `<p>原表仅可核对索引号 ${esc(missing.join('、'))}。</p>` : ''
  const references = !codes.length ? '' :
    `<details class="assaySource"><summary>这条部位记录的来源 · ${codes.length}</summary>${sources.map(s => `<p lang="en">${esc(s)}</p>`).join('')}${note}</details>`
  const entry = store.diagrams[cid]
  if (!entry) return `<p>${esc(label)} · 暂无结构图</p>${references}`
  const [title, formula, mass] = entry
  return `<figure class="bondPlate">
    <img alt="${esc(title)} 的二维结构式，分子式 ${esc(formula)}" loading="lazy" src="${plate(store, cid)}">
    <figcaption><strong>${esc(names ? label.split(' · ')[0] : label)}</strong>
      <i lang="en">${esc(title)}</i>
      <div class="chemicalFacts"><span aria-label="分子式 ${esc(formula)}">${esc(formula).replace(/\d+/g, '<sub>$&</sub>')}</span><span>${esc(mass)} g/mol</span></div>
      ${link(pubchem + cid, 'PubChem · CID ' + cid)}
    </figcaption>
  </figure>${references}`
}

function selectBody(group) {
  return group.map(([text], i) => `<option value="${i}">${esc(text)}</option>`).join('')
}
function controls(kind, store, groups, refs) {
  const parts = groups.length > 1
  const first = groups[0][1]
  const choosePart = parts ? `<label>样本部位<select data-section="tissue">${selectBody(groups)}</select></label>` : ''
  const chooseCompound = parts || first.length > 1 ? `<label>${kind === 'substances' ? '编号对照' : '选择成分'}<select data-section="entry">${selectBody(first)}</select></label>` : ''
  const html = parts || chooseCompound
    ? `<div class="assayControl" data-choices="${esc(JSON.stringify(groups))}">${choosePart}${chooseCompound}</div>` : ''
  return `<div class="assayPanel" data-diagrams="${kind}">${html}<div class="assayBody" aria-live="polite">${structure(store, first[0], refs)}</div></div>`
}

export function switchDiagram(select, cache) {
  const panel = select.closest('.assayPanel')
  if (!panel) return
  const choices = JSON.parse(panel.querySelector('.assayControl').dataset.choices)
  const active = Number(panel.querySelector('[data-section=tissue]')?.value || 0)
  const group = choices[active][1]
  const substances = panel.querySelector('[data-section=entry]')
  if (select.dataset.section === 'tissue') substances.innerHTML = selectBody(group)
  panel.querySelector('.assayBody').innerHTML = structure(cache[panel.dataset.diagrams], group[Number(substances.value)], cache.phytochem?.refs)
}

export function recordStructureThumb(store, code) {
  const list = store?.substances[code]
  if (list?.length !== 1) return ''
  return `<img class="recordPhoto formulaThumb" src="${plate(store, list[0][1])}" alt="" loading="lazy">`
}

export function appendixDetail(store, code) {
  const entries = store?.substances[code]
  const url = store?.links?.[code]
  const source = url ? link(url, 'FEMA · 查香料原始记录') : ''
  if (!entries?.length) return source
  const byName = entries[0][0] === '名称对照'
  const note = byName ? '按化学名选取一个结构示例。'
    : code.startsWith('E') ? '按编号及英文名对照 FAO 的 INS 注释。E 编号与 INS 属于不同体系。'
    : code.startsWith('S') ? '按国标所列 FEMA 编号查 PubChem 的关联记录。' : '按国标所列 INS 号查 PubChem 的关联记录。'
  const options = entries.map(([label, id]) => [label + (entries.length > 1 ? ' · CID ' + id : ''), id])
  return `<section class="assay appendixProfile"><h3>化学结构对照</h3>
    ${controls('substances', store, [['', options]])}
    <p>${note}${entries.length > 1 ? '可切换查看各条记录。' : ''}异构体、盐型和混合物需另核实，结构图不表示成品组成或使用许可。</p>${source}</section>`
}

export function substanceTerms(store, id) {
  return (store?.substances[id] || []).map(([, cid]) => {
    const [title, formula] = store.diagrams[cid]
    return [title, formula, 'CID ' + cid].join(' ')
  }).join(' ')
}

export function plantTerms(phyto, sc) {
  if (!phyto?.parts[sc]) return ''
  const keys = new Set(phyto.parts[sc].flatMap(([, group]) => group.map(([name]) => name)))
  return Array.from(keys, name => name + ' ' + phyto.compounds[name]).join(' ')
}

export function folioStructures(store, key) {
  const names = store?.entries[key]
  if (!names?.length) return ''
  const items = names.map(name => [name, store.names[name]])
  return `<details class="further assay mentions">
    <summary>文中的分子 · ${items.length} 张结构图</summary>
    ${controls('constituents', store, [['', items]])}
    <p>以 PubChem 中的一种结构为例。分子的空间构型不同，气味也可能不同。结构图由 RDKit 绘制。</p>
  </details>`
}

export function plantAssays(phyto, store, sc) {
  const raw = phyto?.parts[sc]
  if (!raw?.length || !store) return ''
  const groups = raw.map(([organ, items]) => [organ + ' · ' + items.length + ' 项',
    items.map(([name, ref]) => [phyto.compounds[name] + ' · ' + name.toLowerCase(), store.names[phyto.compounds[name]] || 0, ref])])
  return `<details class="further assay phyto">
    <summary>按部位看成分 · ${groups.length} 组</summary>
    <p>${groups.length > 1 ? '切换部位，看看各处检出过哪些成分。' : '记录部位为' + esc(raw[0][0]) + '。'}资料来自美国农业部 Dr. Duke 数据库，依原学名 <em lang="la">${esc(sc)}</em> 查找。</p>
    ${controls('constituents', store, groups, phyto.refs)}
    <p>列出的是部分检出记录，不代表含量高低或可食用范围。气味还取决于浓度、嗅觉阈值和加工过程。结构图仅展示一种分子表示。</p>
    ${link(phyto.source,'USDA · 植物成分档案')}
  </details>`
}
