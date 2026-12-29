import { dialLabel } from './dial-labels'
import { icon, read, save } from '../ui'
import { locales, lookup } from './catalog'
import { translate, growthHabit } from './messages'

const languages = {
  zh: ['zh-CN', '简体中文', '中文', '切换语言'],
  en: ['en', 'English', 'EN', 'Change language'],
  ko: ['ko', '한국어', '한국어', '언어 변경'],
  ja: ['ja', '日本語', '日本語', '言語を変更'],
}
const requested = new URLSearchParams(globalThis.location?.search).get('lang')?.toLowerCase().split('-')[0]
const stored = read('language', 'zh')
let code = locales.includes(requested) ? requested : locales.includes(stored) ? stored : 'zh'
export const languageQuery = () => code === 'zh' ? '' : '?lang=' + code

// Use the system picker on touch screens, with a visible label in its own
// language. No menu emulation, hover dependency or flag-to-language mapping.
export function languagePicker() {
  const [, , label, action] = languages[code]
  return `<label class="languageChoice" translate="no">
    ${icon('Globe2',16)}<span aria-hidden="true">${label}</span>${icon('ChevronDown',12)}
    <select aria-label="${action}" data-language>
      ${locales.map((id) => `<option value="${id}" lang="${languages[id][0]}"${id === code ? ' selected' : ''}>${languages[id][1]}</option>`).join('')}
    </select>
  </label>`
}

const attrs = ['aria-label', 'aria-valuetext', 'aria-description', 'title', 'alt', 'placeholder', 'label']
const atlasRoots = 'body > header, body > main, body > footer, body > dialog, body > .skip, body > .toast, head > title'
const ignore = 'script,style,noscript,textarea,code,pre,[translate="no"]'
const sources = new WeakMap()

// All screens share the same Chinese templates, including asynchronously
// inserted panels, SVG labels and live status messages. Keep the original
// values per node. Changing language is a text-only update: no new page,
// no stale route or listener, no loss of game, selection, focus or form state.
export function originalAttribute(element, attr) {
  const pair = sources.get(element)?.[attr]
  return pair?.value === element?.getAttribute(attr) ? pair?.source : element?.getAttribute(attr)
}
function localize(node, attr) {
  if (!node) return
  const value = attr ? node.getAttribute(attr) : node.data
  if (value == null) return
  const saved = sources.get(node)
  const last = saved?.[attr]
  if (value === last?.value && last.code === code) return
  const source = value === last?.value ? last.source : value
  const element = attr ? node : node.parentElement
  const alternate = !attr && element?.dataset?.altText
  if (!last && (code === 'zh' || (!alternate && !/[\u3400-\u9fff]/.test(source)))) return
  // These are also ingredient names. Use the sensory label on the wheel
  // and the developmental stage on the plant timeline.
  const context = source.trim() === '木香' && element.closest('.tags,.wheelPage,#flavor,[data-act^="exploreNote"]')
    ? source.replace('木香', '木香（风味）')
    : source.trim() === '青果' && element.closest('.plantNarrative,.bud')
      ? source.replace('青果', '青果（未熟）')
      : source
  let next = code === 'zh' ? source
    : !attr && element.hasAttribute('data-habit') ? growthHabit(context, code)
      : translate(context, code)
  // Use the short caption under the cover only. Full names stay in the index.
  if (code !== 'zh' && !attr && element.hasAttribute('data-plate-name'))
    next = lookup('图版·' + source, code) || next
  if (!attr && element.hasAttribute('data-engraved')) next = dialLabel(element, source, code, next)
  if (alternate && code !== 'zh') {
    const heading = element.parentElement.querySelector('strong[data-alt-text]')
    const original = heading && (sources.get(heading.firstChild)?.['']?.source || heading.textContent)
    if (original && /[\u3400-\u9fff]/u.test(translate(original, 'en'))) next = translate(alternate, code)
  }
  if (next === value && !last) return
  const cache = saved || Object.create(null)
  cache[attr] = { source, value: next, code }
  sources.set(node, cache)
  if (next === value) return
  if (attr) node.setAttribute(attr, next)
  else {
    const option = node.parentElement
    if (option?.tagName === 'OPTION' && !option.hasAttribute('value')) option.value = option.textContent
    node.data = next
  }
}
const localizedReadings = new WeakSet()
function paint(node) {
  if (node.nodeType === Node.TEXT_NODE) return localize(node, '')
  if (node.nodeType !== Node.ELEMENT_NODE || node.matches(ignore)) return
  if (node.matches('a[href^="https://louiseboo.github.io/FlavorFlora/"]')) {
    const url = new URL(node.href)
    if (code !== 'zh') url.searchParams.set('lang', code)
    else if (url.searchParams.has('lang')) url.searchParams.delete('lang')
    if (url.href !== node.href) node.href = url.href
  }
  if (node.matches('details.sourceReading')) {
    if (code === 'zh') {
      node.open = true
      localizedReadings.delete(node)
    } else if (!localizedReadings.has(node)) {
      node.open = false
      localizedReadings.add(node)
    }
  }
  for (const attr of attrs) if (node.hasAttribute(attr)) localize(node, attr)
  for (const child of node.childNodes) paint(child)
}
let observer
function paintChanges(changes) {
  if (code === 'zh') return
  for (const change of changes) {
    const element = change.target.nodeType === Node.TEXT_NODE ? change.target.parentElement : change.target
    if (!element?.isConnected || element.closest(ignore)) continue
    if (change.type === 'attributes') localize(element, change.attributeName)
    else if (change.type === 'characterData') localize(change.target, '')
    else for (const node of change.addedNodes) if (node.isConnected) paint(node)
  }
}
function updateLanguage(roots) {
  observer.disconnect()
  const [lang, , label, action] = languages[code]
  document.documentElement.lang = lang
  for (const picker of document.querySelectorAll('[data-language]')) {
    picker.value = code
    picker.setAttribute('aria-label', action)
    picker.parentElement.querySelector('span').textContent = label
  }
  for (const root of document.querySelectorAll(roots)) {
    paint(root)
    if (code !== 'zh') observer.observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attrs,
    })
  }
  localize(document.querySelector('meta[name="description"]'), 'content')
}
export function installLanguages(roots = atlasRoots) {
  observer = new MutationObserver(paintChanges)
  updateLanguage(roots)
  document.addEventListener('change', ({ target }) => {
    if (!target.matches('[data-language]') || !locales.includes(target.value)) return
    code = target.value
    save('language', code)
    const url = new URL(location.href)
    url.searchParams.set('lang', code)
    try { history.replaceState(history.state, '', url) } catch { /* Local files may forbid query changes. */ }
    updateLanguage(roots)
  })
}
