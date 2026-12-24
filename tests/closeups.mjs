import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const json = name => JSON.parse(fs.readFileSync(name, 'utf8'))
const details = json('src/folios/closeups.json')
const book = json('public/data/dossiers.json')
const images = Object.values(book).flatMap(item => item.photos)
const credits = json('public/data/plateCredits.json')
// Multiple panels can share the same article and page. The individual
// photographs and their credits must survive the standalone build intact.
const lab = json('scripts/folios/microscopes-2026.json')
assert.deepEqual(Object.keys(lab).sort(), Object.keys(credits).filter(id => id.startsWith('jmed')).sort())
assert.ok(Object.keys(lab).length >= 35)
const hashes = new Set()
for (const [id, record] of Object.entries(lab)) {
  const [title, by, license, terms, source] = credits[id]
  assert.ok(title && by && record.panel && images.some(([key]) => key === id), id)
  assert.match(record.original, /^10\.\d+\//)
  assert.equal(license, 'CC BY 4.0')
  assert.equal(terms, 'https://creativecommons.org/licenses/by/4.0/')
  assert.equal(source, record.source)
  assert.match(source, /^https:\/\/(?:pmc\.ncbi\.nlm\.nih\.gov|mdpi-res\.com|www\.frontiersin\.org)\//)
  assert.match(record.sha256, /^[a-f0-9]{64}$/)
  const image = fs.readFileSync('public/cabinet/' + id + '.webp')
  assert.equal(createHash('sha256').update(image).digest('hex'), record.asset, id)
  assert.ok(!hashes.has(record.asset), id)
  hashes.add(record.asset)
}
// The source distinguishes a spike cross-section from a seed (vol. 1,
// p. 128). A second plate distinguishes the laurel fruit from the embryo.
const historical = json('scripts/folios/eichelberg-1845.json')
for(const [id, {subject, page, image, source, original, webp}] of Object.entries(historical)){
  const f = 'public/cabinet/' + id + '.webp'
  assert.match(original, /^[a-f0-9]{64}$/)
  assert.equal(createHash('sha256').update(fs.readFileSync(f)).digest('hex'), webp, id)
  assert.equal(image, 'https://www.e-rara.ch/i3f/v20/'+page+'/full/full/0/default.jpg')
  assert.equal(source,'https://www.e-rara.ch/zut/content/zoom/'+page)
  assert.equal(credits[id][4],source)
  assert.match(credits[id][1],/ETH-Bibliothek Zürich, Rar 5660/)
  assert.equal(credits[id][2],'Public domain')
  assert.ok(book[subject].photos.some(([key,role])=>key===id && role==='图'))
}
assert.deepEqual(Object.keys(historical).sort(),Object.keys(credits).filter(id=>id.startsWith('e1845p')).sort())
assert.equal(details.e1845p28[2].seed[1],'籽')
assert.equal(details.e1845p28[2].cross[1],'果穗')
assert.equal(details.e1845p34[2].seed[1],'果籽')
assert.equal(details.e1845p52[2].seed[1],'籽')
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
assert.equal(details.jmedginkgo[2].meal[1], '粉部')
assert.equal(details.jmedginkgo[2].thin[1], '籽干')
assert.ok(!fields.jmedginkgo)
assert.equal(fields.jmedricestarch.B1202, 'starch')
assert.equal(fields.jmedfivestarch.S179, 'potato')
assert.equal(fields.jmedfivestarch.S174, 'maize')
assert.equal(fields.jmedfivestarch.B1202, 'rice')
assert.equal(fields.jmedfivestarch.K152, 'cassava')
assert.equal(fields.jmedfivestarch.T96, 'wheat')
assert.equal(fields.jmedrinda.B1246, 'air')
assert.equal(fields.jmedrindb.B1246, 'close')
assert.equal(fields.jmedmuffinsem.B1268, 'plain')
assert.equal(fields.jmedricemicrob.B1259, 'mid')
assert.equal(fields.jmedricestarch.S180, 'flour')
assert.equal(fields.jmedricebran.B1234, 'high')
assert.equal(fields.jmedtealeaf.C72, 'cold')
assert.equal(fields.jmedtremella.K239, 'coarse')
assert.equal(fields.jmedstarchb.M21, 'fresh')
assert.ok(!details.jmedstarchb[2].fresh[1].includes('粉'))
assert.ok(details.jmedninesteps[2].nine[6].includes('烘箱'))
assert.deepEqual(additional.M16.mill[4], ['kernel', 'tileb'])
assert.deepEqual(additional.M21.grain[4], ['fresh', 'hot'])
assert.deepEqual(additional.M6.cells[4], ['', 'pores'])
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
// A fruit wall, its detached lid and the seeds get separate crops.
assert.deepEqual(guides.B1617[4], ['fruit','cross'])
assert.deepEqual(guides.B1638[4], ['lid',''])
assert.deepEqual(additional.B1638.voucher.slice(0,2), ['g1931094560','g1928290975'])
for (const id of additional.B1638.voucher.slice(0,2)) assert.match(credits[id][0],/23155/)
assert.equal(details.g1927978108[2].seeds[1],'籽')
assert.deepEqual(additional.B1644.fruit[4], ['fresh',''])
assert.equal(details.jmedafrwal[2].seeds[1],'籽干')
for(let n=1608;n<=1646;n++) assert.ok(guides['B'+n],n)
// Plant, tuber and seed are distinct structures. Mixed-species figures
// must select the row for the current plant, including the older folios.
for (const [focus, role] of Object.entries({tuber:'鲜部',pods:'果干',seeds:'籽部',vine:'株果鲜'}))
  assert.equal(details.jmedyamfield[2][focus][1],role)
for(const [focus,subject] of Object.entries({yam:'B1680',doyi:'B1676',jack:'T22',lima:'R20',bambara:'B850'}))
  assert.equal(details.jmedafricafive[2][focus][7],subject)
assert.deepEqual(guides.B1680[4],['tuber','patch'])
assert.deepEqual(additional.B1680.pod[4],['pods',''])
assert.deepEqual(guides.B1676[4],['boli','doyi'])
assert.equal(details.jmedtepgrow[2].pods[7],'B1678')
assert.equal(details.jmedtepgrow[2].black[7],'K363')
assert.equal(details.jmedlupgrow[2].yellow[7],'B1658')
assert.equal(details.jmedlupgrow[2].white[7],'B241')
assert.equal(details.jmedlupgrow[2].narrow[7],'K95')
for (let n=1647;n<=1685;n++) assert.ok(guides['B'+n],n)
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
