import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createServer } from 'vite'
import { fieldNotes, fieldMolecules } from '../src/field-notes.js'
import { sequences } from '../src/seed-stories.js'
import { stories } from '../src/stories.js'
import { stops as tours } from '../src/garden-stops.js'

const get = (name) => JSON.parse(fs.readFileSync(name, 'utf8'))
const book = get('public/data/dossiers.json'),
  credits = get('public/data/plateCredits.json')
const index = get('src/folios/growth.json')
const server = await createServer({
  server: { middlewareMode: true, watch: null },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const load = (file) => server.ssrLoadModule('/src/' + file + '.js')
  const { esc } = await load('ui')
  const { sourceList } = await load('credit-list')
  const list = sourceList(book, credits)
  const rows = list.trim().split('\r\n')
  assert.equal(rows.length, 1 + 11711 + 354 + stories.reduce((n, s) => n + s.shots.length, 0))
  assert.match(list, /Sanjay Acharya[^\r]+#plant\/C79\/seed/)
  assert.match(list, /Laila Pozzo[^\r]+#journal\/37/)
  assert.doesNotMatch(list, /"undefined"|"null"/)
  console.log('OK ·', rows.length - 1, 'album and editorial citations in the CSV')
  const { volume, folioFromPlate, studyLabel, cardBody } = await load('folios')
  const { steps, partName, belongs, trailLink, taking } = await load('plant-map')
  const { guideKeys, inlineRail, setPlant, plantAddress, plantView } = await load('growing')
  const { frontPlates, profileFor } = await load('print')
  const { readTaking, takeAddress } = await load('atlas-controls')
  const { plateAddress, readPlateAddress } = await load('lens')
  assert.deepEqual(new Set(guideKeys), new Set(Object.keys(sequences)))
  assert.equal(guideKeys.length, Object.keys(sequences).length)
  assert.equal(volume.size, Object.keys(index).length)
  const { selectIssue, cover } = await load('journal')
  assert.equal(Object.keys(tours).length, stories.length)
  const substances = new Map(get('src/molecules.json').map(m => [m.cid, m]))
  const plates = new Map(get('src/folios/index.json').map(row => [row[0],row[9]]))
  for (const key of Object.keys(sequences)) assert.ok(fieldNotes[key]?.length,key)
  for (const [key, links] of Object.entries(fieldNotes)) {
    assert.ok(book[key] && links.length, key)
    for (const [name,href] of links) assert.ok(name && new URL(href).protocol==='https:',key)
  }
  for (const [key, cues] of Object.entries(fieldMolecules)) {
    for (const [stage, cid] of Object.entries(cues)) {
      assert.ok(steps(key).some(f => f.stage === stage),key+'/'+stage)
      assert.ok(substances.get(cid)?.plates.includes(plates.get(key)),key+'/'+cid)
    }
  }
  for (const article of stories) {
    const key = folioFromPlate(article.id)
    assert.ok(sequences[key], article.title)
    const tour=tours[article.id]
    assert.equal(tour.length,3)
    const names = [article.coverLabel, ...tour.map(([, , label]) => label)]
    assert.ok(names.every(Boolean) && new Set(names).size === 4, article.title)
    assert.equal(new Set(['p'+article.shots[0], ...tour.map(([id]) => id)]).size, 4)
    for (const [id, caption] of tour) {
      assert.ok(caption && credits[id] && book[key].photos.some(row=>row[0]===id),key+'/'+id)
    }
    assert.match(inlineRail(article.id), new RegExp('#plant/' + key + '/'))
    selectIssue(article.id)
    const screen = cover()
    assert.equal((screen.match(/class="masthead"/g) || []).length, 1)
    assert.match(screen, /class="folioMast"[^]*class="masthead"[^]*class="coverSpread"[^]*class="coverLinks"[^]*class="seedIntro"/)
    assert.doesNotMatch(screen, /class="seedmark"|从一粒种子开始/)
    assert.equal((screen.match(/<img /g) || []).length, 1)
    assert.ok(screen.includes('<h1>' + article.title + '</h1>'))
    assert.ok(screen.includes(volume.get(key).family))
    assert.doesNotMatch(screen, /promenade\.webp|gardenArt|millSails|游园|温室|工坊/)
    for (const [i, name] of names.entries()) {
      assert.ok(screen.includes('data-act="gardenStop:' + i + '"'))
      assert.ok(screen.includes('data-plate-name>' + name + '</span>'))
    }
    assert.ok(screen.includes('#plant/' + key + '/'))
    assert.doesNotMatch(screen, /摄影|basketPhoto|contactStrip|Nº/)
  }
  let count = 0,
    starting = 0
  for (const [key, p] of volume) {
    const frames = steps(key),
      photos = book[key].photos
    assert.ok(frames.length >= 2, key)
    assert.ok(trailLink(key, true).includes('#plant/' + key), key)
    assert.equal(new Set(frames.map((frame) => frame.stage)).size, frames.length, key)
    assert.equal(new Set(frames.map((frame) => frame.id)).size, frames.length, key)
    for (const term of index[key][1]) assert.ok(partName(term), key + '/' + term)
    if (studyLabel(p.sci))
      assert.ok(
        Object.keys(taking).every((id) => !belongs(p, id)),
        key,
      )
    if (index[key][2] === 2)
      assert.ok(
        frames.every((f) => f.stage !== 'seed'),
        key,
      )
    let passedGrowth = false
    for (const frame of frames) {
      const { stage, id, title, growing, note } = frame
      assert.ok(credits[id] && photos.some((row) => row[0] === id) && title, key + '/' + stage)
      if (sequences[key]) assert.ok(note?.length >= 14, key + '/' + stage)
      if (passedGrowth) assert.equal(growing, false, key + '/' + stage)
      passedGrowth ||= !growing
      if (stage === 'seed') {
        assert.equal(frames[0].stage, stage, key)
        starting++
      }
      setPlant(key, stage)
      assert.equal(plantAddress(), '#plant/' + key + '/' + stage)
      count++
    }
    setPlant(key)
    const html = plantView(book, credits, '')
    assert.doesNotMatch(html, /\bundefined\b|\[object Object\]|<script/i, key)
    assert.equal(html.match(/aria-current="step"/g)?.length, 1, key)
    assert.equal(html.match(/class="bud"/g)?.length, frames.length, key)
    const [, , , license, url] = credits[frames[0].id]
    for (const target of [url, license]) assert.ok(html.includes('href="' + esc(target) + '"'), key)
  }
  for (const [key, [id, caption]] of Object.entries(frontPlates)) {
    assert.ok(credits[id] && book[key].photos.some((row) => row[0] === id), key)
    const html = cardBody(volume.get(key), true)
    assert.ok(html.includes(caption) && html.includes('data-image-key="' + id + '"'), key)
  }
  assert.deepEqual(
    steps('C79').map((f) => f.stage),
    ['seed', 'leaf', 'plant', 'flower', 'fruit', 'fresh', 'dry', 'whole', 'powder'],
  )
  for (const [key, stage, photo] of [
    ['C109','plant','w06e198fb938dd'],
    ['C73','fresh','p2-22'],
    ['C104','powder','p39-37'],
    ['K233','fruit','waa4aea23b3d7a']
  ]) assert.equal(steps(key).find(f=>f.stage===stage)?.id, photo, key+'/'+stage)
  for(const [key,id] of [['C73','wdc76e9aa62757'],['C104','w4b788fb92b50c']])
    assert.equal(book[key].photos.find(p=>p[0]===id)[1],'制')
  for(const id of ['IN06','IN10']) assert.equal(get('public/data/guide.json').find(g=>g[0]===id)[5],'成熟干果')
  for (const k of ['C109', 'C82', 'C80']) assert.equal(steps(k)[0].stage, 'origin', k)
  assert.equal(steps('G148')[0].stage, 'spore')
  for (const k of ['P67', 'C35', 'G144', 'C80', 'M73', 'C103'])
    assert.ok(belongs(volume.get(k), 'blossoms'), k)
  assert.equal(belongs(volume.get('C79'), 'blossoms'), false)
  for (const id of [
    'p64-7',
    'p7-7',
    's51cd5b54cc7e7',
    'wce818e4977097',
    'g2515508091',
    'w42f59d108d0b3',
    'vsanbo',
  ])
    assert.equal(profileFor(id), '', id)
  for (const id of ['journal/lemon.webp', 'p1-1', 'p1-0']) assert.ok(profileFor(id), id)
  const f = { group: '香草', take: 'leaves', flavor: '清新', part: '叶', family: '', q: '香菜' }
  assert.deepEqual(readTaking(takeAddress(f)), f)
  assert.equal(readTaking('#parts/__proto__'), undefined)
  const lens = { ...f, art: 'any', market: '', look: 'dry' }
  assert.deepEqual(readPlateAddress(plateAddress(lens)), lens)
  console.log(
    'OK ·',
    volume.size,
    'paths,',
    count,
    'linked views,',
    starting,
    'seed or kernel openings,',
    guideKeys.length,
    'narrated stories',
  )
} finally {
  await server.close()
}
