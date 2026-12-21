// Rebuild the public, human-readable plate register using the same IDs as the website.
import fs from 'node:fs'
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const cards = read('src/folios/index.json')
const { spices, common, bySource } = read('src/folios/lookup.json')
const dossiers = read('public/data/dossiers.json')
const media = read('public/data/plateCredits.json')
const med = read('src/regulations.json').entries
const buckets = [
  ['原株与生境', '株田芽'],
  ['花与叶', '花叶穗'],
  ['籽实与核', '籽果核壳'],
  ['鲜品', '鲜'],
  ['干品', '干'],
  ['粉与碎粒', '粉'],
  ['原料与加工', '源制用'],
  ['其他图版', '图'],
]
const rows = (path) => fs.readFileSync(path, 'utf8').trim().split('\n')
  .filter(line => line && !line.startsWith('#')).map(line => line.split('|'))
const studies = new Map(rows('src/folios/studies.txt').map(([k, ...items]) => [k, items]))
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
  crossRegion: Object.keys(common).length,
  spiceTopics: spices.length,
  medicine: med.length,
  shared: Object.values(bySource.med).filter((k) => c.has(k)).length,
})
