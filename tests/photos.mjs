// Offline audit. Report what is in this edition, without pinging external hosts.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'
import { gunzipSync } from 'node:zlib'
import { printProfiles } from '../scripts/print-profiles.mjs'
import { openPlates } from '../scripts/fieldguide/plates.mjs'
import { picturePath } from '../src/picture-path.js'
import { coverPhoto } from '../src/portraits.js'
import { stories } from '../src/stories.js'
const load = (name) => JSON.parse(fs.readFileSync(name, 'utf8'))
const data = (name) => load('public/data/' + name + '.json')
const index = load('src/folios/index.json'),
  book = data('dossiers')
const archive = data('plateCredits'),
  botanical = data('credits'),
  kitchen = load('src/photos.json')
const credits = new Map(),
  origins = new Set()
const missingByline = new Set()
function checkCredit(path, credit) {
  assert.ok(credit, path)
  const [title, byline, licence, terms, original] = credit
  assert.ok(title && licence && terms && original, path)
  if (!byline) {
    assert.equal(licence, 'Public domain', path)
    missingByline.add(path)
  }
  for (const url of [terms, original]) assert.match(new URL(url).protocol, /^https?:$/, path)
  credits.set(path, credit)
  origins.add(original)
}
for (const [id, row] of Object.entries(botanical)) checkCredit(picturePath('b' + id), row)
for (const [id, row] of Object.entries(kitchen)) checkCredit(picturePath('p' + id), row.slice(1))
for (const [id, row] of Object.entries(archive)) checkCredit(picturePath(id), row)
const aromatics = data('aromatics')
for (const [id, row] of Object.entries(aromatics.credits)) checkCredit(picturePath(id), row)
const portraits = data('portraits')
for (const id of Object.keys(aromatics.media)) assert.deepEqual(aromatics.media[id], portraits.media[id])
const limone = { lemon: '3.jpg', baskets: '4.jpg', orchard: '8.png' }
for (const { shots } of stories)
  for (const [i, key] of shots.entries()) {
    if (limone[key]) {
      const name = 'Limone di Siracusa IGP ' + limone[key]
      checkCredit('journal/' + key + '.webp', [
        name,
        'Laila Pozzo',
        'CC BY 3.0',
        'https://creativecommons.org/licenses/by/3.0/',
        'https://commons.wikimedia.org/wiki/File:' + name.replaceAll(' ', '_'),
      ])
    } else if (i === 0) checkCredit('journal/' + key + '.webp', kitchen[key].slice(1))
    else assert.ok(kitchen[key], key)
  }
let count = 0
for (const [key, , , , , , cover, , , legacy] of index) {
  assert.ok(archive[cover], key)
  if (legacy) assert.ok(kitchen[coverPhoto({ id: legacy })])
  for (const [id, role, text] of book[key].photos) {
    assert.ok(archive[id] && role && text, key + '/' + id)
    count++
  }
}
const tasks = []
for (const folder of ['photos', 'botany', 'journal', 'aromatics', 'cabinet', 'art']) {
  for (const f of fs.readdirSync('public/' + folder)) {
    if (!f.endsWith('.webp')) continue
    const name = folder + '/' + f
    if (folder !== 'art') assert.ok(credits.has(name), 'Uncredited photo ' + name)
    else if (['89', '90', '91', '92', 'garden'].includes(f.split('.')[0])) continue
    tasks.push([name, 'public/' + name])
  }
}
for (const name of credits.keys()) assert.ok(fs.existsSync('public/' + name), name)
const portionSource = 'https://epi.grants.cancer.gov/asa24/resources/portionsize.html'
for (const file of ['src/portion.js', 'src/content.js'])
  assert.ok(fs.readFileSync(file, 'utf8').includes(portionSource), file)
const packed = new Set()
for (const table of ['portraits', 'helpings'])
  for (const { id, image, meta } of openPlates('public', table)) {
    if (table === 'portraits') checkCredit('roll/' + id, meta.slice(1))
    else {
      // The ASA24 archive carries collection-level credit and a file name per plate.
      assert.ok(meta[0] && meta[1], id)
    }
    packed.add(id)
    tasks.push(['roll/' + id, image])
  }
