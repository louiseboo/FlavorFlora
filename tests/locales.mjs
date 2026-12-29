import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createServer } from 'vite'
import { stories } from '../src/stories.js'
import { stops as tours } from '../src/garden-stops.js'
import { sequences } from '../src/seed-stories.js'

const dir = 'src/i18n/'
const get = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const index = get('src/folios/index.json')
const book = get('public/data/dossiers.json')
const rows = new Map()
for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.txt'))) {
  for (const row of fs.readFileSync(dir + file, 'utf8').split(/\r?\n/)) {
    if (!row || row.startsWith('# ')) continue
    const cols = row.split('|')
    const label = file + ' · ' + cols[0].slice(0, 50)
    assert.equal(cols.length, 4, label)
    assert(cols.every((s) => s.trim().length && !/[\ufffd\u0000]/.test(s)), label)
    assert(!rows.has(cols[0]), 'Duplicate · ' + label)
    rows.set(cols[0], cols)
  }
}
const required = (key) => {
  if (key && /\p{Script=Han}/u.test(key)) assert(rows.has(key), 'Missing · ' + key.slice(0, 100))
}
const headwords = new Set(index.map((p) => p[1]))
for (const key of Object.keys(get(dir + 'search.json'))) assert(headwords.has(key), 'Orphan alias · ' + key)
for (const [, name, , , family, , , , groups, , , parts, notes] of index) {
  for (const key of [name, family, ...groups, ...parts, ...notes]) required(key)
}
for (const i of [1, 2, 3]) {
  const seen = new Map()
  for (const name of headwords) {
    const translated = rows.get(name)[i]
    assert(!seen.has(translated), `${translated} labels both ${seen.get(translated)} and ${name}`)
    seen.set(translated, name)
  }
}
for (const label of ['切换图版','暂停','回到封面','连续看图','接着看图','再看一遍','相关分子','图像与参考资料','拖动放大镜查看细节','拖动或用方向键移动，按 Esc 收起']) required(label)
for (const story of stories) {
  const album=book[index.find(row=>row[9]===story.id)[0]]
  required(story.coverLabel)
  for(const [id,note,view] of tours[story.id]) {
    required(view)
    required(note)
    required(album.photos.find(row=>row[0]===id)[2])
  }
  for (const s of [story.title, ...story.lead, ...story.captions, ...story.pages.flat()]) required(s)
}
const classic = fs.readFileSync('src/entries.txt', 'utf8').split(/\r?\n/).filter(Boolean).map(row => row.split('|'))
for (const fields of classic) {
  const name = fields[0]
  for (const key of [name, ...fields.slice(7, 13)]) required(key)
  const clue = fields[9].replaceAll(name, '我')
  required(clue)
  for (const i of [1, 2, 3]) {
    assert(!rows.get(clue)[i].toLowerCase().includes(rows.get(name)[i].toLowerCase()), 'Quiz spoiler · ' + name)
  }
}
for (const row of Object.values(get('src/photos.json'))) required(row[0])
for (const row of get('src/molecules.json')) required(row.note)
for (const row of fs.readFileSync('src/kitchen-notes.txt', 'utf8').trim().split(/\r?\n/)) required(row.split('|')[3])
for (const plate of index.filter((p) => p[9])) {
  for (const key of ['part', 'aroma', 'taste', 'chem', 'history', 'shape']) required(book[plate[0]][key])
}
let frames = 0
for (const [id, stops] of Object.entries(sequences)) {
  const article = book[id]
  for (const field of ['part', 'aroma', 'taste', 'chem', 'history', 'shape']) required(article[field])
  for (const [, photo, title, note] of stops) {
    required(title)
    required(note)
    required(article.photos.find((p) => p[0] === photo)[2])
    frames++
  }
}
const server = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' })
try {
  const { observations } = await server.ssrLoadModule('/src/wheel-guide.js')
  for (const note of Object.values(observations)) required(note)
  const { translate, growthHabit } = await server.ssrLoadModule('/src/i18n/messages.js')
  const { originalName, searchKey, namesFor, locales } = await server.ssrLoadModule('/src/i18n/catalog.js')
  assert.deepEqual(locales, ['zh', 'en', 'ko', 'ja'])
  for (const [key, values] of rows) {
    for (const [i, lang] of locales.entries()) assert.equal(translate(key, lang), values[i], lang + ' · ' + key)
  }
  for (const word of ['Coriander', 'cilantro', 'パクチー', 'ぱくちー', 'コリアンダー', '고수', '고수 잎', '香菜']) {
    assert.equal(originalName(word), '香菜', word)
  }
  for (const name of headwords) assert.equal(originalName(name), name)
  assert.equal(searchKey('とまと'), searchKey('トマト'))
  assert(namesFor('香菜').includes('cilantro'))
  assert.equal(growthHabit('多年生 草本', 'en'), 'perennial herbaceous plant')
  assert.equal(translate('草本', 'en'), 'Herbal')
  assert.equal(translate('伞形科 · Apiaceae', 'en'), 'Apiaceae')
  assert.equal(translate('  香菜  ', 'en'), '  Coriander  ')
  assert.equal(translate('香菜 · 123.45 mg', 'ko'), '고수 · 123.45 mg')
  assert.equal(translate('Coriandrum sativum', 'ja'), 'Coriandrum sativum')
  assert.equal(translate('図版 37 / 42', 'ja'), '図版 37 / 42')
  assert.equal(translate('未收录的中文文献题名', 'en'), '未收录的中文文献题名')
} finally {
  await server.close()
}
console.log(`OK · four editions · ${rows.size} rows, ${index.length} headwords, ${classic.length} quiz profiles, ${stories.length} features, ${frames} narrated views`)
