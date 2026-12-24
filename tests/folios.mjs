import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { createServer } from 'vite'
import sharp from 'sharp'

const json = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const book = json('public/data/dossiers.json')
const media = json('public/data/plateCredits.json')
const slides = json('public/data/fieldMedia.json')
const records = json('src/folios/lookup.json')
const search = json('src/folios/search.json')
const namedParts = json('src/folios/part-names.json')
const spiceSearch = json('src/folios/spice-samples.json')
const spiceWords = json('src/folios/us-reference.json').numbers
const spiceTable = json('public/data/food.json')
const specificRows = new Set()
for (const [key, rows] of Object.entries(spiceSearch)) {
  for (const [uid, original, title, photo, ndb] of rows) {
    const sample = book[key].samples.find(([type,id]) => type==='food' && id===String(uid))
    assert.equal(sample[2],title)
    assert.equal(sample[3],original)
    assert.equal(spiceWords[uid],ndb)
    assert.equal(records.thumbnail.food[uid] || book[key].photos[0][0], photo)
    assert.ok(!specificRows.has(uid))
    specificRows.add(uid)
  }
}
for (const [uid,,cat] of spiceTable.rows) {
  if (spiceTable.categories[cat]==='Spices and Herbs') assert.ok(specificRows.has(uid),String(uid))
}
for (const [key, variants] of Object.entries(namedParts)) {
  for (const [title, names, ids, source] of variants) {
    assert.ok(title && names.length && ids.length)
    for (const image of ids) assert.ok(book[key].photos.some(row => row[0]===image),image)
    if (source) {
      const [tab,uid] = source.split('/')
      assert.equal(records.bySource[tab][uid],key)
    }
  }
}
for (const [tab, uid, word] of [
  ['composition','J17063','黑胡椒粉'], ['composition','J17064','白胡椒粉'],
  ['composition','J17065','分碗'], ['food','170933','白胡椒粉'], ['food','170920','芹菜籽。'],
  ['food','171322','莳萝调味'], ['food','170416','鲜平叶欧芹'], ['food','170930','干欧芹']
]) {
  const key = records.bySource[tab][uid]
  const [,,caption] = book[key].photos.find(row => row[0]===records.thumbnail[tab][uid])
  assert.ok(caption.includes(word),uid + ' ' + caption)
}
for (const address of Object.keys(json('src/folios/sample-captions.json'))) {
  const [tab,uid] = address.split('/')
  assert.ok(records.bySource[tab][uid],address)
}

