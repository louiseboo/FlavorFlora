import alternatives from './search.json'
import index from '../folios/index.json'
import { norm } from '../data'

// Source strings are stable keys. Chinese, English, Korean, Japanese are always
// in this order, including in offline builds. A missing translation stays in
// the original language; never guess a species or alter a measurement.
export const locales = ['zh', 'en', 'ko', 'ja']
const entries = new Map()
for (const body of Object.values(import.meta.glob('./*.txt', { query: '?raw', import: 'default', eager: true }))) {
  for (const row of body.split(/\r?\n/)) {
    if (!row || row.startsWith('# ')) continue
    const columns = row.split('|')
    entries.set(columns[0], columns)
  }
}

// Kana variants and spacing differences are search aliases, never display names.
export const searchKey = (s) => norm(s).replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96))
const aliases = new Map()
const catalogNames = new Map()
const englishNames = new Map()
for (const [, zh, en, sci] of index) {
  const row = entries.get(zh) || [zh, en || sci, en || sci, en || sci]
  if (row[1]) entries.set(zh, row)
  const words = new Set([...row.slice(1), en, ...(alternatives[zh] || [])].filter(Boolean))
  aliases.set(zh, words)
  for (const label of words) {
    const key = searchKey(label)
    const names = /[가-힣ぁ-ヿ一-龥]/.test(label) ? catalogNames : englishNames
    // Ambiguous synonyms must not silently narrow a search to the first record.
    if (!names.has(key)) names.set(key, zh)
    else if (names.get(key) !== zh) names.set(key, null)
  }
}

export const namesFor = (name) => [...(aliases.get(name) || entries.get(name)?.slice(1) || [])]
export const searchWords = (item) => [item.family, ...item.groups, ...item.parts, ...item.notes]
  .flatMap((key) => entries.get(key)?.slice(1) || [])
export const originalName = (query) => {
  if (aliases.has(query)) return query
  const key = searchKey(query)
  return catalogNames.get(key) || englishNames.get(key) || query
}
export const lookup = (key, code) => entries.get(key)?.[locales.indexOf(code)]
