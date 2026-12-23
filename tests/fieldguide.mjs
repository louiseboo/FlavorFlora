import assert from 'node:assert/strict'
import fs from 'node:fs'
import { openPlates } from '../scripts/fieldguide/plates.mjs'

const load = name => JSON.parse(fs.readFileSync(name + '.json', 'utf8'))
const read = table => load('public/data/' + table)
const size = d => Object.keys(d).length
const index = read('portraits')
const servings = read('helpings')
const old = read('plateCredits')
const herbarium = read('credits')
const packs = new Set()

for (const [name, prefix] of [['portraits','p'], ['helpings','r']]) {
  for (const { id, pack, meta } of openPlates('public', name)) {
    assert.equal(prefix, id[0])
    assert.equal(prefix, pack[0])
    packs.add(pack + '.bin')
    if (prefix === 'p') {
      const [kind, title, author, license, terms, src] = meta
      assert.match(kind, /^[wihgl]$/)
      assert.ok(title.trim() && author.trim(), id)
      assert.match(license, /^(?:CC0|Public domain|CC BY(?:-SA)? [1-4]\.[0-9](?: [a-z]+)?)$/)
      assert.equal(new URL(terms).protocol, 'https:')
      assert.equal(new URL(src).protocol, 'https:')
    } else {
      const [file, title, caption] = meta
      assert.match(file, /^\d+\.png$/)
      assert.ok(title.trim() && caption.trim(), id)
    }
  }
}
assert.deepEqual(new Set(fs.readdirSync('public/roll').filter(n => n.endsWith('.bin'))), packs)
const crops = new Set(read('crops').map(r => r[0]))
const flora = new Set(read('world').rows.map(r => r[1]))
const sea = new Set(read('sea').map(r => r[2]))
const labels = new Set([...crops, ...flora, ...sea])
const scanned = new Set()
for (const [name, [id, alias, mode]] of Object.entries(index.subjects)) {
  assert.ok(labels.has(name), name)
  assert.ok(['record','existing','synonym','group'].includes(mode))
  if (mode === 'synonym' || mode === 'group') assert.ok(alias && alias !== name, name)
  if (index.media[id]) scanned.add(id)
  else {
    assert.ok(old[id] || (id.startsWith('b') && herbarium[id.slice(1)]), name)
    const file = id.startsWith('b') ? 'botany/' + id.slice(1) : 'cabinet/' + id
    assert.ok(fs.existsSync('public/' + file + '.webp'), id)
  }
}
assert.equal(scanned.size, size(index.media))
for (const [hybrid, parents] of Object.entries(index.parents)) {
  assert.ok(labels.has(hybrid))
  for (const name of parents) assert.ok(index.subjects[name], name)
}
for (const [name, ids] of Object.entries(index.citations)) {
  assert.ok(labels.has(name))
  for (const n of ids) assert.match(n, /^\d+$/)
}
assert.ok(size(index.subjects) >= 28470)
const register = load('scripts/fieldguide/specimen-register')
const datasets = new Set()
for (const [id, [name, occurrence, collection, scientific, species]] of Object.entries(register.records)) {
  const [title, doi, terms] = register.datasets[collection]
  const media = index.media[id]
  datasets.add(collection)
  assert.equal(index.subjects[name][0], id)
  assert.equal(media[8], 'https://www.gbif.org/occurrence/' + occurrence)
  assert.ok(media[4].includes(scientific) && title && species, name)
  assert.match(doi, /^10\.\d+\//)
  assert.match(terms, /^https:\/\/creativecommons\.org\/(?:licenses\/by\/4\.0|publicdomain\/zero\/1\.0)\//)
  assert.ok(!index.citations[name], name)
  if (name.endsWith(' spp.')) {
    assert.equal(index.subjects[name][2], 'group')
    assert.equal(index.subjects[name][1], species)
    assert.ok(species.startsWith(name.split(' ')[0] + ' '))
  }
}
assert.equal(datasets.size, size(register.datasets))
assert.equal(index.subjects['Ammodytes spp.'][2], 'group')
assert.deepEqual(index.subjects['Polymnia sonchifolia'], [index.subjects['Smallanthus sonchifolius'][0], 'Smallanthus sonchifolius', 'synonym'])
assert.deepEqual(index.subjects['Corchorus aspleniifolius'],[index.subjects['Corchorus asplenifolius'][0],'Corchorus asplenifolius','synonym'])
assert.equal(index.subjects['Litopenaeus stylirostris'][1],'Penaeus stylirostris')
assert.equal(index.subjects['Onoclea pensylvanica'][1],'Matteuccia struthiopteris pensylvanica')
assert.deepEqual(index.parents['Citrus × lumia'],['Citrus maxima','Citrus medica'])
assert.deepEqual(index.parents['Allium × cornutum'],['Allium cepa','Allium pskemense','Allium roylei'])
const taxonomy = read('nomenclature')
assert.equal(taxonomy.records['Brassica carinata'][2][0], 'Mutarda carinata')
assert.equal(taxonomy.records['Mutarda carinata'][0], 'Accepted')
assert.ok(size(taxonomy.records) >= 26181)
const aquatic = read('aquatic')
for (const name of Object.keys(aquatic)) assert.ok(sea.has(name))
assert.equal(aquatic['Acipenser multiscutatus'][3], 'Acipenser schrenckii')
const names = read('otherNames')['Oreochromis niloticus']
assert.ok(names[2].includes('尼罗吴郭鱼'))
assert.ok(names[1].some(a => a[2] === '尼羅吳郭魚'))

const dossiers = read('dossiers')
const phyto = read('phytochem')
const natural = read('constituents')
const code = read('substances')
const b2 = read('aromatics')
const standard = read('gb')
const reverse = load('src/folios/related-aromas')
const entries = b2.entries
assert.equal(size(entries), 388)
assert.deepEqual(Object.keys(entries), standard.filter(row => row[2] === 'B.2').map(row => row[0]))
let links = 0
for (const [id, row] of Object.entries(entries)) {
  assert.equal(standard[row.index][0], id)
  assert.equal(standard[row.index][1], row.title)
  assert.ok(row.note.length > 12 && row.kind && row.term, id)
  for (const pointer of row.note.match(/N\d{3}/g) || []) assert.ok(entries[pointer])
  if (row.key) {
    const image = dossiers[row.key].photos[row.slide]
    assert.equal(image[0], row.id)
    assert.equal(image[2], row.caption)
    assert.deepEqual(reverse[row.key].find(r => r[1] === id), [row.index, id, row.title, row.kind])
    links++
  }
  if (row.id) {
    if (row.id.startsWith('u')) assert.ok(fs.existsSync('public/aromatics/' + row.id + '.webp'))
    else if (b2.media[row.id]) assert.deepEqual(b2.media[row.id], index.media[row.id])
    else assert.deepEqual(b2.credits[row.id], old[row.id] || herbarium[row.id.slice(1)])
    assert.ok(row.caption && (b2.media[row.id] || b2.credits[row.id]), id)
  } else if (row.art) assert.ok(['distillate', 'enzyme', 'wood'].includes(row.art))
  else assert.ok(b2.diagrams[b2.substances[id][0][1]], id)
}
assert.equal(Object.values(reverse).flat().length, links)
assert.equal(entries.N229.name, 'Pimpinella anisum')
assert.equal(entries.N005.name, 'Illicium verum')
assert.equal(entries.N106.kind, '辨名对照')
assert.equal(entries.N210.name, 'Sambucus nigra')
for(const n of ['N286','N377','N379']) assert.match(entries[n].title, /CO2\)提取物$/)
const path = /<path d="[MLCZQAHVmlczqahvetsST0-9., +\-]+"(?: (?:stroke|fill)="#[\da-fA-F]{6}"| stroke-width="[\d.]+"| stroke-dasharray="[\d., ]+")+\/>/g
for (const data of [natural, code, b2]) {
  for (const [id, [title, formula, weight, paths]] of Object.entries(data.diagrams)) {
    assert.ok(title && paths && Number(weight) > 0, id)
    assert.match(formula, /^[A-Z][\w+-]*$/)
    assert.equal(paths.replace(path, ''), '', 'invalid structure ' + id)
  }
}
for (const [key, list] of Object.entries(code.substances)) {
  assert.ok(!key.startsWith('N'), 'never assign a single structure to a natural extract')
  for (const [label, cid] of list) assert.ok(label && code.diagrams[cid], key)
}
for (const url of Object.values(code.links)) assert.equal(new URL(url).origin, 'https://www.femaflavor.org')
assert.equal(code.substances.S0091[0][1], 3314)
assert.equal(code.diagrams[3314][1], 'C10H12O2')
assert.equal(code.substances.S0012.length, 3)
assert.equal(code.substances.E330[0][1], 311)
assert.ok(code.links.N001 && !code.substances.N001)
assert.deepEqual(natural.entries, load('scripts/fieldguide/associations'))
const medicine = load('src/folios/lookup').bySource.med
assert.equal(size(medicine), 106)
assert.deepEqual(Object.values(medicine).filter(key => !natural.entries[key]).sort(), ['M8','M80'])
assert.ok(size(natural.diagrams) >= 347 && size(natural.entries) >= 919)
assert.ok(natural.entries.M76.includes('2,5-二甲基吡嗪'))
for (const [key, list] of Object.entries(natural.entries)) {
  assert.equal(new Set(list).size, list.length)
  for (const name of list) {
    assert.ok(dossiers[key].chem.includes(name), key + ' ' + name)
    assert.ok(natural.diagrams[natural.names[name]], name)
  }
}
for (const groups of Object.values(phyto.parts)) {
  for (const [part, rows] of groups) {
    assert.ok(part && rows.length)
    for (const [name, refs] of rows) {
      assert.ok(natural.diagrams[natural.names[phyto.compounds[name]]], name)
      assert.doesNotMatch(refs, /[<>@]/)
    }
  }
}
assert.ok(phyto.parts['Coriandrum sativum'].some(([organ, list]) =>
  organ === '叶' && list.some(([name]) => phyto.compounds[name] === '癸醛')))

const food = read('food').rows
const sources = load('src/folios/lookup').bySource
const mappedUS = new Map(Object.entries(sources.food))
for (const [uid] of read('composition').rows) {
  const key = sources.composition[uid]
  if (uid.startsWith('F')) {
    assert.ok(key && dossiers[key], uid)
    mappedUS.set(uid, key)
  }
}
for (const [id,, group] of food) {
  if ([3, 16, 17, 18, 19, 22].includes(group))
    assert.ok(dossiers[sources.food[id]], id)
}
for (const [uid,, group] of read('composition').rows) {
  if (uid.startsWith('J') && (group <= 8 || group === 16))
    assert.ok(dossiers[sources.composition[uid]], uid)
}

const samples = new Map()
const sampleIDs = new Set()
const usSamples = food.map(r=>[String(r[0]),r[1],r[3]])
  .concat(read('composition').rows.filter(r=>r[0].startsWith('F')).map(r=>[r[0],r[3],r[5][0]]))
for(const sample of usSamples){
  const [uid,title]=sample
  const fdc=Number(uid.replace(/^F/,''))
  assert.ok(fdc>0&&!sampleIDs.has(fdc),uid)
  sampleIDs.add(fdc)
  const norm=title.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join(' ')
  assert.ok(norm)
  if(!samples.has(norm))samples.set(norm,[])
  samples.get(norm).push(sample)
}
const matched=load('src/folios/matched')
const grouped=[...samples.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).filter(([key,records])=>records.length>1)
assert.deepEqual(matched,grouped.map(([,records])=>[records[0][1]===records[1][1]?'exact':'similar',...records]))
const same=matched.filter(([rule])=>rule==='exact')
assert.equal(matched.length,99)
for (const [, left, right] of matched) {
  const key = mappedUS.get(left[0])
  assert.ok(key, left[0])
  assert.equal(mappedUS.get(right[0]), key, right[0])
  const ids = dossiers[key].samples.map(([, id]) => id)
  assert.ok(ids.includes(left[0]) && ids.includes(right[0]), key)
}
assert.equal(sampleIDs.size,8217)
assert.equal(same.length,95)
assert.equal(same.filter(([,a,b])=>a[2]!==b[2]).length,76)
const weights = read('measures')
assert.equal(size(weights), food.length)
for (const [id] of food) {
  const [water, choices] = weights[id]
  assert.ok(Number.isFinite(water) && water >= 0 && water <= 100)
  for (const [num, unit, grams] of choices) assert.ok(num > 0 && unit && grams > 0, id)
}
assert.deepEqual(weights[170921], [7.3, [[1,'tsp',0.6],[1,'tbsp',1.8]]])
assert.equal(weights[170922][1][0][2], 1.8)
const used = new Set()
for (const [id, [description, number, rev, images]] of Object.entries(servings.samples)) {
  assert.ok(weights[id] && description && images.length)
  assert.match(number, /^\d{8}$/)
  assert.ok(['8','14','20'].includes(rev))
  for (const image of images) {
    assert.ok(servings.media[image])
    used.add(image)
  }
}
assert.equal(size(servings.media), used.size)
assert.equal(servings.samples[169997][3].length, 3)
assert.equal(servings.samples[170921], undefined)
console.log('Field guide:', size(index.subjects), 'illustrated labels,', packs.size, 'packs,',
  size(phyto.parts), 'plant assays,', size(code.substances), 'structure references,',
  size(weights), 'USDA samples,', used.size, 'portion photographs,', size(entries), 'natural flavour notes')
