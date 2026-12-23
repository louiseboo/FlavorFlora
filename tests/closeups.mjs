import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'

const json = name => JSON.parse(fs.readFileSync(name, 'utf8'))
const details = json('src/folios/closeups.json')
const book = json('public/data/dossiers.json')
const images = Object.values(book).flatMap(item => item.photos)
const credits = json('public/data/plateCredits.json')
let total = 0
for (const [id, [width, height, parts]] of Object.entries(details)) {
  assert.match(id, /^(?:[a-z][a-z0-9]+|p[0-9]+-[a-z0-9]+)$/)
  assert.ok(credits[id], id)
  const refs = images.filter(([path]) => path === id)
  assert.ok(refs.length, 'unattached close-up ' + id)
  const dir = { p: 'photos/', b: 'botany/' }[id[0]]
  const path = dir ? dir + id.slice(1) : 'cabinet/' + id
  const meta = await sharp('public/' + path + '.webp').metadata()
  assert.deepEqual([width, height], [meta.width, meta.height], id)
  const areas = new Set()
  const names = new Set()
  for (const [key, [label, roles, x, y, w, h, note, subject]] of Object.entries(parts)) {
    const where = id + ' ' + key
    assert.match(key, /^[a-z][a-z0-9-]+$/)
    assert.ok(!['whole', 'constructor', 'prototype'].includes(key), where)
    assert.ok(label.length && !names.has(label), where)
    names.add(label)
    assert.ok(note.length >= 9 && !/[<>]/.test(note + label), where)
    assert.ok([x, y, w, h].every(Number.isInteger), where)
    assert.ok(x >= 0 && y >= 0 && w >= 40 && h >= 40 && x+w <= width && y+h <= height, where)
    assert.ok(w*h < width*height, where)
    const area = [x, y, w, h].join('/')
    assert.ok(!areas.has(area), where)
    areas.add(area)
    const candidates = subject ? book[subject]?.photos.filter(([path]) => path === id) : refs
    assert.ok(candidates?.some(([, role, , also = '']) =>
      [...roles].every(code => (role + also).includes(code))), where)
    total++
  }
  assert.ok(areas.size >= 2, id)
}
assert.ok(Object.keys(details).length >= 90)
assert.ok(total >= 303)

// A gallery may use the same sheet for several foods. Pin each microscope
// entry to the right subject and keep the whole-page attribution available.
const fields = json('src/folios/micro-fields.json')
assert.ok(Object.keys(fields).length >= 79)
for (const [id, topics] of Object.entries(fields)) {
  assert.ok(credits[id] && Object.keys(topics).length, id)
  for (const [subject, focus] of Object.entries(topics)) {
    assert.ok(book[subject].photos.some(([photo]) => photo === id), id + subject)
    if (focus === '') continue
    const panel = details[id]?.[2]?.[focus]
    assert.ok(panel && (!panel[7] || panel[7] === subject), id + subject + focus)
  }
}
const papers = Object.keys(details).filter(id => /^y1904p\d+$/.test(id))
assert.ok(papers.length >= 52)
const schneider = Object.keys(details).filter(id => /^y1902p\d+$/.test(id))
assert.ok(schneider.length >= 23)
assert.ok(details.o39552a9c334d3[2].bag[1].includes('粉'))
assert.equal(details.wda9ac16ecd26d[2].seed[1],'籽')
for (const id of schneider) {
  assert.ok(credits[id][1].includes('Albert Schneider'), id)
  assert.equal(credits[id][3], 'https://archive.org/details/powderedvegetabl00schnrich')
  assert.ok(credits[id][4].includes('powderedvegetabl00schnrich/page/'),id)
}
assert.equal(fields.ob50f613c0bff2.C119,'field')
assert.equal(fields.oc048f24a6a10d.C119,'field')
assert.ok(details.oc048f24a6a10d[2].four[6].includes('木栓'))
const powders = new Set()
for (const id of [...papers, ...schneider]) {
  const page = id.slice(6)
  assert.equal(credits[id][2], 'Public domain')
  assert.ok(credits[id][4].includes('/page/' + page + '/'), id)
  const {field, one, two} = details[id][2]
  assert.ok(one && two, id)
  for (const [key, {photos}] of Object.entries(book)) {
    if (!photos.some(([path]) => path === id)) continue
    powders.add(key)
    assert.ok(Object.values(details[id][2]).some(p => p[1].includes('粉') &&
      (field && !p[7] || p[7] === key)), id + key)
  }
}
assert.ok(powders.size >= 54)

const legends = json('src/folios/figure-keys.json')
const editions = json('scripts/folios/specimen-editions.json')
for (const {plates} of Object.values(editions)) {
  for (const id of Object.keys(plates)) {
    const {field, one, two, key} = details[id][2]
    assert.ok(field && one && two, id)
    assert.notEqual(one[6], two[6])
    if (/[pm]\d+$/.test(id) && id !== 'q313p5') {
      assert.ok(key && key[3] >= field[3], id)
      const words = legends[id]
      assert.ok(words?.length >= 2)
      assert.ok(words.every(label => /^[a-zA-Z0-9]+ .+$/.test(label)), id)
      assert.equal(words.length, new Set(words.map(w => w.split(' ')[0])).size, id)
    }
    for (const panel of [one, two]) {
      assert.ok(panel[2] >= field[2] && panel[3] >= field[3], id)
      assert.ok(panel[2]+panel[4] <= field[2]+field[4] && panel[3]+panel[5] <= field[3]+field[5], id)
    }
  }
}

const guides = json('src/folios/observations.json')
const additional = json('src/folios/more-observations.json')
// A caption or a substitute of the wrong plant part must not satisfy these views.
for (const [key,slug,expected] of [
  ['M5','seeds','center'], ['M50','fruit','scar'], ['M36','stone','chambers'],
  ['M9','pit','kernel'], ['M53','inside','coat'], ['B781','grind','pile']
]) {
  const entry = additional[key][slug]
  assert.equal(entry[4][1],expected)
  assert.ok(book[key].photos.some(row=>row[0]===entry[1]))
  assert.ok(credits[entry[1]])
}
assert.match(book.M5.photos.find(row=>row[0]===additional.M5.seeds[1])[2],/种子.*翅/)
assert.match(book.M50.photos.find(row=>row[0]===additional.M50.fruit[0])[2],/右列/)
let pairs = 0
for (const [subject, main] of Object.entries(guides)) {
  for (const entry of [main, ...Object.values(additional[subject] || {})]) {
    if (!entry[4]) continue
    assert.equal(entry[4].length, 2)
    for (const [i, focus] of entry[4].entries()) {
      if (!focus) continue
      const panel = details[entry[i]]?.[2]?.[focus]
      assert.ok(panel && (!panel[7] || panel[7] === subject), subject + ' · ' + focus)
    }
    pairs++
  }
}
assert.ok(pairs >= 18)
assert.ok(details.o105eb924ca1e9[2].seed[1].includes('籽'))
assert.ok(details.oe3fada6fb1241[2].dry[1].includes('干'))
console.log('OK ·', Object.keys(details).length, 'credited source images ·', total, 'detail views')
