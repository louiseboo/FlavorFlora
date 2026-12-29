import { fieldNotes, fieldMolecules } from './field-notes'
import molecules from './molecules.json'
import { filmButton } from './promenade'
import { esc, btn, icon, link } from './ui'
import { inSource, reading, partLabel, notesLine, warning } from './i18n/edition'
import { picture, volume, studyLabel, seedWarning, folioFromPlate } from './folios'
import { steps, addressFor, curated, organism, pathsFor, warned } from './plant-map'
import { printAttrs, profileFor } from './print'
import { peerPlates, originText } from './kinship'

export const guideKeys = [
  'C79',
  'C93',
  'C95',
  'C70',
  'C90',
  'K221',
  'C69',
  'P67',
  'K233',
  'C73',
  'C35',
  'C103',
  'C80',
  'C77',
  'K195',
  'C88',
  'C85',
  'C91',
  'C99',
  'C109',
  'C82',
  'C87',
  'C72',
  'C104',
  'C78',
  'G148',
  'M35',
]
const titles = { C72: '茶树', C109: '姜' }
export const nameOf = (p) => titles[p.key] || p.name
const ordinal = (n) => String(n).padStart(2, '0')
const arrow = () => icon('MoveRight', 23)
const choices = (key) => `<label class="plantPicker"><span>换一种</span>${icon('ChevronDown', 16)}
  <select id="plantPicker" aria-label="换一种食材">${[...new Set([...(curated(key) ? [] : [key]), ...guideKeys])].map((k) => `<option value="${k}"${key === k ? ' selected' : ''}>${esc(nameOf(volume.get(k)))}</option>`).join('')}</select></label>`
