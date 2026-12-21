import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createServer } from 'vite'
import sharp from 'sharp'

const json = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const book = json('public/data/dossiers.json')
const media = json('public/data/plateCredits.json')
const slides = json('public/data/fieldMedia.json')
const records = json('src/folios/lookup.json')
const search = json('src/folios/search.json')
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
  const { data, recordHtml, recordByUid, recordPath } =
    await server.ssrLoadModule('/src/atlas.js')
  const { loadFolios, folioHtml, labels, viewer, medium } =
    await server.ssrLoadModule('/src/reader.js')
  const {
    volume,
    sourceUid,
    fromSource,
    picturePath,
    sourcePhoto,
    overlapCounts, markets, overlap, mainlandLinks, regionalMatches,
    searchFields,
    matchesRecord,
  } = await server.ssrLoadModule('/src/folios.js')
  const { startingPair, readingTable, partner, sameTitle } = await server.ssrLoadModule('/src/readings.js')
  const {peerPlates} = await server.ssrLoadModule('/src/kinship.js')
  const { pantryHits } = await server.ssrLoadModule('/src/pantry.js')
  const { illustrations, references, drawStudy } =
    await server.ssrLoadModule('/src/studies.js')
  const { ingredients, materials } =
    await server.ssrLoadModule('/src/materials.js')
  const { comparisonDeck, choosePair, selectInStudy, nextInStudy } =
    await server.ssrLoadModule('/src/shape-room.js')
  const vouchers = json('src/folios/vouchers.json')
  const usedStudies = new Set()
  const withRefs = new Set()
  let drawings = 0, sampleLinks = 0
  await loadFolios(data)
  assert.deepEqual(set(Object.keys(book)), set(volume.keys()))
  assert.deepEqual(set(Object.keys(search.topics)), set(volume.keys()))
  assert.equal(set([...volume.values()].map((p) => p.name)).size, volume.size)
  assert.ok(volume.size >= 1246)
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
  for (const [key, p] of volume) {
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
    assert.equal(p.count, item.photos.length, key)
    assert.equal(p.cover, item.photos[0][0])
    assert.equal(set(item.photos.map(([id]) => id)).size, p.count)
    for (const [j, [id, role, caption]] of item.photos.entries()) {
      assert.ok(
        media[id] && caption && labels[role],
        [key, id, role, caption].join(' '),
      )
      used.add(id)
      slots++
      const html = viewer(key, j)
      assert.ok(html.includes(picturePath(id)))
      assert.doesNotMatch(html, /\bundefined\b|<script|\[object Object\]/i)
    }
    for (const [title, url] of item.literature) {
      assert.ok(title)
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
    assert.ok(deck.length > 1 && essay.includes('compareViews:' + key + ':'), key)
    if (spices.includes(key) || p.medIndex != null)
      assert.ok(plates.length, '补充图版缺失 ' + key)
    if (p.medIndex != null) assert.ok(plates.length, '缺食药物质图示 ' + key)
    for (let i = 0; i < deck.length; ++i) {
      const pair = choosePair(deck, i)
      assert.equal(pair[0], i)
      assert.ok(pair[0] !== pair[1] && deck[pair[1]], key)
      const state = { deck, selected: pair }
      selectInStudy(state, 1, i)
      assert.equal(pair[1], i)
      nextInStudy(state, 0, -1)
      assert.ok(pair[0] !== pair[1] && deck[pair[0]], key)
    }
    const drawingKey = p.medIndex == null ? key : 'M' + p.medIndex
    if (plates.length) usedStudies.add(drawingKey)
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
  assert.deepEqual(usedStudies, set(rows.map(line => line.split('|')[0])))
  assert.deepEqual(withRefs, set(Object.keys(json('src/folios/study-refs.json'))))
  for (const k of Object.keys(vouchers)) assert.ok(volume.has(k), k)
  assert.ok(drawings >= 1354 && sampleLinks >= 444)
  console.log('OK ·', drawings, 'sketches,', sampleLinks, 'material links,',
    set(Object.values(vouchers).flat().map(([id]) => id)).size, 'herbarium records')
  for (const field of ['history', 'shape', 'chem'])
    assert.equal(
      set(Object.values(book).map((d) => d[field])).size,
      volume.size,
      field,
    )
  assert.deepEqual(used, set(Object.keys(media)))
  const cabinet = new Set()
  for (const [id, row] of Object.entries(media)) {
    assert.equal(row.length, 5)
    assert.ok(row.every(Boolean), id)
    web(row[3])
    web(row[4])
    assert.match(row[2], /^(CC BY|CC0|Public domain)/, id)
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
  assert.equal(results.length, 1154)
  const keys = results.map(({ d, t, i }) => {
    const p = fromSource(t, d.rows[i])
    assert.ok(p?.groups.includes('香辛料'), t + ' ' + i)
    return p.key
  })
  assert.deepEqual(set(keys), set(spices))
  assert.equal(spices.length, 579)
  const { rows: medicine } = await data('med')
  assert.equal(set(Object.values(bySource.med)).size, 106)
  for (const [idx, h] of medicine.entries()) {
    const p = fromSource('med', h)
    assert.equal(p.medIndex, idx, h.name)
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

  let linked = 0
  assert.equal(siblingSets.size,68)
  assert.equal(Object.keys(china).length,311)
  assert.equal(linkIDs.size,490)
  assert.ok(compareCount>=567,compareCount)
  const rawTables = new Map()
  const regions = { cn: new Set(), local: new Set(), us: new Set() }
  for (const [tab, index] of Object.entries(bySource)) {
    const { rows } = await data(tab)
    if(['food','local','composition'].includes(tab))
      rawTables.set(tab,new Map(rows.map(row=>[String(row[0]),row])))
    const seen = new Set()
    for (const [i, row] of rows.entries()) {
      const uid = sourceUid(tab, row)
      const key = index[uid]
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
        if (tab === 'food') assert.equal(sample[5], row[3])
        if (tab === 'cn') assert.equal(sample[5], null)
      }
      linked++
    }
    assert.deepEqual(seen, set(Object.keys(index)), tab)
  }
  for(const [,left,right] of json('src/folios/matched.json')) {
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
  assert.ok(overlapCounts[0] >= 322)
  assert.deepEqual(overlapCounts,[346,299,290,243,236])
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
  assert.ok(Object.keys(bySource.sea).length >= 41)
  assert.ok(Object.keys(bySource.forms).length >= 1356)
  for (const [name, tab] of [['sea', bySource.sea], ['forms', bySource.forms]]) {
    for (const [uid, key] of Object.entries(tab)) {
      assert.ok(book[key].references.some(([source, id]) => source === name && uid === id))
      if (name === 'sea') {
        const { id } = await recordByUid('sea', uid)
        const raw = (await data('sea')).rows[id]
        assert.equal(volume.get(key).sci, raw[2])
        assert.deepEqual(book[key].seaNames.slice(0, 2), [raw[6], raw[4]])
        assert.ok(recordHtml('sea', id).includes('FDA · 核对名称限制'))
      }
    }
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
  assert.ok(book.S129.seaNames[2].includes('尼羅吳郭魚'))
  assert.equal(bySource.sea['?set=SeafoodList&id=Gadus_chalcogrammus'], 'S130')
  assert.ok(book.S130.related.includes('T111'))
  assert.ok(!book.T111.seaNames)
  assert.notEqual(bySource.med['牡蛎'], 'S151')
  assert.equal(volume.get('S127').sci, '')
  assert.equal(volume.get('T143').sci, 'Anguilla japonica')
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
