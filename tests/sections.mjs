import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const chunks = json('scripts/folios/ct-slices.json')
const notes = json('src/folios/sections.json')
const cards = json('public/data/dossiers.json')
const credits = json('public/data/plateCredits.json')
const stacks = {
  M11: [568, 682, 584, 6.5, '10.5281/zenodo.19205658'],
  K233: [999, 1013, 990, 2.545888, '10.5281/zenodo.14993402']
}
const keys = Object.keys({...stacks, ...notes}).sort()
assert.deepEqual(Object.keys(notes).sort(), Object.keys(chunks).sort())
assert.deepEqual(keys, fs.readdirSync('public/data').filter(f=>/^scan-.*\.json$/.test(f)).map(f=>f.slice(5,-5)).sort())
assert.deepEqual(keys, Object.keys(cards).filter(k=>cards[k].photos.some(p=>p[1]==='层')).sort())
let total = 0
for (const key of keys) {
  const scan = json('public/data/scan-'+key+'.json')
  const [first] = scan.axes
  const plates = cards[key].photos.filter(p=>p[1]==='层')
  assert.equal(plates.length, 1)
  const id = plates[0][0]
  const [title, creator, license, href, url] = credits[id]
  assert.ok(title.startsWith('CT · '+scan.id+' · '))
  assert.equal(creator, scan.credit)
  assert.equal(license, key === 'M11'?'CC BY-SA 4.0':'CC BY 4.0')
  assert.equal(scan.license, license)
  assert.equal(href, 'https://creativecommons.org/licenses/'+(key==='M11'?'by-sa':'by')+'/4.0/')
  assert.equal(url, 'https://doi.org/'+scan.doi)
  if (stacks[key]) {
    assert.deepEqual([...scan.shape, scan.stepMicrons, scan.doi], stacks[key])
    assert.equal(scan.axes.length, 3)
  } else {
    const {sample, start, files, window, archives} = chunks[key]
    assert.equal(scan.id, sample)
    assert.ok(window[1]>window[0])
    assert.ok(archives.length && archives.every(a=>a.endsWith('.zip')))
    assert.equal(first.positions[scan.focus], start)
    assert.equal(scan.axes.length, 1)
    assert.equal(scan.doi, '10.5281/zenodo.15684909')
    assert.equal(scan.stepMicrons, undefined)
    assert.equal(scan.shape[0], notes[key].frames)
    assert.equal(files.length, notes[key].frames)
    assert.ok(notes[key].paper[0].startsWith('https://'))
    for(const [i,[name,digest]] of files.entries()){
      assert.equal(Number(name.match(/Y_(\d+)\.tif$/)[1]),first.positions[i])
      assert.match(digest,/^[a-f0-9]{64}$/)
    }
  }
  const mid = scan.focus ?? Math.floor((first.images.length-1)/2)
  assert.equal(first.images[mid],fs.readFileSync('public/cabinet/'+id+'.webp','base64'))
  for(const [plane,axis] of scan.axes.entries()){
    const {images, positions} = axis
    assert.equal(images.length,positions.length)
    assert.ok(images.length>6 && positions.every((n,i)=>Number.isInteger(n) && n>=0 && (!i || n>positions[i-1])))
    if (stacks[key]) assert.ok(positions.at(-1)<scan.shape[plane])
    const [height,width] = scan.shape.filter((_,i)=>i!==plane)
    for (const encoded of images) {
      const img = sharp(Buffer.from(encoded,'base64'))
      const info = await img.metadata()
      assert.equal(info.format, 'webp')
      assert.ok(Math.abs(info.width/info.height-width/height)<0.005)
      assert.ok((await img.resize({width:10}).raw().toBuffer()).length)
      total++
    }
  }
}
assert.ok(total>=410)
console.log('OK ·',keys.length,'CT subjects ·',total,'sections, source labels and gallery images')