export const stepAt = (key, stage) => {
  const i = steps(key).findIndex((item) => item.stage === stage)
  return Math.max(0, i)
}
export const trail = { key: 'C79', at: 0 }
export function setPlant(key, stage) {
  const valid = volume.has(key) && pathsFor(key).length
  trail.key = valid ? key : 'C79'
  trail.at = stepAt(trail.key, stage)
  return valid
}
export function plantAddress() {
  return addressFor(trail.key, steps(trail.key)[trail.at].stage)
}
export function pageHeading() {
  const p = volume.get(trail.key)
  return nameOf(p) + ' · ' + steps(p.key)[trail.at].title
}
// The cover, its beginning and the full story always refer to the same subject.
export function inlineRail(issue) {
  const key = folioFromPlate(issue)
  const [start] = steps(key)
  if (!start) return ''
  const name = nameOf(volume.get(key))
  return `<a class="seedIntro" href="${addressFor(key, start.stage)}" data-act="plant:${key}:${start.stage}">${esc(name)}的一生</a>`
}
export function photoMode() {
  const original = document.documentElement.dataset.photos === 'original'
  return `<button type="button" class="photoMode" data-act="light" aria-pressed="${original}" aria-label="原色预览，关闭时使用柔光" title="在图鉴照片和原色之间切换"><svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45"><circle cx="10" cy="10" r="8"/><path d="M10 2a8 8 0 0 1 0 16Z" fill="currentColor"/></svg><span>${original ? '原色' : '柔光'}</span></button>`
}
export function plantShell() {
  return `<div class="wrap plantReader">
  <div class="readerLine">
    <a href="#home" data-act="backFromPlant" class="returnToIndex">${icon('ArrowLeft', 17)} <span>食材图鉴</span><span>图鉴</span></a>
    <div>${choices(trail.key)}${photoMode()}${btn('copyPlant', icon('Link2', 16) + '<span>复制链接</span>', 'sharePlant', '复制链接')}</div>
  </div>
  <div id="journey"><p role="status" class="plantLoading">正在翻开${esc(nameOf(volume.get(trail.key)))}的图版…</p></div>
 </div>`
}
const reference = (stage) => ['plate', 'other', 'diagram'].includes(stage)
function heading(key, growing, referenceOnly) {
  if (growing) return organism(key) === 1 ? '生长观察' : organism(key) === 2 ? '形态观察' : '原料来源'
  if (referenceOnly || studyLabel(volume.get(key).sci)) return '图版对照'
  return '取用与加工'
}
function branch(key, frames, current, growing) {
  const label = heading(
    key,
    growing,
    frames.every((it) => it.growing || reference(it.stage)),
  )
  const buttons = frames
    .map(({ stage, id, title, growing: part }, pos) => {
      if (part !== growing) return ''
      return `<a class="bud" data-act="plantStep:${pos}" href="${addressFor(key, stage)}" ${pos === current ? 'aria-current="step"' : ''}>
   <span class="budPrint"><img src="${picture(id)}" alt="" ${printAttrs(id)}></span>
   <span>${esc(title)}</span></a>`
    })
    .filter(Boolean)
  if (!buttons.length) return ''
  return `<div class="branch" style="--count:${buttons.length}" role="group" aria-label="${label}">
   <h2>${label}</h2><div>${buttons.join('')}</div></div>`
}
function moleculeCue(key, stage) {
  const cid = fieldMolecules[key]?.[stage]
  if (!cid) return ''
  const name = molecules.find(item => item.cid === cid).name
  return btn('mol:' + cid, '<span>相关分子</span><b>' + esc(name) + '</b>' + icon('ArrowRight',16), 'moleculeCue')
}
const source = (id, credits, key) => {
  const readings = fieldNotes[key]
  const [name, by, license, terms, src] = credits[id]
  return `<details class="plantSource"><summary>${readings ? '图像与参考资料' : '图像来源与许可'}</summary>
 <p>${link(src, name)} · ${esc(by || '未列个人署名')} · ${link(terms, license)}</p>
 <p>${profileFor(id) ? '预览按版面裁切、调整明暗，点开可看原色全图。' : '图版等比展示，保留原色和图内标记。'}图像经缩放、转为 WebP。</p>
 ${readings ? `<p class="readingLinks"><b>延伸阅读</b>${readings.map(([label, src]) => link(src, label)).join('')}</p>` : ''}</details>`
}
function gardenLink(p) {
  const [first] = steps(p.key)
  return `<a class="pickPlant" href="${addressFor(p.key)}" data-act="plant:${p.key}">
 <img loading="lazy" alt="" src="${picture(first.id)}" ${printAttrs(first.id)}>
 <span>${esc(nameOf(p))}<i lang="la">${esc(p.sci)}</i></span>${arrow()}</a>`
}
// The first plate in a reviewed family gives a route back from e.g. tofu to a
// soybean. Do not infer a botanical parent by splitting a product's trade name.
function originLink(p, origin) {
  if (!origin || origin.key === p.key) return ''
  const source = volume.get(origin.key),
    [first] = steps(source.key)
  const label = first.stage === 'seed' ? '从籽看起' : '看原株'
  return `<a class="traceParent" href="${addressFor(source.key)}" data-act="plant:${source.key}">${icon('ArrowLeft', 16)} ${esc(nameOf(source))} · ${label}</a>`
}
const leading = {
  C87: ['R135', 'R171', 'S77', 'S79'],
  C72: ['S169', 'S168', 'S171', 'S170'],
  K215: ['R75', 'R76', 'R77', 'R82'],
  K221: ['R84', 'R108', 'R150', 'T76'],
  K90: ['S112', 'S178', 'T55', 'S115'],
  K91: ['S177', 'S180', 'S113', 'B351'],
  K101: ['R179', 'B1194', 'S174', 'R56'],
  T135: ['R172', 'T141', 'M58'],
  C104: ['S106', 'S166', 'S107'],
}
function relatedForms(p, origin) {
  if (!origin) return ''
  const related = peerPlates(p)
  const preferred = leading[origin.key] || []
  const rank = (q) =>
    q.key === origin.key ? -1 : preferred.includes(q.key) ? preferred.indexOf(q.key) : preferred.length
  related.sort((a, b) => rank(a) - rank(b))
  const cards = related
    .slice(0, 4)
    .map((q) => {
      const frames = steps(q.key)
      const photo =
        frames.find((frame) => frame.id === q.cover) ||
        frames.find((frame) => !frame.growing && !reference(frame.stage)) ||
        frames[0]
      return `<a class="sibling" href="${addressFor(q.key, photo.stage)}" data-act="plant:${q.key}:${photo.stage}">
    <img loading="lazy" src="${picture(photo.id)}" alt="" ${printAttrs(photo.id)}>
    <span>${esc(nameOf(q))}${icon('ArrowRight', 15)}</span>
  </a>`
    })
    .join('')
  const more = related
    .slice(4)
    .map(
      (q) =>
        `<a href="${addressFor(q.key)}" data-act="plant:${q.key}">${esc(q.name)}${icon('ArrowRight', 15)}</a>`,
    )
    .join('')
  return `<section class="plantRelated"><h2>${esc(origin.title)}</h2><p>${esc(origin.note)}</p>
 <div class="siblingRow">${cards}</div>
 ${more ? `<details><summary>再看 ${related.length - 4} 种</summary><div>${more}</div></details>` : ''}
 <small>按图版所列学名关联，品种、取用部位和适用范围请分别核对。</small></section>`
}
export function plantView(book, credits, riskNote) {
  const { key, at } = trail,
    p = volume.get(key),
    d = book[key]
  const frames = steps(key),
    { stage, id, title, note, growing } = frames[at]
  const photo = d.photos.find((row) => row[0] === id)
  const next = frames[at + 1],
    prev = frames[at - 1]
  const origin = originText(p)
  const study = studyLabel(p.sci)
  const caution = seedWarning(p.sci) || riskNote || study
  const chapter = heading(key, growing, reference(stage))
  const text = note || photo[2]
  const footer =
    !note && !reference(stage) && !study && !warned(key)
      ? growing
        ? d.shape
        : stage === 'use' || stage === 'prep'
          ? d.history
          : d.aroma
      : ''
  const nav =
    frames.length > 1
      ? `<div class="growingPager">
  <button data-act="plantStep:${at - 1}" aria-label="上一幅" ${prev ? '' : 'disabled'}>${icon('ArrowLeft', 21)}</button>
  <span>${ordinal(at + 1)} <span>/</span> ${ordinal(frames.length)}</span>
  <button data-act="plantStep:${at + 1}" aria-label="下一幅" ${next ? '' : 'disabled'}>${icon('ArrowRight', 21)}</button>
 </div>`
      : ''
  return `<article class="growingSheet" data-key="${key}" data-stage="${stage}">
   <div class="growingLead">
    <figure>
     <div class="printWindow">
     <button class="growingPrint ${profileFor(id) ? '' : 'referencePrint'}" data-act="openGrowth:${key}:${id}" aria-label="原图，放大查看${esc(title)}">
      <img alt="${esc(photo[2])}" src="${picture(id)}" ${printAttrs(id)} fetchpriority="high">
      <span>${icon('ZoomIn', 18)} 原图</span>
     </button>
     <button class="glassSwitch" data-act="loupe" aria-pressed="false">${icon('Search',17)} <span>放大镜</span></button>
     <span class="glassHelp" id="glassHelp"><span>拖动或用方向键移动，按 Esc 收起</span><span>拖动放大镜查看细节</span></span>
     </div>
     <figcaption><span${inSource(photo[2]) ? ' lang="zh-CN" translate="no"' : ''}>${esc(photo[2])}</span>${source(id, credits, key)}</figcaption>
    </figure>
    <div class="growingNotes">
     <div class="leafTitle">
      <h1 tabindex="-1">${esc(nameOf(p))}</h1>
      <p>${p.sci ? `<i lang="la">${esc(p.sci)}</i>` : ''}${esc(p.family)}</p>
      ${originLink(p, origin)}
     </div>
     <div class="plantNarrative" aria-live="polite">
      <small>${chapter}</small>
      <h2>${esc(title)}</h2>
      ${!note && inSource(text)
        ? `<p class="editionZh" translate="no">${esc(text)}</p><p class="editionLocal editionDigest">${notesLine(p)}</p>`
        : `<p>${esc(text)}</p>`}
      ${footer && footer !== text
        ? inSource(footer) ? reading(footer) : `<p class="secondaryNote">${esc(footer)}</p>`
        : ''}
      ${moleculeCue(key, stage)}
     </div>
     ${caution ? `<p class="growthCaution">${warning(caution)}</p>` : ''}
     <div class="chapterFeet"><div class="readerTransport">${nav}${frames.length > 1 ? filmButton(at, frames.length - 1) : ''}</div>${btn('folio:' + p.key, '完整详卡 ' + arrow(), 'fullProfile')}</div>
    </div>
   </div>
   <nav class="branches" aria-label="${esc(p.name)}的图版顺序">${branch(key, frames, at, true)}${branch(key, frames, at, false)}</nav>
   <div class="partsRead">
    <div><h2>${study ? '观察部位' : '取用部位'}</h2>${partLabel(p, d.part, 'p')}
    ${btn('album:' + key, '全部 ' + p.count + ' 幅图版 ' + arrow(), 'openAlbum')}</div>
    <div><h2>${study ? '形态记录' : '香气与味道'}</h2>${curated(key) ? `<p>${esc(study ? d.shape : [d.aroma, d.taste].filter(Boolean).join(' '))}</p>` : reading(study ? d.shape : [d.aroma, d.taste].filter(Boolean).join(' '), notesLine(p))}</div>
    <div><h2>前世今生</h2>${reading(d.history)}</div>
   </div>
   ${relatedForms(p, origin)}
   <p class="plantDisclaimer">图版取自不同样本，展示各自有记录的形态。照片中的部位可能只供观察，请勿据图采食。</p>
   <section class="nextPlant"><h2>接着看</h2>
    <div>${['C79', 'P67', 'C109', 'K195']
      .filter((k) => k !== key)
      .slice(0, 3)
      .map((k) => gardenLink(volume.get(k)))
      .join('')}</div>
   </section>
 </article>`
}
