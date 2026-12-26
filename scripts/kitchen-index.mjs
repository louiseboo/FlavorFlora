// Keep the names in the same order as the atlas, but join on the Chinese
// heading so that resorting the translation file cannot cross-wire two foods.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const file = 'docs/ingredients.csv'
const index = JSON.parse(readFileSync('src/folios/index.json', 'utf8'))
const extra = JSON.parse(readFileSync('src/i18n/search.json', 'utf8'))
const translations = new Map()
for (const line of readFileSync('src/i18n/plants.txt', 'utf8').split(/\r?\n/)) {
  if (!line || line.startsWith('# ')) continue
  const parts = line.split('|')
  assert(parts.length === 4 && parts.every((cell) => cell.trim()), line)
  assert(!translations.has(parts[0]), 'Duplicate heading: ' + parts[0])
  translations.set(parts[0], parts)
}
assert.equal(index.length, translations.size)

const rows = [
  [
    '中文',
    'English',
    '한국어',
    '日本語',
    '学名或示例 / Scientific name or example',
    '图鉴 / Atlas',
    '科名 / Family',
    '部位与形态 / Parts & forms',
    '风味等关键词 / Tags',
    '相关检索词 / Related searches',
  ],
]
const seen = new Set()
for (const [id, name, , scientific, family, words, , , , , , parts, tags] of index) {
  assert(/^[A-Z]\d+$/.test(id) && !seen.has(id), id)
  seen.add(id)
  const names = translations.get(name)
  assert(names, 'No translation for ' + name)
  translations.delete(name)
  // A blend or preparation may have no single scientific name.
  // These search terms can include preparations and plant parts, not just synonyms.
  const more = (extra[name] || []).filter(
    (v) => !names.includes(v) && !words.toLowerCase().includes(v.toLowerCase()),
  )
  const related = [words, ...more].filter(Boolean).join(' · ')
  rows.push([
    ...names,
    scientific,
    'https://louiseboo.github.io/FlavorFlora/#folio/' + id,
    family,
    parts.join('、'),
    tags.join('、'),
    related,
  ])
}
function cell(s) {
  assert(typeof s === 'string' && !/[\r\n\t]|^\s*[=+@\-＝＋＠－]/u.test(s), s)
  return /[",]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s
}
// UTF-8 BOM for opening directly in Excel, including CJK characters.
const csv = '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\n') + '\n'
if (process.argv.includes('--check')) {
  assert(readFileSync(file, 'utf8') === csv, 'Run node scripts/kitchen-index.mjs')
} else {
  writeFileSync(file, csv)
}
console.log(file, seen.size, 'entries in Chinese, English, Korean and Japanese')
