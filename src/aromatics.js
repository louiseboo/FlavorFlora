import { btn, esc, icon, link } from './ui'
import { rollImage } from './fieldguide'
import { specimenDrawing } from './specimen-drawing'
import { appendixDetail, recordStructureThumb, substanceTerms } from './chemistry'

const captions = {
  wood: '木材碎片示意，未指定树种',
  distillate: '液体样品瓶示意，不表示实物色泽',
  enzyme: '酶与底物的形状示意，不表示实际结构',
}
function sketch(record, small = false) {
  const { art, title } = record
  const outlines = art === 'enzyme'
    ? `<g stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
       <path fill="#c2cdb1" stroke="#314838" d="M89 110Q121 68 170 94L154 145 209 176 247 136
       C314 125 345 221 271 252Q212 275 182 246Q110 276 73 224T89 110Z"/>
       <path d="M92 150Q62 207 138 229M259 233Q309 206 270 166M124 127L133 114" stroke="#73866a" fill="none"/>
       <path fill="#c48851" stroke="#614322" d="M204 34L264 70 210 126 170 103Z"/>
       <path d="M167 114L160 135M216 138L209 163M248 100L245 121" stroke="#614322" stroke-dasharray="2 6"/>
       </g>`
    : specimenDrawing({
      role: art === 'wood' ? '干' : '制', shape: art === 'wood' ? '碎' : '瓶',
      skin: art === 'wood' ? '棕' : '水', inside: '麦', caption: title,
    }, 'aroma' + record.index, small)
  const alt = small ? '' : captions[art]
  const paper = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${outlines}</svg>`
  return `<img class="${small ? 'recordPhoto aromaThumb' : 'extractPhoto'}" alt="${alt}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(paper)}">`
}

export function aromaticThumb(db, code) {
  const entry = db?.entries[code]
  if (!entry) return ''
  if (entry.art) return sketch(entry, true)
  if (!entry.id) return recordStructureThumb(db, code)
  return rollImage(db, entry.id, '', 'recordPhoto aromaThumb')
}

export function aromaticTerms(db, code) {
  const row = db?.entries[code]
  return row ? [row.term, row.name, row.alias, row.subject, substanceTerms(db, code)].join('¦') : ''
}

function picture(db, entry) {
  if (entry.art) return `<figure class="extractVisual">${sketch(entry)}<figcaption>${captions[entry.art]}</figcaption></figure>`
  if (!entry.id) return ''
  const {id, caption, subject, name, alias} = entry
  const [title, by, license, terms, source] = db.credits[id] || db.media[id].slice(4)
  const taxon = name ? `<i lang="la">${esc(name)}</i>` : ''
  const alternate = alias ? `<span>原图用名 <i lang="la">${esc(alias)}</i></span>` : ''
  const label = subject ? `<strong>${esc(subject)}</strong>` : ''
  const open = entry.key ? btn('material:' + entry.key + ':' + entry.slide, '翻阅' + esc(subject) + '图版 ' + icon('ArrowRight', 15), 'openExtract') : ''
  return `<figure class="extractVisual">
    ${rollImage(db, id, [subject || name, caption].join(' · '), 'extractPhoto')}
    <figcaption>${label}${taxon}${alternate}<span>${esc(caption)}</span>${open}</figcaption>
  </figure>
  <details class="extractCredit"><summary>图像出处与许可</summary>
    ${link(source, title)} · ${esc(by)} · ${link(terms, license)} · 缩放转 WebP
  </details>`
}

export function aromaticDetail(db, code) {
  const entry = db?.entries[code]
  if (!entry) return ''
  const str = entry.id ? entry.kind === '辨名对照'
    ? '配图只用于对照名称，不能据图确定该项的基原。'
    : '图中为来源或相关材料示例。制品外观、成分和适用范围请查原始资料。' : ''
  const related = [...new Set(entry.note.match(/N\d{3}/g) || [])].filter(other => db.entries[other] && code !== other)
  const cross = related.map(other => {
    const ref = db.entries[other]
    return btn('quick:gb:' + ref.index, `<span>${other}　${esc(ref.title)}</span>${icon('ArrowRight', 15)}`, 'sameTaxon')
  }).join('')
  return `<section class="extractNote">
    <header><small>${code}　/　${entry.kind}</small><h3 lang="en">${esc(entry.term)}</h3></header>
    <p>${esc(entry.note)}</p>${picture(db, entry)}
    ${str ? `<p class="extractHint">${str}</p>` : ''}${cross}
    </section>${appendixDetail(db, code)}`
}