const institutePages = json('scripts/folios/specimen-editions.json')
const maff = json('scripts/folios/maff-images.json')
assert.equal(maff.terms,'https://www.maff.go.jp/j/use/link.html')
assert.equal(maff.license,'https://www.digital.go.jp/resources/open_data/public_data_license_v1.0')
assert.equal(Object.keys(maff.images).length,1)
for(const [id,entry] of Object.entries(maff.images)){
  assert.equal(new URL(entry.source).hostname,'www.maff.go.jp')
  assert.equal(new URL(entry.download).hostname,'www.maff.go.jp')
  assert.match(entry.author,/農林水産省/)
  assert.match(entry.original,/^[a-f0-9]{64}$/)
  assert.equal(createHash('sha256').update(fs.readFileSync('public/cabinet/'+id+'.webp')).digest('hex'),entry.asset)
  assert.deepEqual(media[id],[entry.title,entry.author,'CC BY 4.0','https://creativecommons.org/licenses/by/4.0/',entry.source])
  assert.ok(Object.values(book).some(t=>t.photos.some(p=>p[0]===id)))
}
const agriculture = json('scripts/folios/moa-images.json')
assert.equal(agriculture.terms, 'https://kmweb.moa.gov.tw/ws.php?id=260')
assert.equal(agriculture.license,'https://creativecommons.org/licenses/by/4.0/')
assert.ok(Object.keys(agriculture.images).length === 5)
for(const [id,entry] of Object.entries(agriculture.images)){
  const source=new URL(entry.source)
  assert.equal(source.hostname,'kmweb.moa.gov.tw')
  assert.match(source.hash,/^#page=[1-9]\d*$/)
  assert.match(entry.author,/農業知識入口網/)
  assert.ok(entry.xref > 0)
  assert.ok(entry.dimensions.every(n=>n>60))
  for(const hash of [entry.document,entry.original])assert.match(hash,/^[a-f0-9]{64}$/)
  assert.equal(createHash('sha256').update(fs.readFileSync('public/cabinet/'+id+'.webp')).digest('hex'),entry.asset)
  assert.deepEqual(media[id],[entry.title,entry.author,'CC BY 4.0',agriculture.license,entry.source])
  assert.ok(Object.values(book).some(t=>t.photos.some(p=>p[0]===id)))
}
const guideImages = json('scripts/folios/guide-photos.json')
assert.equal(guideImages.agency, '衛生福利部中醫藥司')
assert.equal(guideImages.terms, 'https://www.mohw.gov.tw/www/cp-81-155-1.html')
assert.equal(guideImages.site, 'https://dep.mohw.gov.tw/DOcMAP/cp-7592-87320-108.html')
assert.equal(guideImages.volumes[1].url, 'https://www.mohw.gov.tw/dl-101540-51a2f507-9f42-483e-9d22-dc1f823536a5.html')
assert.equal(guideImages.volumes[2].url, 'https://www.mohw.gov.tw/dl-101542-ae6386c1-92d9-46a7-b935-6b4d1fda9959.html')
const plates = Object.entries(guideImages.plates)
assert.equal(plates.length, 54)
assert.equal(new Set(plates.map(([,image])=>image.key)).size, 37)
assert.equal(new Set(plates.map(([,image])=>image.sha256)).size, plates.length)
for (const [id,image] of plates) {
  assert.equal(id, 'tw'+image.part+'p'+image.page+'x'+image.xref)
  assert.match(image.sha256, /^[0-9a-f]{64}$/)
  assert.ok(image.page>0 && image.page<=[0,76,85][image.part])
  assert.ok(book[image.key].photos.some(([photo])=>photo===id),id)
  assert.ok(media[id])
}
const researchImages = new Map()
for (const [code, source] of Object.entries(institutePages)) {
  assert.match(source.sha256, /^[a-f0-9]{64}$/)
  assert.equal(source.source, 'https://qatcm.nricm.edu.tw/images/uploads/qatcm/' + code + '.pdf')
  for (const [id, page] of Object.entries(source.plates)) {
    assert.match(id, /^q[0-9]{3}[ab]?[dbmp][0-9]$/)
    assert.equal(researchImages.has(id), false)
    researchImages.set(id, source.source + '#page=' + page)
  }
}
const seedMounts = json('scripts/folios/seed-mounts.json')
const dimensions = json('src/folios/seed-size.json')
assert.ok(Object.keys(seedMounts).length >= 93)
assert.ok(Object.keys(dimensions).length >= 36)
for (const [accession, [key, id, length, width]] of Object.entries(dimensions)) {
  const source = seedMounts[id]
  assert.equal(accession, source.accession)
  assert.ok(source.subjects.includes(key) && book[key])
  assert.deepEqual([length, width], source.mm)
  assert.ok(width > 0 && length >= width && length <= (source.collection === '15111063' ? 16 : 8))
}
const series = json('src/folios/seed-views.json')
assert.ok(Object.keys(series).length >= 27)
assert.deepEqual(new Set(Object.values(series).flat()),new Set(Object.keys(seedMounts).filter(id=>/^k[tg]/.test(id))))
for(const [code,views] of Object.entries(series)){
  assert.ok(views.length && new Set(views.map(id=>id.slice(0,2))).size===views.length)
  for(const id of views){
    assert.equal(seedMounts[id].accession,code)
    assert.deepEqual(seedMounts[id].subjects,[dimensions[code][0]])
  }
}
const observations = json('src/folios/observations.json')
const moreObservations = json('src/folios/more-observations.json')
for(const key of Object.keys(moreObservations)) assert.ok(observations[key],key)
assert.ok(moreObservations.C88.harvest && moreObservations.C79.grind)
assert.ok(Object.keys(observations).length>=25)
for (const key of Object.keys(observations)) assert.ok(book[key], key)
const { bySource, spices, common } = records
const set = (xs) => new Set(xs)
const web = (s) => assert.equal(new URL(s).protocol, 'https:', s)
const original = globalThis.fetch
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
try {
  globalThis.fetch = async (path) => {
    assert.match(path, /^\.\/data\/[a-zA-Z]+\.json$/)
    return new Response(fs.readFileSync('public/' + path.slice(2)))
  }
  const { data, recordHtml, recordByUid, recordPath, collate, inlineRecord } =
    await server.ssrLoadModule('/src/atlas.js')
  const { loadFolios, folioHtml, labels, viewer, medium, findImage } =
    await server.ssrLoadModule('/src/reader.js')
  const {
    volume, cardBody, nutrientTopics, canExplore, seedWarning, studyLabel,
    sourceUid,
    fromSource,
    picturePath,
    sourcePhoto,
    overlapCounts, markets, overlap, mainlandLinks, regionalMatches,
    searchFields,
    matchesRecord, revisedTopic,
  } = await server.ssrLoadModule('/src/folios.js')
  const { startingPair, readingTable, partner, sameTitle, compareValues } = await server.ssrLoadModule('/src/readings.js')
  assert.deepEqual(compareValues(
    [0, 1.2, '-', 'Tr', '(0)', '—', null, '', 3, 1],
    ['0', '1.20', 0, 'Tr', 0, null, null, '', 3.001, '2']
  ),['same','same','unknown','unknown','unknown','unknown','unknown','unknown','different','different'])
  const {peerPlates,nameNotesByKey,nameContrast} = await server.ssrLoadModule('/src/kinship.js')
  const {nameMatch,regionRows,readRegions,regionAddress} = await server.ssrLoadModule('/src/regional-names.js')
  assert.equal(nutrientTopics,new Set(['food','composition','local'].flatMap(t=>Object.values(records.bySource[t]))).size)
  const coverContext = json('src/folios/cover-context.json')
  const uniqueCovers = new Map()
  for (const p of volume.values()) {
    const digest=createHash('sha256').update(fs.readFileSync('public/'+picturePath(p.cover))).digest('hex')
    assert.ok(!uniqueCovers.has(digest),`duplicate covers ${p.key} ${uniqueCovers.get(digest)}`)
    uniqueCovers.set(digest,p.key)
  }
  for (const [key,[photo,label]] of Object.entries(coverContext)) {
    const p=volume.get(key)
    assert.equal(p.cover,photo,key)
    assert.ok(label.length>=2 && label.length<=12 && cardBody(p,true).includes(label),key)
  }
  assert.match(cardBody(volume.get('K395'),true),/棕榈仁油/)
  assert.match(cardBody(volume.get('K397'),true),/液态酱油/)
  const previousTopics = json('src/folios/previous.json')
  for(const [key,sets] of Object.entries(previousTopics)){
    assert.ok(volume.has(key))
    for(const [tab,rows] of Object.entries(sets))for(const [uid,current] of Object.entries(rows)){
      assert.equal(revisedTopic(key,tab,uid),current)
      assert.ok(!matchesRecord(key,tab,uid))
      assert.ok(matchesRecord(current,tab,uid))
    }
  }
  assert.equal(revisedTopic('C79','food','171034'),null)
  const enTitles=new Map(), zhTitles=new Map()
  for (const p of volume.values()) {
    assert.ok(!zhTitles.has(p.name),'duplicate heading '+p.name)
    zhTitles.set(p.name,p)
    if (!p.en) continue
    const title=p.en.normalize('NFKC').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,'')
    if(enTitles.has(title)){
      const other=enTitles.get(title)
      assert.ok(nameNotesByKey.get(p.key)?.topics.includes(other),`review both English names ${other.key} / ${p.key} · ${title}`)
    }
    enTitles.set(title,p)
  }
  for (const [id,{topics}] of nameNotesByKey) {
    const html=nameContrast(volume.get(id),book)
    for(const t of topics)assert.equal(html.includes('data-act="folio:'+t.key+'"'),t.key!==id)
  }
  assert.ok(nameNotesByKey.size>=30)
  // A source-specific formula is only attached to its own Japanese sample.
  const {portionGuide} = await server.ssrLoadModule('/src/portion-guide.js')
  assert.equal(portionGuide('B861', undefined), '')
  assert.ok(!bySource.composition.J15081)
  assert.ok(!bySource.composition.J15136)
  for (const [key, card] of Object.entries(book)) {
    const portions = portionGuide(key, card.samples)
    if (!portions) continue
    for (const [i, [tab, uid]] of (card.samples||[]).entries()) {
      const link = 'data-act="sample:'+key+':'+i+'"'
      const view = portionGuide(key,card.samples,tab,uid)
      if (!portions.includes(link)) {assert.equal(view,'');continue}
      assert.equal(tab, 'composition')
      assert.ok(uid.startsWith('J'))
      assert.ok(view.includes('aria-current="true"') && !view.includes(link))
    }
  }
  const ingredientView = (k,id,t='composition')=>portionGuide(k,book[k].samples,t,id)
  const jellyBeanViews = ingredientView('B981','J15108')
  assert.match(jellyBeanViews,/糖衣的投料/)
  assert.match(jellyBeanViews,/成品重量比 5 ∶ 6/)
  assert.match(jellyBeanViews,/阿拉伯胶 少量/)
  assert.match(jellyBeanViews,/条状琼脂 9 份/)
  assert.doesNotMatch(jellyBeanViews,/少量 份|这块饼|NaN/)
  assert.equal(ingredientView('B981','167991','food'),'')
  assert.match(ingredientView('B978','J15109'), /上白糖约占 100%/)
  assert.match(ingredientView('B830','J15110'), /水饴约占 45%/)
  assert.ok(!volume.has('B347'))
  assert.equal(ingredientView('B935','J15142'),'')
  const state=readRegions('#regions/names?q=FDC+170921')
  assert.equal(regionAddress(state),'#regions/names?q=FDC+170921')
  assert.equal(readRegions('#regions/names?market=unlisted').market,'')
  assert.ok(nameMatch(volume.get('C79'),book.C79.samples,state.q))
  assert.ok(nameMatch(volume.get('C79'),book.C79.samples,'美国 coriander dried'))
  assert.ok(!nameMatch(volume.get('C79'),book.C79.samples,'美国 芫荽籽 dried'))
  for (const p of volume.values()) if(overlap(p.key)){
    const html=regionRows([p],key=>book[key].samples,'')
    assert.ok(html.includes('FDC '),p.key)
    for(const [j,[t,id]] of book[p.key].samples.entries()){
      if(t==='composition'&&id.startsWith('J'))continue
      assert.ok(html.includes('data-act="sample:'+p.key+':'+j+'"'),p.key+' '+t+' '+id)
    }
    for (const [id] of mainlandLinks(p.key))assert.ok(html.includes('/foodinfo/'+id+'.html'))
  }
  assert.equal(bySource.composition.J14006,'B104')
  // No retired animal sample can redirect to another food.
  assert.equal(revisedTopic('K94','food','170079'),'R170')
  for (const id of ['175121','173672','171994']) {
    assert.equal(bySource.food[id],undefined)
    assert.equal(revisedTopic('K381','food',id),null)
  }
  for (const id of ['J10003','J10008','J10458']) assert.ok(!bySource.composition[id])
  const japaneseRows = json('public/data/composition.json').rows.filter(row => row[0].startsWith('J'))
  for (const [id, name, , raw] of japaneseRows) {
    const key = bySource.composition[id]
    if (!key) continue
    const row = book[key].samples.find(([tab, ref]) => tab === 'composition' && ref === id)
    assert.deepEqual(row.slice(2,4), [name,raw], key + ' ' + id)
  }
  // Verify source-specific vegetable samples independently, including the label.
  const localRows = json('public/data/local.json')
  assert.ok(!localRows.some(r=>['肉类','鱼贝类','蛋类','乳品类'].includes(r[2])))
  assert.ok(!japaneseRows.some(r=>[9,10,11,12].includes(r[2])))
  for (const [tab, rows, group] of [['local',localRows,'蔬菜类'], ['composition',japaneseRows,5]]) {
    const vegetables=rows.filter(r=>r[2]===group)
    assert.ok(vegetables.length>250)
    for (const [id,label] of vegetables) {
      const card=book[bySource[tab][id]]
      assert.ok(card?.photos.length>=2,tab+'/'+id)
      assert.equal(card.samples.find(s=>s[0]===tab&&s[1]===id)[2],label)
    }
  }
  assert.equal(book.B781.caution,'husk')
  assert.ok(book.B781.literature.some(([,url])=>url.includes('nhc.gov.cn/')))
  assert.ok(!volume.get('B781').groups.includes('药食同源'))
  for (const key of ['B627','B628','B767','B761','B778','B779','T36']) {
    assert.ok(!book[key] && !volume.has(key),key)
  }
  assert.ok(book.B104.samples.some(r=>r[0]==='food'))
  assert.ok(book.B104.samples.some(r=>r[0]==='local'))
  // Match names in context. A species split must not break a saved sample URL.
  const { sampleNote, originGuide, originExample, exampleSample, exampleTab } = await server.ssrLoadModule('/src/origin-checks.js')
  const reviews = json('src/folios/species-cases.json')
  const seenReviews = new Set()
  for (const [i, [title, type, explanation, rows, other]] of reviews.entries()) {
    assert.ok(title && type && explanation.length > 24 && reviews[i][5]?.trim())
    const choices = originExample(i, volume)
    if (other) assert.ok(choices.includes('data-act="folio:' + other + '"'))
    for (const [id, name, raw] of rows) {
      assert.ok(!seenReviews.has(id), id)
      seenReviews.add(id)
      assert.ok(exampleSample(id))
      const card = book[bySource.food[id]]
      assert.ok(card.samples.some(([t, uid, , text]) => t === 'food' && uid === id && raw === text), id)
      assert.ok(choices.includes('data-act="evidence:' + id + '"') && choices.includes(name))
      assert.ok(sampleNote('food', id).includes(explanation))
      assert.equal(sampleNote('local', id), '')
      assert.ok(originGuide(volume, 'ＦＤＣ：' + id).includes('data-act="evidence:' + id + '"'))
    }
  }
  const comparisons = json('src/folios/case-links.json')
  const mainlandNames = new Map(Object.values(json('src/folios/mainland.json')).flat())
  const indices = new Map(reviews.map((entry, i) => [entry[3][0][0], i]))
  for (const [first, parallels] of Object.entries(comparisons)) {
    assert.ok(indices.has(first))
    const choices = originExample(indices.get(first), volume)
    for (const [tab, id, title, sourceName] of parallels) {
      if (tab === 'mainland') {
        assert.equal(mainlandNames.get(Number(id)), title)
        assert.ok(choices.includes('/foodinfo/' + id + '.html'))
        continue
      }
      assert.equal(exampleTab(id), tab)
      assert.equal(sampleNote('food', id), '')
      const card = book[bySource[tab][id]]
      const sample = card.samples.find(([t, uid]) => t === tab && uid === id)
      assert.equal(sample[2], title)
      if (sourceName) assert.ok(sample[3].includes(sourceName))
      assert.ok(sampleNote(tab, id).includes(reviews[indices.get(first)][2]))
      assert.ok(choices.includes('data-act="evidence:' + id + '"'))
      assert.ok(originGuide(volume, id).includes('data-act="evidence:' + id + '"'))
    }
  }
  assert.equal(exampleTab('constructor'), undefined)
  for (const id of ['J06130', 'J06131']) {
    assert.equal(bySource.composition[id], 'T141')
    assert.equal(revisedTopic('T135', 'composition', id), 'T141')
    assert.ok(book.T141.samples.some(([,uid,title,raw]) => uid === id && title === '萝卜叶' && raw.includes(' 葉 ')))
    assert.ok(!book.T135.samples.some(([,uid]) => uid === id))
  }
  assert.equal(bySource.composition.J06132, 'T135')
  for (const [term,ids] of [
    ['香菜',['169997','170921','170922']],
    ['调制辣根',['173472','171831']],
    ['蒲公英',['169226','169227']],
  ]) for (const id of ids) assert.ok(originGuide(volume,term).includes('data-act="evidence:'+id+'"'),term+' '+id)
  for (const id of ['F2747668','J0416301','J10265']) assert.ok(!exampleSample(id))
  assert.ok(originGuide(volume, 'Spices, coriander leaf, dried').includes('data-act="evidence:170921"'))
  assert.ok(originGuide(volume, '芫荽').includes('data-act="evidence:E4000101"'))
  const us = json('public/data/food.json')
  const usHerbs = us.rows.filter(row => us.categories[row[2]] === 'Spices and Herbs')
  assert.equal(usHerbs.length, 63)
  assert.equal(usHerbs.filter(row => row[1].startsWith('Spices,')).length, 42)
  for (const [uid] of usHerbs) {
    assert.ok(seenReviews.has(String(uid)), 'spice comparison ' + uid)
    // The USDA poppy seed entry is available as an archive record only.
    assert.equal(spices.includes(bySource.food[uid]), uid !== 171330, 'spice attachment ' + uid)
    if(uid === 171330) assert.equal(book[bySource.food[uid]].caution, 'archive')
  }
  assert.equal(set(reviews.map(r => r[5])).size, 5)
  assert.ok(reviews.every(r => r[5] && r.length === 6))
  for (const [term, ids] of [
    ['粉姜', ['E1900102', 'P0102001', '170926', '172231']],
    ['NDB 02012', ['170921', '170922']],
    ['青豆', ['170419', '170010', '169961']],
  ]) for (const uid of ids) {
    assert.ok(originGuide(volume, term).includes('data-act="evidence:' + uid + '"'), term)
  }
  for (const [tab, uid, prev, dest] of [
    ['food','170919','X62','C85'], ['food','171320','F27','C76'],
    ['composition','J17091','F54','F50']
  ]) assert.equal(revisedTopic(prev,tab,uid),dest)
  const infant = us.rows.filter(row => us.categories[row[2]] === 'Baby Foods')
  assert.equal(infant.length,91)
  for(const [uid, title,, kcal] of infant) {
    const topic=bySource.food[uid], entry=book[topic]
    assert.ok(entry && entry.photos.length>=2, 'baby food ' + uid)
    const sample = entry.samples.find(([t,id])=>t==='food' && String(uid)===id)
    assert.ok(sample && sample[2] && sample[3]===title && sample[4], uid)
    assert.equal(Number(sample[5]),Number(kcal),uid)
    if(!['B371','B449'].includes(topic))
      assert.ok(['babyFood','babyJuice','babyCereal','infant','rehydration'].includes(entry.caution),topic)
  }
  for (const id of ['B659','B660','B661']) assert.equal(book[id].caution,'babyJuice')
  const beverages = us.rows.filter(row => us.categories[row[2]] === 'Beverages')
  assert.equal(beverages.length, 291)
  for (const [id] of beverages) assert.ok(bySource.food[id], String(id))
  for (const [id, old, now] of [['O0100301','X84','B452'],['O0101001','S7','B450']]) {
    assert.equal(bySource.local[id], now)
    assert.equal(revisedTopic(old, 'local', id), now)
    assert.ok(!book[old].samples.some(([t, uid]) => t === 'local' && uid === id))
  }
  assert.deepEqual(mainlandLinks('X84'), [[704, '橙']])
  for (const id of [1370,1371,1576,1577]) assert.ok(mainlandLinks('B452').some(([i]) => i === id))
  assert.equal(exampleSample('constructor'), false)
  assert.equal(sampleNote('food', 'constructor'), '')
  assert.ok(originGuide(volume, '蒲公英').includes('data-act="evidence:169226"'))
  for (const [id, old, current] of [
    ['169226','M74','B463'],['169227','M74','B463'],['169351','M74','B463'],
    ['170497','C73','C20'],['170006','C66','C65'],['168155','C29','C315'],
    ['170186','R262','B464'],['169913','M53','B465'],['169943','R222','B466'],
    ['167640','K212','B467'],['169799','K212','B467'],['170592','R260','B468'],
    ['168195','C28','B469'],
    ['168212','S7','B40'],['169044','X84','B452'],
    ['169088','R215','B470'],['171712','R215','B471'],['171713','R215','B471'],
    ['172445','C87','B478'],['172444','C87','B480'],['174273','C87','B480'],
    ['174274','C87','B480'],['174275','C87','B480']
  ]) {
    assert.equal(bySource.food[id], current)
    assert.equal(revisedTopic(old, 'food', id), current)
    assert.ok(!book[old].samples?.some(([t, uid]) => t === 'food' && uid === id))
    assert.equal(book[current].samples.filter(([t, uid]) => t === 'food' && uid === id).length, 1)
  }
  assert.equal(book.B480.samples.length, 14)
  for (const [tab, ids] of Object.entries({
    local: ['H1120101', 'H1120102'],
    composition: ['F1104705','F1104766','J04082','J04096','J04029','J04030','J04109','J04110']
  })) {
    for (const id of ids) {
      assert.equal(bySource[tab][id], 'B480')
      assert.equal(revisedTopic('C87', tab, id), 'B480')
      assert.ok(!book.C87.samples.some(([t, uid]) => t === tab && uid === id))
      assert.equal(book.B480.samples.filter(([t, uid]) => t === tab && uid === id).length, 1)
    }
  }
  assert.equal(book.C228.caution, 'locust')
  const jelly = 'o5ebfccf5540d9'
  const [, , zooms] = json('src/folios/closeups.json')[jelly]
  for (const [id, focus] of [['B472','leaf'],['B481','seed']]) {
    assert.ok(book[id].photos.some(([image]) => image === jelly))
    assert.equal(zooms[focus].at(-1), id)
  }
  assert.equal(volume.get('B463').medIndex, null)
  assert.equal(volume.get('B465').medIndex, null)
  assert.equal(bySource.food['169808'], 'B467')
  assert.ok(sampleNote('food', '168572').includes('样本物种待核'))
  for(const id of ['O0700401','O0700301','O0900301'])assert.ok(!bySource.local[id])
  assert.ok(!bySource.composition.J13007)
  for(const id of ['171877','171880','174119'])assert.ok(!bySource.food[id])
  for (const id of ['173183','174827']) {
    assert.equal(bySource.food[id], 'B365')
    assert.equal(book.B365.samples.filter(r => r[0] === 'food' && r[1] === id).length, 1)
  }
  const { pantryHits } = await server.ssrLoadModule('/src/pantry.js')
  const { illustrations, references, drawStudy } =
    await server.ssrLoadModule('/src/studies.js')
  const { ingredients, materials } =
    await server.ssrLoadModule('/src/materials.js')
  const { sourceLayers, sourcePlates } = await server.ssrLoadModule('/src/source-plates.js')
  const { microscopeRoles } = await server.ssrLoadModule('/src/microscope.js')
  const { comparisonDeck, choosePair, selectInStudy, nextInStudy, pairQuery, readPair } =
    await server.ssrLoadModule('/src/shape-room.js')
  const { lenses, matchingPlate, readPlateAddress, plateAddress } =
    await server.ssrLoadModule('/src/lens.js')
  const { shown, stopsFor } = await server.ssrLoadModule('/src/sights.js')
  const { detailFor } = await server.ssrLoadModule('/src/closeups.js')
  const { arrangeForms, referencePages, linkedPlates } = await server.ssrLoadModule('/src/form-sheet.js')
  // Book spreads and accession photographs have independent measurements.
  const { nutletEntry, nutletCatalog } = await server.ssrLoadModule('/src/nutlets.js')
  const { silhouettes } = await server.ssrLoadModule('/src/nutlet-drawing.js')
  const seeds = json('src/folios/nutlets.json')
  assert.deepEqual(seeds[92].slice(3,7), [0.92,0.69,'0.011','0.011'])
  assert.deepEqual(seeds[110].slice(3,5), [1.73,1.77])
  assert.equal(nutletEntry('M8'), '')
  assert.match(nutletEntry('C79'), /芫荽果·丽江/)
  assert.match(nutletEntry('C52'), /31\.6 mm/)
  assert.match(nutletEntry('M43'), /Hovenia dulcis/)
  assert.match(nutletCatalog([volume.get('C52')]), /31\.6 mm/)
  assert.equal(nutletCatalog([volume.get('M5')]), '')
  assert.match(nutletEntry('T122'), /紫苏籽/)
  assert.ok(Object.keys(seeds).length >= 9)
  for (const [id, [k, label, sci, length, width]] of Object.entries(seeds)) {
    assert.ok(label && sci && length>0 && length<=2 && width>0 && width<=2 && volume.has(k), id)
    assert.ok(nutletEntry(k).includes('value="'+id+'"'), k)
    assert.ok(linkedPlates(k,book[k].literature).includes('Dir=993&amp;start='+id+'"'),k)
    for (const next of Object.keys(seeds)) {
      if (id===next) continue
      for (const close of [false,true]) {
        const drawing = silhouettes('pair',[id,next],[seeds[id],seeds[next]],close)
        assert.doesNotMatch(drawing,/undefined|NaN|Infinity|<image/i,id)
        assert.equal(drawing.includes('>mm<'),!close)
        assert.equal(new Set(Array.from(drawing.matchAll(/ id="([^"]+)"/g), m=>m[1])).size,4)
        if (!close) assert.ok(drawing.includes('scale('+width*86/100+' '+length*86/100+')'),id)
      }
    }
  }
  const specimens = json('src/folios/measurements.json')
  const scales = {...seeds,...specimens}
  assert.ok(Object.keys(specimens).length>=130)
  assert.deepEqual(specimens[81405].slice(2,6),['Piper longum',34,7.4,'Compound fruit'])
  assert.deepEqual(specimens[84327].slice(2,6),['Piper longum',2.4,1.7,'Fruit'])
  assert.deepEqual(specimens[84198].slice(2,7),['Hovenia dulcis',5,4.7,'Seed','MI_09502'])
  assert.deepEqual(specimens[82215].slice(2,5),['Coriandrum sativum',3.2,2.7])
  const codes=new Set()
  for(const [id,row] of Object.entries(specimens)){
    const [k,label,sci,len,wid,part,plate,note,shape,peer]=row
    assert.match(id,/^\d{5}$/)
    assert.ok(volume.has(k) && label && sci && note.length>10 && part && shape,id)
    assert.ok(len>0 && wid>0 && Math.max(len,wid)<=100,id)
    assert.match(plate,/^MI_\d{5}[a-z]?$/)
    assert.ok(!codes.has(plate) && scales[peer] && id!==peer,id)
    codes.add(plate)
    const links=linkedPlates(k,book[k].literature)
    assert.ok(links.includes('https://p-atlas.app.rug.nl/item/Photo/'+id+'"') && links.includes(plate),id)
    for(const close of [true,false]) {
      const drawing=silhouettes('card',[id,peer],[row,scales[peer]],close)
      assert.doesNotMatch(drawing,/NaN|undefined|Infinity|<image/i,id)
      assert.equal(drawing.includes('>mm<'),!close,id)
      const dims=[...drawing.matchAll(/<g data-print="\d+" transform="translate\(([^)]+)\) scale\(([^)]+)\)"/g)]
      assert.equal(dims.length,2,id)
      const [first,second]=dims.map(([,pos,scale],i)=>{
        const [x,y]=pos.split(' ').map(Number), [w,h]=scale.split(' ').map(Number)
        assert.ok(w>0&&h>0 && x>0&&y>0 && x+w*100<=440&&y+h*100<=196,id)
        const entry=i?scales[peer]:row
        assert.ok(Math.abs(h/entry[3] - w/entry[4])<1e-8,id)
        return h/entry[3]
      })
      if(!close) assert.ok(Math.abs(first-second)<1e-8,id)
    }
  }
  const monographs = json('src/folios/monographs.json')
  assert.ok(Object.keys(monographs).length >= 69)
  for (const [key, [title, pages]] of Object.entries(monographs)) {
    assert.ok(volume.has(key) && title && pages.length, key)
    const target=book[key].literature.filter(([,url])=>url.startsWith('https://www.cmro.gov.hk/files/hkcmms/'))
    assert.equal(target.length, 1, key)
    const links=referencePages(key,book[key].literature)
    const seen=new Set()
    for (const [number,type,label] of pages) {
      assert.ok(Number.isInteger(number) && number > 0 && !seen.has(number),key)
      seen.add(number)
      assert.ok(['外观','切面显微','粉末显微'].includes(type) && label, key)
      assert.ok(links.includes('#page='+number+'"') && links.includes(type),key)
    }
  }
  assert.deepEqual(monographs.M56[1].find(([n])=>n===5),[5,'切面显微','种子'])
  assert.match(monographs.C312[1][0][2],/爪哇/)
  assert.ok(!monographs.C261, 'Java cardamom has its own subject')
  assert.equal(referencePages('M80',[]),'')
  const { specimenModel } = await server.ssrLoadModule('/src/herbarium.js')
  // The small shelf beside the specimen must offer every external view
  // in the larger form sheet, without initiating a third-party request.
  const external = html => [...html.matchAll(/href="(https:[^"]+)"/g)].map(m => m[1]).sort()
  for (const [key, {literature}] of Object.entries(book)) {
    const links = external(referencePages(key,literature))
    const shelf = linkedPlates(key,literature)
    assert.deepEqual(external(shelf + specimenModel(key)),links,key)
    if (specimenModel(key)) assert.ok(!shelf.includes(specimenModel(key)),key)
    assert.equal(Boolean(shelf),links.length > 0,key)
    assert.doesNotMatch(shelf,/<(?:object|iframe|img|script)\b/i,key)
  }
  const lilyShelf = linkedPlates('M21',book.M21.literature)
  assert.match(lilyShelf,/金门野百合/)
  for (const n of [90,91]) assert.ok(lilyShelf.includes('777152093.pdf#page='+n+'"'))
  {
    // A reference may be a close relative or another processing stage.
    // A link is supplementary reading. It must never count as a hosted image.
    const microscopy = json('src/folios/microscopy.json')
    const garden = json('src/folios/farm-garden.json')
    const nj = json('src/folios/nanjing.json')
    const njPages = new Set()
    const outside = json('src/folios/outside-plates.json')
    const notes = json('src/folios/specimen-notes.json')
    const records = json('src/folios/vouchers.json')
    const models = json('src/folios/model-viewers.json')
    assert.ok(Object.keys(records).length >= 85)
    assert.ok(Object.keys(models).length >= 21 && models.M102 && models.M105)
    const confirmed = new Set()
    const indexedSources = new Set([monographs, microscopy, garden, nj, outside, records, models].flatMap(Object.keys))
    const {publicationId} = await server.ssrLoadModule('/src/research-plates.js')
    const plateFiles = new Set()
    const linkedResearch = new Set()
    const plantPages = new Set()
    let pageCount = 0, powderPages = 0
    for (const key of indexedSources) {
      assert.ok(volume.has(key), key)
      const links = referencePages(key, book[key].literature)
      assert.match(links, /联网查看原图/)
      assert.doesNotMatch(links, /<(?:img|iframe|object|embed|script)\b/i)
      if (notes[key]) assert.ok(links.includes(notes[key]), key)
      for (const [code] of records[key] || []) {
        if (code === 'GB0000049a00') {
          assert.ok(!links.includes(code))
          continue
        }
        confirmed.add(code)
        assert.ok(links.includes('/'+code+'"'), key)
        assert.equal(links.split('/'+code+'"').length, 2)
      }
      if (models[key]) {
        const [name, file] = models[key]
        assert.ok(Number.isSafeInteger(file) && file > 0 && records[key])
        const path = encodeURIComponent('/api/public/file/download.zip?fileId=' + file + '&documentType=3DModel')
        const target = 'https://www.cmherbarium.gov.hk/#/3d_cmm_newpage?url=' + path
        assert.ok(links.includes('href="' + target + '"') && links.includes('旋转看' + name), key)
        assert.ok(links.includes('href="https://www.cmherbarium.gov.hk/#/3d_cmm"'))
        assert.doesNotMatch(links, /(?:src|poster)=["']https:/)
      }
      for (const [id, label, pages] of microscopy[key] || []) {
        assert.match(id, /^\d{3}(?:-[12])?$/)
        assert.ok(label && pages.length && !plateFiles.has(id), key)
        plateFiles.add(id)
        const seen = new Set()
        for (const [page, type, name] of pages) {
          assert.ok(Number.isInteger(page) && page > 0 && !seen.has(page), key)
          seen.add(page)
          assert.ok(name && ['外观','切面显微','粉末显微','外观与切面'].includes(type), key)
          assert.ok(links.includes('https://qatcm.nricm.edu.tw/images/uploads/qatcm/' + id + '.pdf#page=' + page + '"'), key)
          assert.ok(links.includes(name + ' · p.' + page),key)
          const image = publicationId(id, type, page)
          assert.equal(institutePages[id].taxon, label)
          assert.equal(institutePages[id].plates[image], page)
          assert.ok(links.includes('href="' + researchImages.get(image) + '"'), image)
          const found = book[key].photos.find(([k]) => k === image)
          assert.ok(found && found[2].length > 15, image)
          if (type.includes('粉末')) assert.equal(microscopeRoles(image), '微末',image)
          if (type.includes('切面')) assert.equal(microscopeRoles(image), '微剖',image)
          if (['162','182','311','081','054','098','170','266','069','091'].includes(id))
            assert.deepEqual(found.slice(1), ['图', found[2]], image)
          assert.ok(!linkedResearch.has(image))
          linkedResearch.add(image)
          pageCount++
          if (type === '粉末显微') powderPages++
        }
      }
      for (const [path, kind, name] of garden[key] || []) {
        assert.ok(name && (kind === '原植物' || kind === '饮片'))
        assert.match(path, /^\/\d{4}\/\d{4}\/c224[45]a\d+\/page\.htm$/)
        assert.ok(path.includes(kind === '原植物' ? 'c2244a' : 'c2245a'))
        assert.ok(links.includes('https://wdbcy.hbmu.edu.cn' + path + '"'), key)
        plantPages.add(path)
      }
      const njSeen = new Set()
      for (const [id, type, name] of nj[key] || []) {
        assert.ok(Number.isInteger(id) && id > 0 && [1,2].includes(type) && name, key)
        const page = `https://zybb.njucm.edu.cn/yaocai_pic_list.asp?ycid=${id}&amp;leibie=${type}`
        assert.ok(!njSeen.has(page), key)
        njSeen.add(page)
        njPages.add(page)
        assert.ok(links.includes(`href="${page}"`) && links.includes('南京中医药大学 · ' + name), key)
        assert.ok(links.includes(type === 1 ? '原植物' : '药材标本'), key)
      }
      for (const [kind, caption, url] of outside[key] || []) {
        assert.ok(kind && caption && url.startsWith('https://') && links.includes(`href="${url.replaceAll('&', '&amp;')}"`), key)
      }
    }
    assert.deepEqual(linkedResearch, new Set(researchImages.keys()))
    assert.deepEqual(plateFiles, new Set(Object.keys(institutePages)))
    assert.ok(plateFiles.size >= 76 && pageCount >= 234 && powderPages >= 70)
    assert.equal(plantPages.size,139)
    assert.equal(njPages.size,134)
    assert.ok(confirmed.size >= 143)
    assert.ok(!outside.B705)
    assert.ok(outside.M43.some(([type,,url]) => type === '同属种子' && url.endsWith('/GA0000695a00')))
    assert.ok(outside.M10.some(([,label,url]) => label.includes('手册') && url.includes('#page=')))
    assert.ok(outside.M35.some(([kind,,url]) => kind === '游孢子' && url.endsWith('#page=20')))
    assert.ok(outside.M15.some(([kind,,url]) => kind === '播种材料' && url.endsWith('#page=3')))
    assert.ok(outside.C52.some(([kind,,url]) => kind === '种皮与果皮' && url.endsWith('#page=6')))
    assert.deepEqual(nj.M72.map(([id,type])=>[id,type]), [[138,1],[138,2],[430,2]])
    assert.deepEqual(nj.M15, [[25,1,'白芷'],[25,2,'白芷与切片']])
    assert.ok(outside.M47.some(([kind,note,url])=> kind==='鲜果发育' && note.includes('1、2、6、7 周') &&
      url.endsWith('/91631/71889#page=12')))
    assert.ok(outside.M18.some(([kind,note,url])=> kind==='干花对照' && note.includes('未注明品种') &&
      url.endsWith('/biandouhua.html')))
    assert.equal(nj.M78[0][2], '白茅根干品对照')
    for (const k of Object.values(bySource.med)) assert.ok(indexedSources.has(k),k)
    assert.match(notes.M43, /Hovenia dulcis.*Hovenia acerba/)
    assert.match(notes.M78, /鲜白茅根/)
    assert.ok(microscopy.M94[0][2].every(([page]) => ![5,8,10].includes(page)))
    assert.equal(microscopy.C40[0][0], '313')
    assert.ok(!microscopy.C51)
    assert.equal(microscopy.G94[0][0], '076')
    assert.ok(!microscopy.C328)
    assert.ok(microscopy.M37[0][2].some(([p,kind,part]) => p===5 && kind==='切面显微' && part==='种子'))
    for (const key of Object.keys(notes)) assert.ok(indexedSources.has(key), key)
  }
  // A standard on a common plate is not a specimen of each root crop.
  assert.equal(detailFor('jmedrootsmeal','制','B1587'),'ci')
  assert.equal(detailFor('jmedrootsmeal','制','R157'),'ce')
  assert.equal(detailFor('jmedrootsmeal','制','B1586'),'tt')
  const frames = json('src/folios/closeups.json')
  for (const [id, [, , parts]] of Object.entries(frames)) {
    const subjects = new Set(Object.values(parts).map(part => part[7]).filter(Boolean))
    for (const subject of subjects) {
      const selected = detailFor(id, '细', subject)
      assert.equal(parts[selected]?.[7], subject, id)
    }
  }
  const splitPlate = 'o8f16522a44273'
  assert.equal(detailFor(splitPlate, '果', 'C79'), 'top')
  assert.equal(detailFor(splitPlate, '果', 'C81'), 'bottom')
  assert.equal(detailFor(splitPlate, '果', 'C99'), undefined)
  const marks = fs.readFileSync('src/folios/study-focus.txt', 'utf8')
    .split('\n').filter(line => line && !line.startsWith('#'))
  const focus = new Map(marks.map(line => line.split(' ')))
  assert.equal(marks.length, focus.size)
  const picturedParts = new Set()
  const address = '#plates/med/harvest?art=source'
  assert.equal(plateAddress(readPlateAddress(address)), address)
  assert.equal(readPlateAddress('#plates/med/unknown'), undefined)
  const vouchers = json('src/folios/vouchers.json')
  const jsonModels = json('src/folios/model-viewers.json')
  assert.equal(plateAddress(readPlateAddress('#plates/all/model')), '#plates/all/model')
  assert.equal(plateAddress(readPlateAddress('#plates/med/model?art=study')), '#plates/med/model')
  const usedStudies = new Set()
  const withRefs = new Set()
  let drawings = 0, sampleLinks = 0, relatedSheets = 0, relatedViews = 0
  await loadFolios(data)
  // Count source rows here, not unique edible species. Crops can have
  // multiple uses, and a reference for identification is still a record.
  {
    const crops = await data('crops')
    for (const [use, total] of [['谷物',59],['制糖',10],['坚果',63],['辅料',33],['调味',329],['干豆',65],['种子',263],['油料',128],['饮料',193]]) {
      const taxa = crops.rows.filter(r=>r[4].some(name=>name.split('·')[0]===use))
      assert.equal(taxa.length,total,use)
      for (const row of taxa) {
        const topic=fromSource('crops',row)
        assert.ok(topic && book[topic.key].photos.length>=2,row[0])
        assert.ok(book[topic.key].references.some(([t,u])=>t==='crops' && u===row[0]),row[0])
      }
    }
    for (const [name,key] of [
      ['× Triticosecale rimpaui','R5'],['Borassus flabellifer','B1608'],
      ['Saccharum × sinense','B1609'],['Acer nigrum','B1610'],
      ['Prunus hongpingensis','B1645'],['Canarium harveyi','B1639'],
      ['Canarium indicum','B1640'],['Canarium vulgare','B1641'],
      ['Vicia lens','R16'],['Allium × cornutum','B1647'],
      ['Citrus × lumia','B1648'],['Ricinus communis','B1649'],
      ['Lathyrus odoratus','B1656'],['Sphenostylis stenocarpa','B1680'],
      ['Phaseolus × dumosus','B1679'],['Vigna glabrescens','B1684'],
      ['Xanthoceras sorbifolium','B1737'], ['Plukenetia volubilis','B1729'],
      ['Lupinus tauris','B1751'], ['Lupinus mutabilis','B1659'],
      ['Zizania aquatica','B1738'], ['Zizania palustris','K138'],
      ['Ricinodendron heudelotii','B1763'], ['Prunus mira','B1730'],
    ]) assert.equal(bySource.crops[name],key,name)
    for (const [k, other] of [['B1751','B1659'],['B1738','K138'],['B1729','B1644']]) {
      assert.notEqual(volume.get(k).sci,volume.get(other).sci)
      assert.ok(book[k].related.includes(other) && book[other].related.includes(k))
    }
    const kernel=book.B1737
    assert.match(kernel.caution, /泡饮.*6 克.*只适用于叶/)
    assert.match(kernel.caution, /婴幼儿.*孕妇.*哺乳期妇女/)
    for (const k of ['B1729','B1730','B1731','B1737']) {
      const detail=folioHtml(volume.get(k),{close:'',heart:''})
      assert.ok(detail.includes(book[k].caution))
      assert.ok(detail.indexOf(book[k].caution)<detail.indexOf(book[k].part))
    }
    assert.match(book.B1729.caution, /勿生食/)
    assert.match(book.B1729.chem,/α-亚麻酸/)
    const spiceGaps=crops.rows.filter(r=>r[4].includes('调味')&&!fromSource('crops',r)).map(r=>r[0])
    assert.deepEqual(spiceGaps,[])
    assert.equal(bySource.world['12113'],'R16')
    assert.equal(volume.get('R16').sci, 'Lens culinaris')
    assert.match(volume.get('R16').alias, /兵豆.*Vicia lens/)
    for (const key of ['B1910','B1911','B1920','B1921','B1638','B1646','B1649','B1656','B1776','B1796','B1798','B1801','B1805','B1808','B1813','B1849','B1852','B1856','B1859','B1878','B1883','B1897']) {
      const p=volume.get(key)
      const warning=seedWarning(p.sci)
      const detail=folioHtml(p,{ close:'',heart:'' })
      assert.ok(warning && detail.includes(warning),key)
      assert.ok(detail.indexOf(warning)<detail.indexOf('class="folioViews"'),key)
      assert.ok(!canExplore(p))
      assert.match(cardBody(p,true),/辨识档案 · 勿食/)
      assert.match(inlineRecord(crops,'crops',crops.rows.findIndex(r=>r[0]===p.sci)),/辨识档案 · 勿食/)
      assert.match(detail,/样本观察 · 香气与味道未列/)
      assert.doesNotMatch(detail,/<b>(闻|味)<\/b>/)
    }
    for (const key of ['B1904','B1905','B1906','B1907','B1908','B1912','B1913','B1914','B1915','B1916','B1917','B1918','B1922','B1923','B1924','B1925','B1926','B1927','B1929','B1930','B1931','B1932','B1933','B1934','B1935','B1936','B1651','B1653','B1666','B1668','B1671','B1675','B1682','B1683','B1684','B1685','B1698','B1700','B1705','B1708','B1709','B1710','B1713','B1716','B1717','B1720','B1721','B1734','B1736','B1739','B1743','B1744','B1745','B1746','B1748','B1749','B1750','B1751','B1753','B1754','B1756','B1759','B1760','B1762','B1765','B1766','B1767','B1768','B1770','B1771','B1774','B1777','B1779','B1785','B1790','B1794','B1795','B1806','B1816','B1817','B1822','B1827','B1848','B1860','B1873','B1879','B1880','B1885','B1889','B1896']) {
      const p=volume.get(key)
      const study=key==='B1683'?'实验样品':'作物观察'
      const detail=folioHtml(p,{ close:'',heart:'' })
      assert.equal(studyLabel(p.sci), study, key)
      assert.ok(book[key].caution && detail.includes(book[key].caution),key)
      assert.ok(detail.indexOf(book[key].caution)<detail.indexOf('class="folioViews"'),key)
      assert.ok(!canExplore(p),key)
      assert.ok(cardBody(p,true).includes(study),key)
      const row=crops.rows.findIndex(r=>r[0]===p.sci)
      assert.ok(row!==-1 && inlineRecord(crops,'crops',row).includes(study),key)
      if (key!=='B1683') assert.doesNotMatch(detail,/<b>(闻|味)<\/b>/)
      else assert.match(detail,/实验配方的香气与味道/)
    }
    assert.ok(canExplore(volume.get('B1633')))
    assert.ok(canExplore(volume.get('B1637')))
  }
  assert.deepEqual(set(Object.keys(book)), set(volume.keys()))
  const blends=json('src/folios/blends.json')
  const {blendMatch}=await server.ssrLoadModule('/src/blends.js')
  const kind=readPlateAddress('#plates/all/blends?art=study')
  assert.equal(plateAddress(kind),'#plates/all/blends')
  assert.equal(Object.keys(blends).length,22)
  assert.equal(blends.G73.items.length,13)
  assert.equal(blends.G78.items.length,7)
  assert.ok(blendMatch('G73','丁香') && blendMatch('G73','clove'))
  assert.ok(blendMatch('S163','香菜') && blendMatch('S163','uraddal'))
  assert.ok(blendMatch('G78','山椒') && !blendMatch('G78','丁香'))
  assert.ok(blendMatch('G83','白胡椒') && !blendMatch('G83','黑胡椒'))
  const linkedIngredients=new Set()
  for(const [key,row] of Object.entries(blends)){
    const p=volume.get(key)
    const plate=matchingPlate(p,kind)
    assert.equal(plate.id,row.cover,key)
    assert.equal(book[key].photos[plate.slide][0],row.cover)
    assert.equal(set(row.items.map(([name])=>name)).size,row.items.length)
    assert.ok(row.title && row.note.length>20 && row.source[1].startsWith('https://'))
    const markup=folioHtml(p,{close:'',heart:''})
    assert.ok(markup.includes('id="blendSheet"') && markup.includes('jump:blendSheet'))
    assert.ok(markup.includes(row.source[1].replaceAll('&','&amp;')),key)
    for(const [label,id,photo,part] of row.items){
      assert.ok(label && part && key!==id && volume.has(id),key)
      assert.ok(media[photo] && book[id].photos.some(([pic])=>pic===photo),[key,label,photo].join(' '))
      assert.ok(markup.includes('openPart:'+id+':'+photo) && markup.includes(picturePath(photo)),key)
      linkedIngredients.add(id)
    }
  }
  assert.equal(linkedIngredients.size,49)
  assert.equal([...volume.values()].filter(p=>matchingPlate(p,kind)).length,Object.keys(blends).length)
  assert.deepEqual(set(Object.keys(search.topics)), set(volume.keys()))
  const previous = json('src/folios/retired-images.json')
  for (const [id, current] of Object.entries(previous)) {
    assert.ok(!media[id] && media[current], id)
    const keys = Object.keys(book).filter(k => book[k].photos.some(([pid]) => pid === current))
    assert.ok(keys.length, current)
    for (const k of keys) {
      assert.equal(book[k].photos[findImage(k, id)][0], current)
    }
  }
  assert.equal(findImage('C79', 'i111001922'), undefined)
  assert.equal(findImage('M90', 'i111001922'), findImage('M90', 'w77797113cd0ab'))
  // The dataset lists the very same source file under two conflicting labels.
  for (const entry of Object.values(media)) {
    assert.doesNotMatch(entry[4], /aad50072-01b4-474b-8f28-9f388d970c62|918e1dcd-ce0f-4b57-a376-5d79a3e7317e/)
  }
  assert.match(book.S162.photos[0][2], /加尔各答/)
  assert.notEqual(slides.seed['Descurainia sophia'][0], slides.seed['Capsella bursa-pastoris'][0])
  assert.match(slides.seed['Rubus idaeus'][1], /第 3 组/)
  assert.equal(set([...volume.values()].map((p) => p.name)).size, volume.size)
  assert.ok(volume.size >= 1320)
  // Source identifications and the GBIF backbone name can diverge.
  for (const [name, id] of Object.entries(slides.plant)) {
    if (media[id][0].includes('GBIF 归并') && name !== 'Psammogeton involucratus') {
      assert.ok(media[id][0].startsWith(name + ' · '), name)
    }
  }
  assert.match(media[slides.plant['Dioscoreophyllum cumminsii']][0], /cumminsii .*GBIF 归并为 Dioscoreophyllum volkensii/)
  const shapes = json('src/folios/proteins.json')
  const traces = { C158: [[111, 111], 4], B108: [[207], 8], B109: [[44, 50], 0], B110: [[53], 4], K356: [[191], 0] }
  assert.deepEqual(Object.keys(shapes).sort(), Object.keys(traces).sort())
  for (const [key, [lengths, links]] of Object.entries(traces)) {
    assert.ok(volume.has(key))
    const { chains, bridges } = shapes[key]
    assert.deepEqual(chains.map(chain => chain.length / 3), lengths)
    assert.equal(bridges.length, links)
    const all = chains.flat()
    assert.ok(all.every(Number.isInteger))
    for (const [a, b] of bridges) {
      const distance = Math.hypot(...[0, 1, 2].map(i => all[3*a+i] - all[3*b+i])) / 10
      assert.ok(a !== b && distance > 3 && distance < 7, key)
    }
  }
  const used = set(
    Object.values(slides.plant).concat(
      Object.values(slides.seed).map(([id]) => id),
      Object.values(slides.harvest).flat().map(([id]) => id),
    ),
  )
  assert.ok(Object.keys(slides.harvest).length >= 20)
  for (const [name, samples] of Object.entries(slides.harvest)) {
    assert.ok(name && samples.length)
    for (const [id, caption] of samples) {
      assert.match(caption,/孟加拉国样本/)
      assert.ok(media[id][0].includes(name))
      assert.equal(media[id][4], 'https://doi.org/10.5281/zenodo.21417053')
    }
  }
  const china = json('src/folios/mainland.json')
  const linkIDs = new Set()
  let compareCount = 0
  const siblingSets=new Set()
  let slots = 0
  const shelfNames = set('香辛料 香草 蔬菜 水果 谷豆 菌藻 饮品 辅料 药食同源'.split(' '))
  for (const [key, p] of volume) {
    assert.ok(p.groups.length && p.groups.every(g => shelfNames.has(g)), key + ' ' + p.groups)
    assert.equal(new Set(p.groups).size, p.groups.length, key)
    assert.match(key, /^[A-Z]\d+$/)
    const item = book[key]
    for (const field of [
      'part',
      'aroma',
      'taste',
      'chem',
      'history',
      'shape',
      'literature',
      'photos',
    ])
      assert.ok(item[field]?.length, key + ' ' + field)
    assert.ok(p.count >= 2, key)
    assert.equal(p.count, item.photos.length, key)
    assert.equal(p.cover, item.photos[0][0])
    assert.equal(set(item.photos.map(([id]) => id)).size, p.count)
    const stops = stopsFor(item.photos)
    assert.equal(set(stops.map(s => s.slide)).size, stops.length, key)
    const actions = new Set()
    for (const { slide, role } of stops) {
      const photo = item.photos[slide]
      assert.ok(!photo[0].startsWith('v') && shown(photo).includes(role), key)
      if (stops.length > 1) actions.add('stage:' + key + ':' + slide)
    }
    for (const [j, [id, role, caption]] of item.photos.entries()) {
      const tags = shown(item.photos[j])
      assert.equal(set(tags).size, tags.length, key + ' ' + id)
      for (const tag of tags) assert.ok(labels[tag], key + ' ' + tag)
      assert.ok(
        media[id] && caption && labels[role],
        [key, id, role, caption].join(' '),
      )
      used.add(id)
      slots++
      const html = viewer(key, j)
      assert.ok(html.includes(picturePath(id)))
      if (!j) {
        const jumps = [...html.matchAll(/data-act="(stage:[^"]+)"/g)].map(m => m[1])
        assert.deepEqual(set(jumps), actions, key)
      }
      assert.doesNotMatch(html, /\bundefined\b|<script|\[object Object\]/i)
    }
    for (const [title, url] of item.literature) {
      assert.ok(title)
      assert.doesNotMatch(title, /^(.{3,} · )\1/u, key + ' · overlapping citation labels')
      web(url)
    }
    const essay = folioHtml(p, { close: '', heart: '' })
    assert.deepEqual(mainlandLinks(key),china[key] || [])
    for(const [id,caption] of mainlandLinks(key)){
      assert.ok(Number.isInteger(id) && id>0 && !linkIDs.has(id), key)
      linkIDs.add(id)
      assert.ok(essay.includes('https://nlc.chinanutri.cn/fq/foodinfo/'+id+'.html'),key)
      assert.ok(caption && searchFields(p).includes(caption), key)
      assert.ok(regionalMatches('food',caption)?.has(key),caption)
    }
    const entries=item.samples || []
    const eligible=entries.filter(([tab])=>['food','local','composition'].includes(tab))
    const pair=startingPair(entries)
    assert.equal(Boolean(pair),eligible.length>1,key)
    assert.equal(essay.includes('data-measure-pair="'+key+'"'),Boolean(pair))
    if(pair){
      compareCount++
      for(const item of eligible){
        const [tab,uid]=item
        const [a,b]=startingPair(entries,tab,uid)
        assert.notEqual(a,b,key)
        assert.equal(entries[a],item)
        assert.ok(eligible.includes(entries[b]),key)
      }
    }
    const peers=peerPlates(p)
    assert.deepEqual(peers.map(c=>c.key),[...volume.values()].filter(o=>o.sci&&o.sci===p.sci&&o.key!==p.key).map(o=>o.key))
    if(peers.length) siblingSets.add(p.sci)
    for(const item of peers) assert.ok(essay.includes('data-act="folio:'+item.key+'"'))
    const plates = illustrations(p)
    const deck = comparisonDeck(key, item.photos, labels, medium)
    assert.equal(deck.length, p.count + plates.length, key)
    const {first,rest}=arrangeForms(key,deck)
    const sheet=[...first,...rest]
    assert.ok(essay.includes('data-act="formSheet:'+key+'"'),key)
    assert.deepEqual(set(sheet.map(x=>x.i)),set(deck.keys()),key)
    assert.equal(set(sheet.map(({i,panel})=>i+'/'+(panel||''))).size, sheet.length, key)
    for (const {i,panel,roles} of sheet) {
      const entry=deck[i]
      assert.ok(entry,key)
      for(const role of roles) {
        assert.ok(!entry.relative && (entry.role+(entry.also||'')).includes(role),key+' '+role)
        if(panel) assert.equal(detailFor(entry.id,role,key),panel,key)
      }
    }
    const visible=first.flatMap(r=>r.roles)
    for (const role of '株源籽核孢芽部鲜干粉制') {
      const exists=deck.some(e=>!e.relative&&(e.role+(e.also||'')).includes(role))
      assert.equal(visible.includes(role), exists, key+' '+role)
    }
    if(key==='C79')assert.ok(first.some(r=>deck[r.i].id==='d807f39ef55242'&&r.roles.includes('粉')))
    if(key==='M56')assert.ok(first.some(r=>r.panel==='seed'&&r.roles.includes('籽')))
    const guide=readPair(key,deck,'guide')
    if(observations[key]){
      const [left,right,prompt,note]=observations[key]
      assert.deepEqual(guide.map(i=>deck[i].id),[left,right],key)
      assert.ok(prompt.length>=6 && note.length>=20 && essay.includes(prompt),key)
      assert.ok(essay.includes(`compareViews:${key}:${guide.join(':')}`),key)
      const used = new Set([[left,right].sort().join('~')])
      for(const [slug,[a,b,question,explanation]] of Object.entries(moreObservations[key]||{})){
        assert.match(slug,/^[a-z-]+$/)
        assert.notEqual(slug,'guide')
        const pair=readPair(key,deck,slug)
        assert.deepEqual(pair?.map(i=>deck[i].id),[a,b],key)
        assert.ok(question.length>=6 && explanation.length>=20 && essay.includes(question),key)
        assert.ok(essay.includes(`compareViews:${key}:${pair.join(':')}`),key)
        const id=[a,b].sort().join('~')
        assert.ok(!used.has(id))
        used.add(id)
      }
    }else assert.equal(guide,undefined,key)
    assert.equal(readPair(key,deck,deck[0].id+'~'+deck[0].id),undefined)
    assert.equal(readPair(key,deck,'unknown~'+deck[0].id),undefined)
    assert.ok(deck.length > 1 && essay.includes('compareViews:' + key + ':'), key)
    if (spices.includes(key) || p.medIndex != null)
      assert.ok(plates.length, '补充图版缺失 ' + key)
    if (p.medIndex != null) assert.ok(plates.length, '缺食药物质图示 ' + key)
    for (let i = 0; i < deck.length; ++i) {
      const pair = choosePair(deck, i)
      assert.equal(pair[0], i)
      assert.ok(pair[0] !== pair[1] && deck[pair[1]], key)
      const state = { deck, selected: pair }
      const spec=new URLSearchParams(pairQuery(state)).get('pair')
      assert.deepEqual(readPair(key,deck,spec),pair,key)
      selectInStudy(state, 1, i)
      assert.equal(pair[1], i)
      nextInStudy(state, 0, -1)
      assert.ok(pair[0] !== pair[1] && deck[pair[0]], key)
    }
    const drawingKey = p.originalMed == null ? key : 'M' + p.originalMed
    if (plates.length) usedStudies.add(drawingKey)
    const targets = plates.filter(s => s.also === '部')
    assert.deepEqual(set(targets.map(s => s.role)), set(focus.get(drawingKey) || ''), key)
    assert.ok(targets.every(s => !s.relative), key)
    const model = jsonModels[key]
    const preview = matchingPlate(p, {look: 'model', art: 'any'})
    assert.equal(!!preview, !!model)
    assert.equal(matchingPlate(p, {look: 'model', art: 'study'}), undefined)
    if (model) {
      assert.equal(preview.id, model[2])
      assert.ok(!preview.drawing && item.photos[preview.slide][0] === model[2])
      assert.equal(matchingPlate(p, {look: 'model', art: 'source'}).slide, preview.slide)
      assert.ok(essay.includes('旋转看' + model[0]))
    }
    for (const [look, [, roles]] of Object.entries(lenses)) {
      const match = (photo) => [...shown(photo)].some(r => roles.includes(r))
      const source = matchingPlate(p, { look, art: 'source' })
      const study = matchingPlate(p, { look, art: 'study' })
      const any = matchingPlate(p, { look, art: 'any' })
      assert.equal(any?.slide, (source || study)?.slide, key)
      const eligible = (s) => !s.relative && (roles.includes(s.role) || (s.also && roles.includes(s.also)))
      assert.equal(!!source, item.photos.some(ph => !ph[0].startsWith('v') && match(ph)), key)
      assert.equal(!!study, item.photos.some(ph => ph[0].startsWith('v') && match(ph)) || plates.some(eligible), key)
      if (source) {
        const photo = item.photos[source.slide]
        assert.ok(!source.drawing && photo[0] === source.id && match(photo), key)
        if (look === 'harvest' && p.medIndex != null) picturedParts.add(drawingKey)
      }
      if (study) {
        assert.ok(study.drawing, key)
        if (study.item) assert.ok(eligible(plates[study.slide - p.count]), key)
        else assert.ok(match(item.photos[study.slide]) && study.id.startsWith('v'), key)
      }
    }
    for (const plate of plates) {
      assert.ok(plate.caption.length >= 7 && plate.name, key)
      const svg = drawStudy(plate, 'draw' + drawings++)
      assert.match(svg, /aria-label="[^"]+形态示意/)
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script|foreignObject|<image|<text/i)
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
      assert.equal(set(ids).size, ids.length)
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g))
        assert.ok(ids.includes(id), key + ' ' + id)
    }
    for (const [title, url] of references(p)) {
      assert.ok(title && plates.length, key)
      web(url)
      withRefs.add(drawingKey)
    }
    // Source plates stay attached to the original material, including
    // photographs with several views of an ingredient on the same sheet.
    const layers = sourceLayers(key, book, medium)
    if (ingredients.has(key)) {
      relatedSheets++
      const items = ingredients.get(key).items
      const targets = items.map(row => row.p.key)
      assert.equal(layers[0].id, 'pick')
      assert.deepEqual(layers[0].items.map(row => row.key), targets)
      assert.ok(essay.includes('data-act="pantrySheet:' + key + '"'))
      for (const layer of layers) {
        const html = sourcePlates(key, layers, layer.id, true)
        assert.ok(html.includes('class="sourcePlates" open'))
        assert.equal((html.match(/data-act="sourcePrint:/g) || []).length, layer.items.length)
        for (const view of layer.items) {
          const [id, kind, caption, also = ''] = book[view.key].photos[view.i]
          assert.ok(targets.includes(view.key) && view.key !== key, key)
          assert.equal(id, view.id)
          assert.ok(view.caption && view.type && caption)
          if (layer.id === 'powder') assert.ok((kind + also).includes('粉') && !microscopeRoles(id))
          if (layer.id === 'lens') assert.ok(microscopeRoles(id))
          if (view.panel) assert.equal(detailFor(id,
            layer.id === 'lens' ? '微' : layer.id === 'pick'
            ? items.find(row => row.p.key === view.key && row.role === kind).role
            : [...({ plant:'株', bloom:'花果穗', seed:'籽核', fresh:'鲜', dry:'干', powder:'粉' })[layer.id]]
              .find(c => (kind + also).includes(c)), view.key), view.panel)
          relatedViews++
        }
      }
    } else assert.equal(layers.length, 0)
    for (const { p: dest, role } of ingredients.get(key)?.items || []) {
      const idx = book[dest.key].photos.findIndex(([, label]) => label === role)
      assert.ok(idx >= 0, key + ' ' + dest.key + role)
      const action = 'material:' + dest.key + ':' + idx
      assert.ok(materials(key, book).includes(action) && essay.includes(action), action)
      sampleLinks++
    }
    for (const [id,, , latin] of vouchers[key] || []) {
      assert.match(id, /^G[AB][a-zA-Z0-9]+$/)
      assert.ok(latin && essay.includes('cmherbarium.gov.hk/#/product_detail/') && essay.includes(id), key)
    }
    for (const name of [
      '香气与味道',
      '风味分子与成分',
      '前世今生',
      '观察形态',
      '图像来源与许可',
      '文献与延伸阅读',
    ])
      assert.ok(essay.includes(name), key + ' ' + name)
    assert.doesNotMatch(
      essay,
      /\bundefined\b|<script|\[object Object\]|href="javascript:/i,
      key,
    )
    for (const sibling of item.related || [])
      assert.ok(sibling !== key && book[sibling]?.related?.includes(key))
    for (const [t, uid] of [
      ...(item.samples || []),
      ...(item.references || []),
    ])
      assert.equal(bySource[t][uid], key)
  }
  const rows = fs.readFileSync('src/folios/studies.txt', 'utf8').split('\n')
    .filter(line => line && !line.startsWith('#'))
  for (const k of focus.keys()) assert.ok(usedStudies.has(k), k)
  const listed = [...volume.values()].filter(p=>p.originalMed!=null)
  assert.equal(listed.length,100)
  assert.deepEqual(picturedParts,set(listed.map(p=>'M'+p.originalMed)))
  assert.deepEqual(usedStudies, set(rows.map(line => line.split('|')[0])))
  assert.deepEqual(withRefs, set(Object.keys(json('src/folios/study-refs.json'))))
  for (const k of Object.keys(vouchers)) assert.ok(volume.has(k), k)
  assert.ok(relatedSheets === 153 && relatedViews === 2446)
  console.log('OK ·', relatedSheets, 'related galleries and', relatedViews, 'linked views')
  assert.ok(drawings === 1303 && sampleLinks === 445)
  console.log('OK ·', drawings, 'sketches,', sampleLinks, 'material links,',
    set(Object.values(vouchers).flat().map(([id]) => id)).size, 'herbarium records')
  for (const field of ['history', 'shape', 'chem'])
    assert.equal(
      set(Object.values(book).map((d) => d[field])).size,
      volume.size,
      field,
    )
  assert.deepEqual(used, set(Object.keys(media)))
  const dried = json('scripts/folios/dried-botanicals.json')
  const driedIds = Object.keys(dried)
  const idBase = 'https://idtools.org/dried_botanical/'
  assert.ok(driedIds.length >= 19)
  assert.deepEqual(set(driedIds), set([...used].filter(id=>media[id][4].startsWith(idBase))))
  assert.equal(set(Object.values(dried).map(r=>r.asset)).size,driedIds.length)
  for (const [id, plate] of Object.entries(dried)) {
    assert.match(plate.index, /^\d+$/)
    assert.equal(plate.page, idBase+'index.cfm?packageID=1096&entityID='+plate.index)
    assert.ok(plate.source.startsWith(idBase+'images/'))
    assert.match(plate.title, /; photo by Julia Scher$/)
    assert.match(plate.sha256, /^[a-f0-9]{64}$/)
    assert.deepEqual(media[id].slice(1), [
      'Julia Scher · USDA APHIS PPQ ITP', 'Public domain', idBase+'index.cfm?pageID=1320', plate.source
    ])
    const image = fs.readFileSync('public/'+picturePath(id))
    assert.equal(createHash('sha256').update(image).digest('hex'), plate.asset, id)
  }
  for (const id of Object.keys(seedMounts)) assert.ok(used.has(id), id)
  const cabinet = new Set()
  const paperURLs = new Set()
  for (const [id, row] of Object.entries(media)) {
    assert.equal(row.length, 5)
    assert.ok(row.every(Boolean), id)
    web(row[3])
    web(row[4])
    if (id.startsWith('o')) {
      assert.ok(!paperURLs.has(row[4]), row[4])
      paperURLs.add(row[4])
    }
    if (researchImages.has(id)) {
      assert.ok(row[0].startsWith('中藥品質分析 · '))
      assert.deepEqual(row.slice(1), [
        '衛生福利部國家中醫藥研究所（NRICM）','OGDL-Taiwan-1.0',
        'https://data.gov.tw/license/',researchImages.get(id)
      ])
    } else if (id.startsWith('tw')) {
      const source=guideImages.plates[id]
      const {part,page,title}=source
      const {url,sha256}=guideImages.volumes[part]
      assert.match(sha256, /^[0-9a-f]{64}$/)
      assert.deepEqual(row, [
        '《飲片與炮製藥材鑑別指南》第'+part+'部 · 第 '+page+' 页 · '+title,
        guideImages.agency,'OGDL-Taiwan-1.0','https://data.gov.tw/license/',url+'#page='+page
      ])
      const img=fs.readFileSync('public/'+picturePath(id))
      assert.equal(createHash('sha256').update(img).digest('hex'),source.asset,id)
      const {width,height}=await sharp(img).metadata()
      assert.deepEqual([width,height],[source.width,source.height])
    } else if (Object.hasOwn(seedMounts, id)) {
      const frame = seedMounts[id]
      assert.ok(['15111059','15111051','15111063','15111031','15111052','15160463'].includes(frame.collection))
      assert.equal(row[1], '한국수목원정원관리원 (KoAGI)')
      assert.equal(row[2], '韩国公共数据 · 이용허락범위 제한 없음')
      assert.equal(row[3], `https://www.data.go.kr/data/${frame.collection}/fileData.do`)
      assert.equal(row[4], row[3])
      assert.ok(row[0].includes(frame.file) && row[0].includes(frame.name))
      const stem = {15111059: 'km',15111051: 'kx',15111063: 'ks',15111031: 'kt',15111052: 'kg',15160463: 'kp'}[frame.collection]
      assert.match(frame.sha256, /^[0-9a-f]{64}$/)
      assert.equal(id, stem + frame.file.replace(/\D/g, ''))
      assert.match(frame.accession, /^\d{4}-\d{6}$/)
      assert.equal(frame.file.split('_')[0], stem === 'kp' ? frame.accession : frame.accession.replace('-', ''))
      assert.deepEqual(set(frame.subjects), set(Object.keys(book).filter(k =>
        book[k].photos.some(([image]) => image === id))))
      if (frame.mm) assert.deepEqual(dimensions[frame.accession].slice(2), frame.mm)
    } else {
      assert.match(row[2], /^(CC BY|CC0|Public domain)/, id)
    }
    const path = picturePath(id)
    if (path.startsWith('cabinet/')) cabinet.add(path.split('/')[1])
    const { width, height, format } = await sharp('public/' + path).metadata()
    assert.ok(width > 0 && height > 0 && format === 'webp', path)
  }
  assert.deepEqual(
    cabinet,
    set(fs.readdirSync('public/cabinet').filter((f) => f.endsWith('.webp'))),
  )
  console.log(
    'OK ·',
    volume.size,
    'folios,',
    slots,
    'illustrations,',
    used.size,
    'credited image IDs including field supplements',
  )

  const { results, errors } = await pantryHits({
    topic: 'spice',
    query: '',
    source: '',
    section: '',
    order: '',
  })
  assert.deepEqual(errors, [])
  assert.equal(results.length, 1044)
  const keys = results.map(({ d, t, i }) => {
    const p = fromSource(t, d.rows[i])
    assert.ok(p?.groups.includes('香辛料'), t + ' ' + i)
    return p.key
  })
  assert.deepEqual(set(keys), set(spices))
  assert.equal(spices.length, 532)
  const priority = set([...spices, ...Object.values(bySource.med)])
  assert.equal(priority.size, 588)
  const taggedSpices=[...volume.values()].filter(p=>p.groups.some(g=>g==='香辛料'||g==='香草'))
  // Check crop additions separately from the original plant subjects.
  const newlyTagged=['B1711', 'B1763', 'B1800', 'B1822', 'B1889', 'B1835', 'B1879', 'B1908', 'B1909', 'B1926', 'B1932', 'B1937']
  assert.equal(taggedSpices.filter(p=>!newlyTagged.includes(p.key)).length,565)
  assert.deepEqual(taggedSpices.filter(p=>newlyTagged.includes(p.key)).map(p=>p.key),newlyTagged)
  assert.equal(volume.get('B1711').sci,'Etlingera hemisphaerica')
  assert.equal(volume.get('B1763').sci,'Ricinodendron heudelotii')
  assert.equal(volume.get('C167').sci,'Etlingera elatior')
  // The name on a market stall may be a synonym, a species or a regional group.
  for (const [key,alias] of [['G157','Lippia palmeri'],['C220','Porophyllum macrocephalum']]) {
    assert.ok(volume.get(key).alias.includes(alias))
    assert.equal(taggedSpices.filter(p => p.sci === alias).length,0)
  }
  for(const [key,id] of [['B994','8297'],['B995','23735']]){
    assert.ok(taggedSpices.some(row=>row.key===key))
    assert.equal(bySource.world[id],key)
    assert.ok(book[key].photos.some(([id])=>id.startsWith('y1902p')))
  }
  for(const p of taggedSpices) assert.ok(observations[p.key], 'missing tagged spice comparison for '+p.key)
  for (const key of priority) {
    assert.ok(observations[key], 'missing visual comparison for ' + key)
  }
  const { rows: medicine } = await data('med')
  assert.equal(set(Object.values(bySource.med)).size, 100)
  for (const [idx, h] of medicine.entries()) {
    const p = fromSource('med', h)
    assert.equal(p.medIndex, idx, h.name)
    assert.ok(observations[p.key], 'missing visual comparison for ' + h.name)
    assert.ok(p.groups.includes('药食同源'))
    const html = recordHtml('med', idx)
    assert.ok(
      html.includes(h.name) &&
        html.includes('文件与适用范围') &&
        html.includes(h.link),
      h.name,
    )
    if (h.year === '2019') assert.match(html, /仅作为香辛料和调味品/)
  }
  console.log(
    'OK · all',
    keys.length,
    'spice records on',
    spices.length,
    'subjects and',
    medicine.length,
    'separate medicine list entries',
  )

  // Distinct samples of a single plant must keep their original source IDs.
  for (const [key, table, ids] of [
    ['C79','local',['E4000101']], ['C79','composition',['J06385']],
    ['C79','food',['170921','170922','169997']], ['C90','food',['172239','173475']],
    ['K221','local',['E3200102','E3200201','E3200301']], ['K221','composition',['J06027','J06028','J06029']],
    ['K221','food',['168517','170390','170391']],
  ]) for (const id of ids) assert.equal(bySource[table][id], key, table + ' ' + id)
  for (const id of ['B69','B72','K257','B332','B323','B333']) assert.ok(!volume.has(id))

  let linked = 0
  assert.equal(siblingSets.size,70)
  assert.equal(Object.keys(china).length,301)
  assert.equal(linkIDs.size,631)
  assert.ok(compareCount===600,compareCount)
  const rawTables = new Map()
  const regions = { cn: new Set(), local: new Set(), us: new Set() }
  const foodNames = json('public/data/foodLabels.json')
  const foodTable = await data('food')
  assert.deepEqual(set(Object.keys(foodNames)),set(Object.keys(bySource.food)))
  for(const term of ['FDC 170921','170921','ＦＤＣ：１７０９２１','FDC ID: 170921']){
    const {hits} = collate('food',foodTable,term)
    assert.deepEqual(hits.map(i=>foodTable.rows[i][0]),[170921])
    const row = inlineRecord(foodTable,'food',hits[0])
    for(const label of ['香菜干叶','FDC 170921','Spices, coriander leaf, dried','279 kcal / 100 g'])assert.ok(row.includes(label))
  }
  for(const term of ['香菜干叶','芫荽籽','豆腐','香菜','欧芹干叶','豌豆泥','绿豆蔻']){
    const [first] = collate('food',foodTable,term).hits
    assert.ok(foodNames[foodTable.rows[first][0]][0].includes(term),term)
  }
  for (const [tab, index] of Object.entries(bySource)) {
    const { rows } = await data(tab)
    if(['food','local','composition'].includes(tab))
      rawTables.set(tab,new Map(rows.map(row=>[String(row[0]),row])))
    const seen = new Set()
    for (const [i, row] of rows.entries()) {
      const uid = sourceUid(tab, row)
      const key = index[uid]
      // Each imported nutrition row must be traceable in both directions,
      // including brand variants and both US editions. Keep the sample ID.
      if (rawTables.has(tab)) {
        assert.ok(key, `${tab} / ${uid} has no illustrated topic`)
        const matches = book[key].samples.filter(([t, u]) => t === tab && u === uid)
        assert.equal(matches.length, 1, `${key} / ${tab} / ${uid}`)
      }
      if (!key) continue
      assert.ok(!seen.has(uid))
      seen.add(uid)
      const p = fromSource(tab, row)
      assert.equal(p?.key, key)
      assert.ok(matchesRecord(key, tab, uid))
      assert.ok(
        book[key].photos.some(([id]) => id === sourcePhoto(tab, row)),
        tab + ' ' + uid,
      )
      const record = await recordByUid(tab, uid)
      assert.equal(record.id, i)
      assert.equal(
        recordPath(record),
        '/' + tab + '/' + encodeURIComponent(uid),
      )
      const bucket =
        tab === 'food' || (tab === 'composition' && uid.startsWith('F'))
          ? 'us'
          : tab
      regions[bucket]?.add(key)
      if (['food', 'composition', 'local', 'cn'].includes(tab)) {
        const sample = book[key].samples.find(
          ([t, u]) => t === tab && u === uid,
        )
        assert.ok(sample)
        if (tab === 'food') {
          assert.equal(sample[5], row[3])
          assert.equal(sample[3], row[1])
          assert.match(sample[2], /\p{Script=Han}/u, uid)
          assert.deepEqual(foodNames[uid], [sample[2],sample[4]])
        }
        if (tab === 'composition') assert.equal(sample[5], row[5][0])
        if (tab === 'local') assert.equal(sample[5], row[7])
        if (tab === 'cn') assert.equal(sample[5], null)
      }
      linked++
    }
    assert.deepEqual(seen, set(Object.keys(index)), tab)
  }
  for (const [tab, expected] of [['food',2544], ['local',1195], ['composition',1669]]) {
    assert.equal(rawTables.get(tab).size, expected, tab)
    assert.deepEqual(set(Object.keys(bySource[tab])), set(rawTables.get(tab).keys()), tab)
  }
  // A reverse check also catches one ID assigned to two different folios.
  const placed = new Set()
  for (const [key, {samples = []}] of Object.entries(book)){
    for (const [tab, uid] of samples) if (rawTables.has(tab)){
      assert.equal(bySource[tab][uid], key, tab+' '+uid)
      assert.ok(!placed.has(tab+'/'+uid),tab+' '+uid)
      placed.add(tab+'/'+uid)
    }
  }
  assert.equal(placed.size, 5408)
  // Reconcile the four supplementary files by source ID, including the
  // negative index. Missing values, trace, estimates and assumed zeros differ.
  const missing = json('src/folios/chemistry-missing.json')
  const methods = new Set()
  let columnValues=0,withBreakdown=0
  for (const [bank,tab,prefix,count] of [
    ['legacy','food','',2328],['foundation','composition','F',184],
    ['taiwan','local','',1192],['japan','composition','J',1192]
  ]) {
    const db = json('public/data/chemistry-'+bank+'.json')
    const known = [...rawTables.get(tab).keys()].filter(id=>id.startsWith(prefix))
    assert.equal(Object.keys(db.samples).length,count)
    assert.deepEqual([...Object.keys(db.samples),...missing[bank]].sort(),known.sort())
    withBreakdown+=count
    for(const [id,row] of Object.entries(db.samples)){
      assert.ok(row.length && row.length%3===0)
      let prev=-1
      for(let j=0;j<row.length;j+=3){
        const i=row[j],raw=row[j+1],how=row[j+2]
        assert.ok(Number.isInteger(i)&&i>prev)
        prev=i
        const [group,name,unit,code]=db.columns[i]
        assert.ok(db.categories[group] && name && code)
        assert.ok(['g','mg','µg'].includes(unit))
        assert.match(raw,/^(?:\d+(?:\.\d+)?|Tr|\((?:\d+(?:\.\d+)?|Tr)\))†?$/)
        if(how)assert.ok(db.methods[how])
        if(how==='Z')assert.equal(Number(raw),0)
        methods.add(how)
        if(bank!=='japan')assert.ok(!/[Tr()†]/.test(raw),id)
        columnValues++
      }
    }
  }
  assert.deepEqual([withBreakdown,columnValues],[4896,121115])
  assert.ok(['Z','A','BNA','AS',''].every(m=>methods.has(m)))
  const usTopic = id => (id.startsWith('F') ? bySource.composition : bySource.food)[id]
  const {numbers,scientific,shared} = json('src/folios/us-reference.json')
  assert.equal(Object.keys(scientific).length,503)
  assert.equal(scientific['170921'],'Coriandrum sativum')
  assert.equal(numbers['170921'],'2012')
  assert.deepEqual(
    set(Object.keys(numbers)),
    set([...rawTables.get('food').keys(), ...[...rawTables.get('composition').keys()].filter(id=>id.startsWith('F'))])
  )
  assert.equal(shared.length,139)
  const {basisNote} = await server.ssrLoadModule('/src/sample-basis.js')
  for(const id of ['J15118','J15119','J15120']) assert.ok(!bySource.composition[id])
  for(const id of ['J15117','J15121'])assert.match(basisNote(id),/每 100 克可食部分/)
  // Every row of the local MEXT and Foundation editions has an identified
  // topic. Form/serving state and raw ID survive translation and grouping.
  const japan = [...rawTables.get('composition').keys()].filter(id=>id.startsWith('J'))
  assert.equal(japan.length,1375)
  assert.equal(rawTables.get('composition').size,1669)
  for(const id of rawTables.get('composition').keys())assert.ok(bySource.composition[id],id)
  assert.ok(!book.B1018 && !bySource.composition.J18037)
  const mealComparison = (key,a,b)=>{
    const rows=book[key].samples
    const picks=[a,b].map(id=>rows.findIndex(row=>row[1]===id))
    assert.ok(picks.every(i=>i>=0),key)
    const entries=picks.map(i=>rawTables.get(rows[i][0]).get(rows[i][1]))
    return readingTable(key,rows,picks,entries)
  }
  // Food identity, processing and laboratory weights must survive consolidation.
  for(const [id,key] of [
    ['169816','B1175'],['169817','B1175'],['169820','B1174'],['168994','B1176'],
    ['169694','B1195'],['169750','B1194'],['169713','B1234']
  ]) assert.equal(bySource.food[id],key,id)
  assert.ok(!bySource.food['174532'] && !book.B1149)
  assert.match(book.B1176.caution,/35195/)
  assert.equal(bySource.local.A0420101,'S174')
  assert.equal(bySource.composition.J01070,'B1199')
  assert.equal(bySource.composition.J02030,'B1202')
  assert.notEqual(bySource.composition.J02030,bySource.composition.J01158)
  for (const id of ['jmedginkad','jmedginkeg','jmedricestarch','jmedfivestarch','jmedricebran']) assert.equal(microscopeRoles(id),'微末')
  for (const id of ['jmedricemicroa','jmedricemicrob']) assert.equal(microscopeRoles(id),'微剖')
  for (const key of ['B1126','B1130','B1146','B1368','B1369','B1370','B1371','B193','B1373','B1363','B1364'])
    assert.ok(!book[key] && !volume.has(key), key)
  for(const [table,id,key] of [
    ['food','168446','B1390'],['composition','F2261422','B1390'],['local','B0720101','S179'],
    ['composition','J02034','S179']
  ]) assert.equal(bySource[table][id],key)
  assert.equal(book.B1390.photos[0][0],'jmedspudpans')
  for(const id of ['jmedspudmicro','jmedspudsems'])assert.equal(microscopeRoles(id),'微末')
  for(const id of ['jmedcocoabutter','jmedgumgel','jmedlumiapeel','jmedlumiacell'])assert.equal(microscopeRoles(id),'微剖')
  const {stages, powderStudy} = await server.ssrLoadModule('/src/powder.js')
  assert.equal(stages.length,10)
  assert.deepEqual(stages.map(([c,s])=>[+c,+s]),[
    [80.11,68.57],[70.18,61.57],[61.99,56.84],[55.45,54.20],[52.92,50.627],
    [51.94,49.77],[49.94,49.30],[50.64,48.82],[49.25,48.04],[49.42,47.47]
  ])
  assert.match(stages[8][3], /苦/)
  assert.equal(powderStudy('M86'), '')
  const sheet = powderStudy('M66', x => x)
  assert.equal((sheet.match(/data-powder/g)||[]).length,10)
  assert.equal((sheet.match(/src="jmedpsealcolor"/g)||[]).length,20)
  assert.match(sheet,/50\.627/)
  assert.equal(microscopeRoles('jmedhuoxflower'),'微末')
  assert.equal(microscopeRoles('jmedpsealcolor'),'')
  for (const [k,id,role] of [['M66','jmedpsealcolor','粉'],['M86','jmedhuoxflower','粉'],['M73','jmedpagodapair','花'],['C27','jmedcitrontree','株']]) {
    assert.ok(book[k].photos.some(t=>t[0]===id && t[1]===role))
  }
  // No restaurant dish or linked sodium survey should return as a spice sample.
  for (const id of ['168072','168083','167678','167668','167675','167676','167674','167679','168080','168082','168084','167677'])
    assert.ok(!bySource.food[id] && !rawTables.get('food').has(id), id)
  assert.match(mealComparison('B1466','167953','167957'),/原汁比例/)
  assert.match(mealComparison('S107','170274','170273'),/分组权重/)
  for (const id of ['J12017','J12006','J12010','J12022','J12018','J12019','J15115','J15116']) assert.ok(!bySource.composition[id])
  for (const id of ['K0150301','K0123201','K0214102','K0214801','Q6100101','Q6100201','Q6100301','Q6100501']) assert.ok(!bySource.local[id])
  assert.ok(!json('src/photos.json')['91-39'] && !media['p91-39'])
  for (const [tab,id,key,word] of [
    ['food','170921','C79',/干/], ['food','170922','C79',/双悬果/],
    ['composition','J02018','K151',/蒸过/], ['local','E5300105','K216',/罗马/]
  ]) assert.match(book[key].photos.find(ph=>ph[0]===records.thumbnail[tab][id])?.[2],word,id)
  assert.match(json('src/photos.json')['73-31'][1],/^Matcha stone mill /)
  assert.deepEqual(json('src/photos.json')['73-31'].slice(1),media['p73-31'])
  assert.match(book.C72.photos.find(row=>row[0]==='p73-31')[2],/石磨/)
  assert.match(book.C278.photos.find(row=>row[0]==='p30-2')[2],/花瓣/)
  // A zero, a missing result, a trace and an estimate are four separate observations.
  const { waterValue, waterLine } = await server.ssrLoadModule('/src/moisture.js')
  const water = json('src/folios/water.json')
  let nulls = 0
  const measures = json('public/data/measures.json')
  for (const tab of ['food', 'composition', 'local']) {
    for (const id of rawTables.get(tab).keys()) {
      const amount = waterValue(tab,id)
      assert.ok(Object.hasOwn(water,tab+'/'+id))
      assert.equal(water[tab+'/'+id], amount)
      if (amount === null) {
        nulls++
        assert.match(waterLine(tab,id),/未列/)
        assert.doesNotMatch(waterLine(tab,id),/width:/)
      } else if (amount !== 'Tr') {
        assert.match(amount,/^(?:\d+(?:\.\d+)?|\(\d+(?:\.\d+)?\))$/)
        const grams = Number(amount.replace(/[()]/g,''))
        assert.ok(grams>=0 && grams<=100)
        if(tab==='food')assert.equal(grams,measures[id][0])
      }
    }
  }
  assert.equal(Object.keys(water).length,5408)
  assert.equal(nulls,9)
  assert.equal(waterValue('food','170921'),'7.30')
  assert.equal(waterValue('food','169997'),'92.2')
  assert.equal(waterValue('food','170922'),'8.86')
  assert.equal(waterValue('composition','F1104647'),'63.1')
  assert.match(waterLine('composition','J03005'),/微量 Tr/)
  assert.doesNotMatch(waterLine('composition','J03005'),/width:/)
  assert.match(waterLine('composition','J01090'),/83\.0 g（推定）/)
  assert.equal(waterLine('composition','J15118'),'')
  assert.equal(waterLine('world','J04006'),'')
  const collisions=[...rawTables.get('local').keys()].filter(id=>rawTables.get('composition').has(id))
  assert.deepEqual(collisions,[])
  for(const id of ['J04006','J04010','J04024','J04031','J04099']){
    assert.ok(bySource.composition[id] && !bySource.local[id])
    assert.equal(waterValue('local',id),undefined)
    assert.equal(waterLine('local',id),'')
  }
  assert.equal(waterValue('composition','J04006'),'39.3')
  const cilantro=mealComparison('C79','169997','170921')
  assert.match(cilantro,/waterChart[\s\S]*?92\.2 g[\s\S]*?7\.30 g/)
  assert.doesNotMatch(cilantro,/NaN|undefined/)
  assert.ok(!bySource.local.P0400301 && !bySource.local.R9901101)
  // Every local sample opens its own source-specific view within a topic.
  assert.equal(rawTables.get('local').size,1195)
  for (const id of rawTables.get('local').keys()) {
    const key=bySource.local[id]
    assert.ok(key && book[key].samples.some(s=>s[0]==='local'&&s[1]===id), id)
  }
  for (const id of ['E9900501','E9900601','F0910101','G9000101','G9000301','G9000401']) {
    const entry=book[bySource.local[id]]
    assert.equal(entry.caution,'names')
    assert.equal(entry.photos[0][0],'vassay'+id)
    assert.ok(entry.photos[0][1].includes('图'))
    assert.ok(entry.photos.slice(1).every(p=>p[3]==='源'))
  }
  assert.notEqual(bySource.local.G0500101, bySource.local.G9000101)
  // Former animal samples and mixed dishes must not resolve, even by legacy ID.
  for(const id of ['R6800101','R6800401','R4400501']) assert.ok(!bySource.local[id])
  for(const id of ['J18008','J18019','J18010','J18021','J18005','J18004','F324317']) assert.ok(!bySource.composition[id])
  for(const key of ['B1027','B1045','B986','B1533','B1539','B1537','B1541','B1543']) assert.ok(!book[key])
  const rice = mealComparison('B1037','R1310101','R1300101')
  assert.match(rice,/粉量和加水量/)
  assert.match(rice,/<td>444<\/td><td>62<\/td>/)
  assert.doesNotMatch(rice,/comparisonSummary/)
  assert.match(basisNote('R4500401'),/沥/)
  assert.match(basisNote('R4100501'),/未煮/)
  // Compare different plant samples in both directions and preserve all measured cells.
  for(const [key,left,right] of [
    ['K221','170390','E3200201'],['C79','170921','J06385'],['C90','172239','173475'],['B1390','168446','F2261422']
  ]) for(const [a,b] of [[left,right],[right,left]]){
    const comparison=mealComparison(key,a,b)
    assert.match(comparison,/waterChart/)
    assert.doesNotMatch(comparison,/undefined|NaN/)
    assert.equal((comparison.match(/<td>/g)||[]).length,20)
  }
  const checkedNumbers = new Set()
  for(const [before,after] of shared){
    assert.equal(numbers[before[0]],numbers[after[0]])
    checkedNumbers.add(numbers[before[0]])
    const key=usTopic(before[0])
    assert.ok(key,before[1])
    assert.equal(key,usTopic(after[0]),before[1])
    for(const [tab,entry,other] of [['food',before,after],['composition',after,before]]){
      const [id,title,kcal]=entry
      const raw=rawTables.get(tab).get(id)
      assert.equal(title,tab==='food'?raw[1]:raw[3])
      assert.equal(kcal,tab==='food'?raw[3]:raw[5][0])
      const detail=sameTitle(tab,raw)
      assert.ok(detail.includes('NDB '+numbers[id]),id)
      assert.ok(detail.includes('data-act="namesake:'+other[0]+'"'),id)
      const rows=book[key].samples
      const chosen=startingPair(rows,tab,id)
      assert.deepEqual(chosen.map(i=>rows[i][1]),[id,other[0]])
    }
  }
  assert.equal(checkedNumbers.size,139)
  for(const [tab,query,expected] of [
    ['food','NDB 02012','170921'],['food','NDB 11116','170390'],
    ['composition','NDB11116','F2685572'],['composition','FDC 2258588','F2258588']
  ]){
    const table=await data(tab)
    assert.deepEqual(collate(tab,table,query).hits.map(i=>String(table.rows[i][0])),[expected])
  }
  for(const [,left,right] of json('src/folios/matched.json')) {
    const key = usTopic(left[0])
    assert.ok(key, left[1])
    assert.equal(key, usTopic(right[0]), right[1])
    assert.notEqual(left[0], right[0])
    for(const [one,other] of [[left,right],[right,left]]){
      const [tab,id]=partner(one[0])
      assert.equal(id,other[0])
      const html=sameTitle(tab,rawTables.get(tab).get(id))
      assert.ok(html.includes(one[0].replace(/^F/,'')))
    }
  }
  for (const key of volume.keys()) {
    const entries=book[key].samples
    const match=startingPair(entries)
    if(match){
      const pair=match.map(i=>entries[i])
      const rows=pair.map(([tab,uid])=>rawTables.get(tab).get(uid))
      const html=readingTable(key,entries,match,rows)
      assert.doesNotMatch(html,/undefined|NaN/)
      assert.match(html,/维生素 C <small>mg/)
      assert.equal((html.match(/<td>/g)||[]).length,20)
      for (const [i,entry] of pair.entries()){
        const [tab,uid]=entry
        const original=rows[i]
        const values=tab==='food'?original.slice(3,13):tab==='local'?original.slice(7,17):original[5]
        assert.equal(values.length,10,uid)
        const cells=[...html.matchAll(/<td>(.*?)<\/td>/g)].map(([,s])=>s)
        for (const [j,v] of values.entries()){
          assert.equal(cells[2*j+i],v==null||['','-','—'].includes(String(v).trim())?'—':String(v),tab+uid)
        }
      }
    }
    const { us, cn, local } = regions
    const expected =
      us.has(key) && (cn.has(key) || local.has(key))
        ? [true, cn.has(key), local.has(key)]
        : undefined
    assert.deepEqual(common[key], expected, key)
    const ref=Object.hasOwn(china,key)
    const main=cn.has(key)||ref
    const tw=local.has(key)
    const marketsForTopic=[main||tw,main,tw,main&&tw,ref].map(flag=>us.has(key)&&flag)
    assert.deepEqual(markets.map(m=>overlap(key,m)),marketsForTopic,key)
  }
  assert.equal(
    overlapCounts[0],
    overlapCounts[1] + overlapCounts[2] - overlapCounts[3],
  )
  assert.deepEqual(overlapCounts,[300,252,243,195,201])
  for (const k of ['B882','B885','B883','B887']) assert.ok(!volume.has(k))
  assert.equal(bySource.food['173161'], 'B843')
  assert.ok(!bySource.local.Q4300101 && !bySource.food['167667'] && !bySource.local.Q4100401)
  assert.equal(bySource.food['170250'], 'B844')
  assert.equal(bySource.local.Q0100101, 'B811')
  for (const [id, kcal, label] of [
    ['169997', 23, '鲜香菜叶'],
    ['170921', 279, '香菜干叶'],
    ['170922', 298, '芫荽籽'],
  ]) {
    assert.equal(bySource.food[id], 'C79')
    const sample = book.C79.samples.find(([t, u]) => t === 'food' && u === id)
    assert.equal(sample[2], label)
    assert.equal(sample[5], kcal)
    assert.match(
      recordHtml('food', (await recordByUid('food', id)).id),
      new RegExp('dialogTitle">' + label),
    )
  }
  assert.match(
    book.C79.photos.find(([id]) => id === records.thumbnail.food['170921'])[2],
    /干/,
  )
  assert.equal(bySource.local.E4000101, 'C79')
  assert.ok(
    searchFields(volume.get('C79')).join('').includes('coriander leaf, dried'),
  )
  for (const key of ['L1', 'L6', 'L11', 'L15'])
    assert.equal(book[key].caution, 'conflict')
  assert.equal(bySource.notices['2517:6:8'],'B1551')
  assert.equal(bySource.notices['2517:2:7'],'B27')
  assert.equal(bySource.notices['2517:3:18'],'K202')
  assert.equal(bySource.notices['2517:3:15'],'B1729')
  assert.equal(bySource.notices['2579:r1'],'B1737')
  assert.equal(bySource.notices['2579:r2'],'B1737')
  for (const [id,key] of [['3238:r5','B1793'],['2617:r2','B1807'],['2517:4:6','B1840'],['2517:4:4','B1893'],['3238:r2','B1903'],['3273:r1','B1902'],['2517:3:2','B1902']]) {
    assert.equal(bySource.notices[id],key)
    assert.ok(!Object.values(bySource.med).includes(key))
  }
  {
    const notices=await data('notices')
    const {extraDetail}=await server.ssrLoadModule('/src/catalogs.js')
    for (const id of ['3273:r1','2517:3:2']) {
      const i=notices.rows.findIndex(r=>r[0]===id)
      const {content}=extraDetail('notices',i,notices,(a,b)=>a+b)
      assert.match(content,/10 克的要求已取消/)
      assert.match(content,/不包括婴幼儿食品/)
      assert.match(content,/t20260528_3275/)
      if(id==='2517:3:2')assert.match(content,/旧公告/)
    }
  }
  assert.notEqual(bySource.crops['Lycium chinense'],bySource.crops['Lycium barbarum'])
  assert.equal(volume.get('B1819').sci,'Lycium chinense')
  assert.equal(volume.get('M44').sci,'Lycium barbarum')
  assert.match(book.B1903.caution,/孕妇/)
  assert.match(book.B1807.part,/块茎/)
  assert.ok(nameNotesByKey.get('B1689').topics.includes(volume.get('B1769')))
  for (const p of volume.values()) {
    // Whole aliases may contain two repeated words, but never three copies of a phrase.
    assert.doesNotMatch((p.alias||'')+' ',/(?<!\S)((?:\S+ ){1,64}?)\1{2,}/u,p.key)
  }
  assert.equal(bySource.notices['3273:r6'],'B1589')
  assert.equal(bySource.notices['2517:3:9'],'B1589')
  assert.equal(bySource.notices['3273:r5'],'K117')
  assert.equal(bySource.notices['3204:r1'],'K117')
  const noticeIds = new Set(json('public/data/notices.json').rows
    .filter(r=>r[2]==='新食品原料').map(([id])=>id))
  assert.ok(Object.keys(bySource.notices).length>=20)
  for(const [uid,key] of Object.entries(bySource.notices)){
    assert.ok(noticeIds.has(uid),uid)
    assert.equal(book[key].references.filter(([tab,id])=>tab==='notices'&&id===uid).length,1)
  }
  assert.ok(!Object.values(bySource.med).includes('B1588'))
  for(let i=1545;i<=1589;i++){
    const id='B'+i
    assert.ok(book[id].photos.length>=2&&observations[id]&&book[id].literature.length>=2,id)
  }
  assert.ok(!bySource.sea && !records.thumbnail.sea)
  assert.equal(Object.keys(bySource.forms).length,1107)
  for (const [uid,key] of Object.entries(bySource.forms)) {
    assert.ok(book[key].references.some(([source,id]) => source === 'forms' && uid === id))
  }
  for (const [uid, key, caption] of [
    ['03000223', 'C79', /香菜叶/],
    ['03000224', 'C79', /芫荽.*干果/],
    ['00005229', 'C77', /外果皮/],
  ]) {
    assert.equal(bySource.forms[uid], key)
    const current = records.thumbnail.forms[uid]
    assert.match(book[key].photos.find(([id]) => id === current)[2], caption)
    assert.match(recordHtml('forms', (await recordByUid('forms', uid)).id), /FoodOn 术语/)
  }
  for (const key of ['S127','S129','S130','T111','T143','S151']) assert.ok(!volume.has(key) && !book[key])
  for (const name of ['乌梢蛇','牡蛎','阿胶','鸡内金','蜂蜜','蝮蛇']) assert.ok(!bySource.med[name])
  assert.equal(linked,9755)
  console.log(
    'OK ·',
    linked,
    'source entries checked, overlaps (union, mainland, TW, intersection, mainland composition)',
    overlapCounts,
  )
} finally {
  globalThis.fetch = original
  await server.close()
}
