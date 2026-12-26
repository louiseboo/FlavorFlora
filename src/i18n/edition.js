import { esc } from '../ui'
import { translate } from './messages'
import { lookup } from './catalog'

// A field counts as translated only if it has its own complete entry.
// Abbreviated parts and sensory notes come from that same plate's index.
// No chemistry, history or food-use claim is inferred from a taxonomic name.
export const inSource = (s) => Boolean(s && !lookup(s.trim(), 'en') && /[\u3400-\u9fff]/u.test(translate(s, 'en')))
const terms = (items) => items.map((s) => `<span>${esc(s)}</span>`).join(' · ')

export const notesLine = (p) => terms(p.notes)
export function partLabel(p, part, tag = 'span') {
  if (!inSource(part) || !p.parts.length) return `<${tag}>${esc(part)}</${tag}>`
  return `<${tag} class="editionZh" translate="no">${esc(part)}</${tag}>
    <details class="editionLocal sourcePart"><summary>${terms(p.parts)}</summary>
      <small>原文所列部位</small> <span lang="zh-CN" translate="no">${esc(part)}</span>
    </details>`
}

// Retain the original essay in place. Chinese opens it as ordinary prose.
// Readers of the other editions can unfold it under a localized heading.
export function reading(text, lead = '', heading = '') {
  const source = inSource(text)
  const title = heading ? `<h3${source ? ' class="editionZh"' : ''}>${esc(heading)}</h3>` : ''
  if (!source) return `${title}<p>${esc(text)}</p>`
  const summary = heading ? `<span>${esc(heading)}</span><small>中文资料</small>` : '中文原文'
  return `${title}${lead ? `<p class="editionLocal editionDigest">${lead}</p>` : ''}
    <details open class="sourceReading"><summary>${summary}</summary>
    <p lang="zh-CN" translate="no">${esc(text)}</p></details>`
}
export function sensory(p, first, second, study) {
  if (!inSource(first) && !inSource(second)) return ''
  const lead = terms(p.notes)
  const extra = second ? `<div><b>${study ? '样' : '味'}</b><p lang="zh-CN" translate="no">${esc(second)}</p></div>` : ''
  return `<p class="editionLocal editionDigest">${lead}</p>
    <details open class="sourceReading"><summary>中文原文</summary>
      <div>${second ? `<b>${study ? '形' : '闻'}</b>` : ''}<p lang="zh-CN" translate="no">${esc(first)}</p></div>${extra}
    </details>`
}
// A caution must stay visible, even if the specific warning exists only in Chinese.
export function warning(note) {
  if (!inSource(note)) return esc(note)
  return `<span class="editionLocal">观察提示（原文）</span>
    <span lang="zh-CN" translate="no">${esc(note)}</span>`
}

// Distinguish the translated subject of a photo from the verbatim caption.
export function viewDescription(name, role, caption) {
  if (!inSource(caption)) return esc(role + ' · ' + caption)
  return `<span class="editionLocal"><span>${esc(name)}</span> · </span>${esc(role)}
    <span class="captionSource" lang="zh-CN" translate="no"><span class="editionZh"> · </span>${esc(caption)}</span>`
}
