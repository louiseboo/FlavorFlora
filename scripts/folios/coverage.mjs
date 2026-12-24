// Rebuild the public, human-readable plate register using the same IDs as the website.
import fs from 'node:fs'
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const cards = read('src/folios/index.json')
const { spices, common, bySource } = read('src/folios/lookup.json')
const dossiers = read('public/data/dossiers.json')
// A small companion index keeps the US catalogue searchable before loading the illustrated book.
const foodLabels = Object.fromEntries(Object.values(dossiers).flatMap(({ samples = [] }) =>
  samples.filter(([tab,,label]) => tab === 'food' && label).map(([,id,label,,state]) => [id,[label,state]])))
fs.writeFileSync('public/data/foodLabels.json', JSON.stringify(foodLabels)+'\n')
const media = read('public/data/plateCredits.json')
const med = read('src/regulations.json').entries
const mainland = read('src/folios/mainland.json')
const us = new Set(Object.values(bySource.food))
for (const [id, k] of Object.entries(bySource.composition)) if (id.startsWith('F')) us.add(k)
const sameOrigin = new Map()
for (const plate of cards) if (plate[3]) sameOrigin.set(plate[3], [...(sameOrigin.get(plate[3]) || []), plate[0]])
const originLinks = new Set()
const linkedComposition = Object.keys(mainland).filter(k=>us.has(k))
const buckets = [
  ['原株与生境', '株田芽'],
  ['花与叶', '花叶穗'],
  ['籽实与核', '籽核'],
  ['果与外壳', '果壳'],
  ['鲜品', '鲜'],
  ['干品', '干'],
  ['粉与碎粒', '粉'],
  ['原料与加工', '源制用'],
  ['CT 断层', '层'],
  ['孢子', '孢'],
  ['其他图版', '图'],
]
const rows = (path) => fs.readFileSync(path, 'utf8').trim().split('\n')
  .filter(line => line && !line.startsWith('#')).map(line => line.split('|'))
const studies = new Map(rows('src/folios/studies.txt').map(([k, ...items]) => [k, items]))
const focus = new Map(rows('src/folios/study-focus.txt').map(([s]) => s.split(' ')))
const relations = new Map(rows('src/folios/materials.txt').map(([k, , ids]) => [k, ids.split(' ')]))
const vouchers = read('src/folios/vouchers.json')
const refs = read('src/folios/study-refs.json')
const roles = { 籽: '籽实', 芽: '芽与繁殖材料', 孢: '孢子', 核: '果核', 叶: '叶片', 源: '原料',
  鲜: '鲜品', 干: '干品', 粉: '粉与碎粒', 制: '加工', 部: '部位', 壳: '外壳', 株: '植株', 果: '果', 花: '花' }
const register = [
  [
    '主题ID',
    '名称',
    '英文',
    '学名或示例',
    '分类',
    '食药物质文件名目',
    '香辛料名录',
    '各地样本覆盖',
    '图像条目',
    ...buckets.map((a) => a[0]),
    '样本数',
    '资料数',
    '另绘示意（幅）',
    '另绘示意（内容）',
    '绘图参考资料',
    '香港标本馆链接',
    '原料或辨名对照链接',
    '大陆成分表（外部链接数）',
    '可并排比较的成分样本数',
    '同一学名的其他主题',
    '取材部位（按图版号）',
    '资料图另示形态（按图版号）',
    '直达链接',
  ],
]
const science = new Set(),
  visuals = new Set(),
  c = new Set(spices)
for (const [key, name, en, sc, , , cover, count, groups, , m] of cards) {
  const { photos, samples, literature } = dossiers[key]
  const id = m == null ? key : 'M' + m
  const illustrations = studies.get(id) || []
  const areas = new Set()
  if (mainland[key]) areas.add('中国大陆')
  const records = (samples || []).filter(([source])=>source!=='cn')
  const sameSpecies = (sameOrigin.get(sc) || []).filter(k => k !== key)
  if (sameSpecies.length) originLinks.add(sc)
  for (const [s, u] of samples ?? []) {
    areas.add(
      s === 'composition'
        ? u.startsWith('F')
          ? '美国'
          : '日本'
        : { food: '美国', cn: '中国大陆', local: '台湾地区' }[s],
    )
  }
  const freqs = buckets.map(
    ([, roles]) => photos.filter(([id, r]) => roles.includes(r)).length,
  )
  if (!media[cover] || count !== freqs.reduce((a, b) => a + b)) throw Error(key)
  if (sc) science.add(sc)
  photos.forEach(([id]) => visuals.add(id))
  register.push([
    key,
    name,
    en,
    sc,
    groups.join('、'),
    med[m]?.name || '',
    c.has(key) ? '是' : '',
    [...areas].join('、'),
    count,
    ...freqs,
    samples?.length || 0,
    literature.length,
    illustrations.length,
    [...new Set(illustrations.map(x => roles[x[0]]))].join('、'),
    refs[id]?.length ?? 0,
    vouchers[key]?.length ?? 0,
    relations.get(key)?.length ?? 0,
    mainland[key]?.length ?? 0,
    records.length >= 2 ? records.length : 0,
    sameSpecies.join('、'),
    [
      ...photos.flatMap(([pid, , , also], i) => also?.includes('部') ? [(pid.startsWith('v')?'示意':'资料')+(i+1)] : []),
      ...illustrations.flatMap(([role], i) => role === '部' || focus.get(id)?.includes(role) ? ['另绘'+(1+i)] : []),
    ].join('、'),
    photos.flatMap(([, , , also], i) => {
      const other = also?.replace('部','')
      return other ? [(i+1)+' '+[...other].map(t=>roles[t]||t).join('、')] : []
    }).join('  '),
    'https://louiseboo.github.io/FlavorFlora/#folio/' + key,
  ])
}
const output =
  register
    .map((r) =>
      r.map((x) => String(x).replaceAll(/[\r\n\t]+/g, ' ')).join('\t'),
    )
    .join('\n') + '\n'
if (process.argv.includes('--check')) {
  if (output !== fs.readFileSync('docs/folios.tsv', 'utf8'))
    throw Error(
      'Regenerate docs/folios.tsv with node scripts/folios/coverage.mjs',
    )
} else fs.writeFileSync('docs/folios.tsv', output)
console.log({
  topics: cards.length,
  studies: [...studies.values()].flat().length,
  studiedTopics: studies.size,
  materialLinks: [...relations.values()].flat().length,
  vouchers: new Set(Object.values(vouchers).flat().map(row => row[0])).size,
  scientificNames: science.size,
  frames: cards.reduce((sum, p) => sum + p[7], 0),
  imageIds: visuals.size,
  creditsIncludingSupplements: Object.keys(media).length,
  citations: Object.values(dossiers).reduce(
    (sum, v) => sum + v.literature.length,
    0,
  ),
  records: Object.values(bySource).reduce(
    (n, g) => n + Object.keys(g).length,
    0,
  ),
  crossRegion: new Set([...Object.keys(common), ...linkedComposition]).size,
  paired: Object.values(dossiers).filter(d=>d.samples?.filter(([tab])=>tab!=='cn').length>=2).length,
  mainlandTopics: Object.keys(mainland).length,
  mainlandLinks: Object.values(mainland).flat().length,
  usAndMainlandComposition: linkedComposition.length,
  sharedNames: originLinks.size,
  spiceTopics: spices.length,
  medicine: Object.keys(bySource.med).length,
  shared: Object.values(bySource.med).filter((k) => c.has(k)).length,
})