let scans = 0
for (const f of fs.readdirSync('public/data').filter((f) => /^scan-.*\.json$/.test(f))) {
  const item = load('public/data/' + f)
  assert.ok(item.doi && item.credit && item.license)
  for (const { images } of item.axes)
    for (const src of images) tasks.push(['ct/' + ++scans, Buffer.from(src, 'base64')])
}
console.log(
  count +
    ' credited gallery uses, ' +
    Object.keys(archive).length +
    ' plate credits, ' +
    origins.size +
    ' distinct original references',
)
console.log(missingByline.size + ' public-domain paths without an individual byline')
const stats = {}
let pointer = 0
sharp.concurrency(1)
async function processImage() {
  while (pointer < tasks.length) {
    const [name, input] = tasks[pointer++]
    try {
      const img = sharp(input, { failOn: 'warning' })
      const { width, height, format } = await img.metadata()
      assert.ok(width > 0 && height > 0 && format === 'webp', name)
      // Read pixels, never write a re-encoded photograph. Quantiles avoid bias
      // from a few specular highlights on a leaf or a pale sheet of paper.
      const bytes = await img.removeAlpha().toColourspace('srgb').raw().toBuffer()
      const values = []
      const inc = 3 * Math.max(1, Math.floor((width * height) / 2700))
      let sat = 0
      for (let i = 0; i < bytes.length; i += inc) {
        const r = bytes[i],
          g = bytes[i + 1],
          b = bytes[i + 2]
        values.push(Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b))
        sat += Math.max(r, g, b) - Math.min(r, g, b)
      }
      values.sort((a, b) => a - b)
      stats[name] = [
        width,
        height,
        ...[0.05, 0.5, 0.95].map((x) => values[Math.floor(values.length * x)]),
        Math.round(sat / values.length),
      ]
    } catch (e) {
      throw Error(name + ' — ' + e.message)
    }
  }
}
await Promise.all(Array.from({ length: 5 }, processImage))
assert.equal(Object.keys(stats).length, tasks.length)
console.log(
  'Decoded ' +
    tasks.length +
    ' images including ' +
    packed.size +
    ' packed thumbnails and ' +
    scans +
    ' CT slices',
)
if (process.argv[2] === '--measure') {
  const file = process.argv[3]
  assert.ok(file, 'Supply a measurement file path after --measure')
  fs.mkdirSync(dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(stats).sort())))
  console.log('Saved measurements to ' + file)
} else {
  const profiles = printProfiles(stats)
  assert.deepEqual(profiles, load('src/folios/light.json'), 'Preview profiles differ from current images')
  console.log('Verified ' + Object.keys(profiles).length + ' preview profiles')
  const file = fs.readFileSync('public/photographs.html', 'utf8')
  const meta = JSON.parse(file.match(/<script id="records"[^>]*>(.*?)<\/script>/)[1])
  const rows = JSON.parse(gunzipSync(Buffer.from(meta.payload, 'base64')))
  const paths = load('src/folios/growth.json')
  assert.equal(rows.length, tasks.length)
  assert.equal(new Set(rows.map(row => row[12])).size, rows.length)
  assert.equal(meta.count, rows.filter(r => r[14] !== 'local').length)
  for (const [kind, count] of Object.entries(meta.quantities)) {
    assert.equal(rows.filter(r => r[0] === kind).length, count, kind)
  }
  for (const row of rows) {
    const id = row[1], path = row[12]
    assert.deepEqual(row.slice(10, 12), stats[path]?.slice(0, 2), path)
    assert.equal(row[9], profiles[id] || '', id)
    if (row[8]?.includes('#plant/')) {
      const [key, stage] = row[8].split('#plant/')[1].split('/')
      assert.ok(paths[key][0].some(([s, photo]) => s === stage && photo === id), id + ' ' + row[8])
    }
  }
  console.log('Verified ' + rows.length + ' directory entries, dimensions, profile IDs and growth links')
}
