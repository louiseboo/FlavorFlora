import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { createServer } from 'vite'
import { medicineCSV, spiceOnly } from '../src/medicine-csv.js'

const law = JSON.parse(fs.readFileSync('src/regulations.json', 'utf8'))
const expectedBatches = {
  2002: [87, '78477e1b7bb21adc28281df62261e37aef6f334bec5f68fdbdcb5b1a73a474b0'],
  2019: [6, '74c5212faca01f4abd6e3bb0a4ce395fcd47844503f58b0237d4241cff89a5d3'],
  2023: [9, '87669f1538b065031574f23aebb1319389a774e25e19544c750238e739d1e34c'],
  2024: [4, 'e85fc042cafce9917910d8bb2b832217717fa1a1b80551adb5fb043461a89395'],
}
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => {
    assert.match(path, /^\.\/data\/[a-zA-Z]+\.json$/)
    return new Response(fs.readFileSync('public/' + path.slice(2)))
  }
  const {
    data,
    tabs,
    counts,
    catalogTotal,
    collate,
    recordHtml,
    nutrientTotal,
    relatedGuide,
    relatedCommodity,
  } = await server.ssrLoadModule('/src/atlas.js')
  const { pantryHits, totals } = await server.ssrLoadModule('/src/pantry.js')
  const { medSearchNote } = await server.ssrLoadModule('/src/medicine.js')
  const { guideNotices } = await server.ssrLoadModule('/src/catalogs.js')
  const catalogs = {}
  assert.deepEqual(Object.keys(tabs), Object.keys(counts))
  for (const key of Object.keys(tabs)) {
    const d = await data(key)
    assert.equal(d.rows.length, counts[key], key)
    assert.equal(collate(key, d, '').hits.length, counts[key], key)
    for (const term of ['constructor', '__proto__', 'toString'])
      assert.equal(typeof collate(key, d, term).term, 'string')
    if (d.meta) for (const m of d.meta) assert.ok(m.title && m.cat && m.key && m.line, key + ' ' + m.title)
    catalogs[key] = d
  }
  const { med, guide, gb, cn, codex, composition, notices } = catalogs
  assert.equal(Object.keys(tabs).length, 13)
  assert.equal(catalogTotal, 47055)
  const lookup = (tab, q) => collate(tab, catalogs[tab], q).hits.map((i) => catalogs[tab].rows[i])
  const groups = (d, col) =>
    Object.fromEntries(Object.entries(Object.groupBy(d.rows, (r) => r[col])).map(([k, v]) => [k, v.length]))
  assert.deepEqual(groups(cn, 5), { A: 326, B: 78, M: 35 })
  assert.deepEqual(groups(gb, 2), {
    'A.1': 275,
    'B.2': 380,
    'B.3': 1504,
    'C.1': 37,
    'C.2': 77,
    'C.3': 60,
  })
  assert.deepEqual(groups(notices, 2), {
    新食品原料: 147,
    食品添加剂公告: 333,
  })
  assert.equal(Object.keys(notices.sources).length, 20)
  for (const [, name, , key, i, p] of notices.rows) {
    const row = notices.sources[key]
    assert.match(row[1], /^https:\/\/(www|zwfw)\.nhc\.gov\.cn\//)
    assert.match(row[2 + i], /^https:\/\/(www|zwfw)\.nhc\.gov\.cn\//, name)
    assert.ok(Number.isInteger(p) && p > 0, name)
  }
  assert.deepEqual(groups(composition, 4), { USDA: 294, MEXT: 1375 })
  assert.ok(composition.rows.every((r) => r[1] && r[3] && r[5].length === 10))
  assert.equal(codex.groups.length, 64)
  const baseCodes = new Set(codex.rows.filter((r) => !r[5]).map((r) => r[4]))
  const additions = codex.rows.filter((r) => r[5])
  assert.equal(additions.length, 877)
  assert.equal(additions.filter((r) => r[5] <= 126).length, 684)
  assert.ok(additions.every((r) => r[1] && r[4] && r[5] > 6 && !baseCodes.has(r[4])))
  assert.ok(codex.rows.every((r) => (r[3] || r[1]) && codex.groups[r[2]]))
  assert.equal(lookup('codex', 'FC 2212').length, 2)
  for (const [i, r] of codex.rows.entries())
    if (r[5]) {
      const html = recordHtml('codex', i)
      assert.ok(html.includes('CC BY-NC 4.0') && html.includes('#page=' + r[5]))
      if (r[3]) assert.ok(await relatedCommodity(i), r[3])
    }
  assert.equal(lookup('gb', 'INS 415')[0][1], '黄原胶(又名汉生胶)')
  assert.ok(lookup('gb', '小苏打').some((r) => r[1].includes('碳酸氢钠')))
  assert.ok(lookup('notices', '人参（人工种植）').length)
  assert.ok(lookup('notices', '2026年第7号').length)
  assert.ok(lookup('cn', '油麦菜').length)
  const indian = new Set()
  for (const [i, r] of guide.rows.entries()) {
    const [id, , name, , sci, form, desc] = r
    assert.equal(r.length, 7, id)
    assert.ok(name && form && desc.length >= 20, id)
    if (id.startsWith('IN')) indian.add(+id.slice(2, 4))
    if (sci) assert.ok(await relatedGuide(i), id + ' ' + sci)
    if (guideNotices[id]) assert.ok(lookup('notices', guideNotices[id]).length, id)
  }
  assert.deepEqual(
    [...indian].sort((a, b) => a - b),
    Array.from({ length: 52 }, (_, i) => i + 1),
  )
  assert.equal(guide.rows.length, 366)
  const readingList = JSON.parse(fs.readFileSync('src/guide-sources.json', 'utf8'))
  const byId = new Map(guide.rows.map((row, i) => [row[0], i]))
  for (const [names, url, label] of readingList) {
    assert.equal(new URL(url).protocol, 'https:')
    for (const id of names.split(' ')) {
      assert.ok(byId.has(id), id)
      const html = recordHtml('guide', byId.get(id))
      assert.ok(html.includes(label) && html.includes(url.replaceAll('&', '&amp;')), label)
    }
  }
  for (const id of ['SC47', 'PL22', 'US03', 'SC37', 'SC38', 'VE25', 'FR21', 'FR34']) {
    assert.ok(
      readingList.some(([ids]) => ids.split(' ').includes(id)),
      id,
    )
  }
  const { currentTerms, nextTerms, seasoningRef } = await server.ssrLoadModule('/src/seasoning.js')
  assert.equal(Object.keys(currentTerms).length, 67)
  assert.equal(Object.keys(nextTerms).length, 21)
  const seasonings = { ...currentTerms, ...nextTerms }
  assert.equal(new Set(Object.values(seasonings)).size, 88)
  for (const [term, id] of Object.entries(seasonings)) {
    assert.ok(
      lookup('guide', term).some((r) => r[0] === id),
      term,
    )
    assert.ok(seasoningRef(id).includes('GB/T 12729.1'))
    assert.equal(seasoningRef(id).includes('2027 年 4 月 1 日实施'), term in nextTerms)
  }
  assert.equal(lookup('med', '黄芥子')[0].example, 'Brassica juncea')
  assert.equal(lookup('med', '白芥子').length, 0)
  console.log('OK ·', catalogTotal, 'records in 13 catalogs, 52 spice headings and 20 NHC announcements')

  // Preserve the literal file names and order. Independent source comparison:
  // python scripts/check-medicine.py
  const csv = medicineCSV(law)
  assert.ok(csv.startsWith('\uFEFF'))
  const [header, ...rows] = csv
    .slice(1)
    .trimEnd()
    .split('\r\n')
    .map((line) => line.slice(1, -1).split('","'))
  assert.equal(law.entries.length, 106)
  assert.equal(rows.length, 100)
  assert.equal(med.rows.length, 100)
  assert.equal(med.rows.filter((r) => r.limits).length, 13)
  assert.equal(med.rows.filter((r) => r.plate).length, 27)
  for (const [year, [n, sha]] of Object.entries(expectedBatches)) {
    const names = law.entries.filter(r => r.year === year).map(r => r.name)
    const subset = collate('med', med, '', year).hits.map(i => med.rows[i].name)
    assert.deepEqual(subset, names.filter(n => !['乌梢蛇','蝮蛇','牡蛎','阿胶','鸡内金','蜂蜜'].includes(n)))
    assert.equal(names.length, n)
    assert.equal(createHash('sha256').update(names.join('、')).digest('hex'), sha, year)
  }
  for (const [i, r] of med.rows.entries()) {
    assert.equal(rows[i].length, header.length)
    assert.equal(rows[i][1], r.name)
    assert.equal(rows[i][2], r.year)
    assert.equal(rows[i][8], r.part)
    assert.equal(rows[i][16], r.link)
    assert.equal(rows[i][9].startsWith(spiceOnly), r.year === '2019')
    assert.equal(lookup('med', r.name)[0], r)
    const html = recordHtml('med', i)
    assert.ok(html.includes(r.link) && html.includes(law.management))
    assert.equal(html.includes(spiceOnly), r.year === '2019')
    assert.equal(html.includes('公告附件的安全限量值'), r.year >= '2023')
    if (r.limits) {
      assert.deepEqual(rows[i].slice(11, 16).filter(Boolean), r.limits)
      assert.match(html, /不推荐孕妇/)
    }
  }
  for (const q of [
    '人参',
    '白胡椒',
    '五味子',
    '桃胶',
    '番木瓜',
    '灵芝孢子粉',
    '五指毛桃',
    '重瓣红玫瑰',
    '姜黄素',
    '白姜黄',
  ]) {
    assert.equal(lookup('med', q).length, 0, q)
    assert.match(medSearchNote(q), /未以/)
  }
  for (const [q, official] of Object.entries({
    萝卜: '莱菔子',
    红花: '西红花',
    藏红花: '西红花',
    沙姜: '山柰',
    红枣: '枣（大枣、酸枣、黑枣）',
  })) {
    assert.deepEqual(
      lookup('med', q).map((r) => r.name),
      [official],
    )
    assert.match(medSearchNote(q), /未以/)
  }
  for (const q of ['生姜', '干姜', '大枣', '酸枣', '黑枣', '苦杏仁', '桂圆']) {
    assert.match(medSearchNote(q), /合计为一项/)
  }
  assert.match(medSearchNote('藏红花'), /柱头，仅作为香辛料/)
  assert.doesNotMatch(medSearchNote('<img src=x>'), /<img/)
  console.log('OK · 106 official names, 100 published CSV rows, 6 spice restrictions, 13 dry-limit tables')

  const hits = async (topic, settings = {}) => {
    const { results, errors } = await pantryHits({
      topic,
      query: '',
      source: '',
      section: '',
      ...settings,
    })
    assert.deepEqual(errors, [])
    return results
  }
  const identification = await hits('grain', {source:'crops',section:'辨识档案 · 勿食'})
  assert.deepEqual(identification.map(({d,i})=>d.rows[i][0]).sort(),['Alocasia cucullata','Alocasia macrorrhizos','Arum italicum','Arum maculatum','Cucurbita foetidissima','Joannesia princeps','Lathyrus odoratus','Lecythis minor'])
  // Ricinus retains a warning in the complete crop register. Keep it
  // out of the culinary selection, even with a direct name search.
  for (const topic of ['spice','vegetable','ingredients'])
    assert.deepEqual(await hits(topic, {source:'crops',query:'Ricinus communis'}), [])
  const studies = await hits('grain', {source:'crops',section:'作物观察'})
  const studyNames = studies.map(({d,i})=>d.rows[i][0])
  for(const name of ['Vigna glabrescens','Arachis pintoi','Vicia articulata']) assert.ok(studyNames.includes(name), name)
  const research = await hits('grain', {source:'crops',section:'实验样品'})
  assert.deepEqual(research.map(({d,i})=>d.rows[i][0]), ['Vicia ervilia'])
  for (const [topic, terms] of Object.entries({
    spice: [
      '五指毛桃',
      '花椒面',
      '胡荽籽',
      '香蜂草',
      '卡宴辣椒',
      '香荚兰豆',
      '孜然',
      '白胡椒',
      '咖喱叶',
      '五香粉',
      '草豆蔻',
    ],
    fruit: ['秋月梨', '乌梅', '沃柑', '香水柠檬', '水果玉米', '百香果', '覆盆子', '菠萝蜜', '山竹'],
    vegetable: [
      '鸡毛菜',
      '豌豆尖',
      '红菜苔',
      '海带',
      '裙带菜',
      '水果玉米',
      '油麦菜',
      '羽衣甘蓝',
      '花椒芽',
      '西兰花',
      '羊肚菌',
      '鸡油菌',
    ],
    grain: ['皮大麦', '斯佩尔特', '水果玉米', '黑麦', '高粱', '薏米', '藜麦', '莜麦粉'],
    ingredients: [
      '食用盐',
      '小麦低聚肽',
      '豌豆蛋白',
      '酵母蛋白',
      '发酵剂',
      '小苏打',
      '酵母',
      '果胶',
      'INS 415',
      '枫树汁',
    ],
  })) {
    const rows = await hits(topic)
    assert.equal(rows.length, totals[topic], topic)
    assert.equal(new Set(rows.map(({ t, i }) => t + i)).size, rows.length)
    assert.ok(
      rows.every((r) => r.cat),
      topic,
    )
    assert.ok(
      rows.every(({ t, d, i }) => t !== 'codex' || d.rows[i][6] !== 'ref'),
      topic,
    )
    assert.equal((await hits(topic, { query: '罂粟籽' })).length, 0, topic)
    for (const query of terms) assert.ok((await hits(topic, { query })).length, topic + ' ' + query)
  }
  assert.equal(nutrientTotal, 5408)
  assert.equal(nutrientTotal, catalogs.food.rows.length + composition.rows.length + catalogs.local.rows.length)
  assert.deepEqual(Object.keys(totals).sort(), ['fruit','grain','ingredients','med','spice','vegetable'])
  assert.equal((await hits('protein')).length, 0)
  for (const id of ['AN12','DA18','KA52','KA34','KA38','KA26']) assert.ok(!byId.has(id))
  for (const code of ['E120','E428','E901','E904']) assert.equal(catalogs.additives.byCode.has(code), false)
  const filtered = await hits('spice', {
    source: 'guide',
    section: '复合调味',
  })
  assert.equal(filtered.length, 16)
  assert.ok(filtered.every((r) => r.t === 'guide' && r.cat === '复合调味'))
  console.log('OK · all topic counts, example searches and', nutrientTotal, 'nutrient samples')
} finally {
  globalThis.fetch = original
  await server.close()
}
