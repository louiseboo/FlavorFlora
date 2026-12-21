import { btn, esc, link, icon } from './ui'

// The three catalogues use different classification dates. Cross-references do
// not replace a source identifier, a food use or a regulatory name.
const status = {
  Accepted: '接受名',
  Synonym: '异名',
  Unplaced: '分类位置未定',
  'Artificial Hybrid': '人工杂交种',
  Illegitimate: '不合法名',
  Invalid: '未有效发表',
  'Local Biotype': '地方生物型',
}
const belts = {
  'wet tropical': '湿润热带',
  'seasonally dry tropical': '季节性干旱热带',
  temperate: '温带',
  subtropical: '亚热带',
  'desert or dry shrubland': '荒漠或干旱灌丛',
  'subalpine or subarctic': '亚高山或亚北极',
  'montane tropical': '热带山地',
  'subtropical or tropical': '亚热带或热带',
}
const habitats = {
  Freshwater: '淡水',
  Marine: '海水',
  Brackish: '半咸水',
  Terrestrial: '陆生',
}
const aquaticClass = {
  Teleostei: '真骨鱼类', Bivalvia: '双壳类', Gastropoda: '腹足类',
  Malacostraca: '软甲类', Elasmobranchii: '板鳃类', Cephalopoda: '头足类',
  Chondrostei: '软骨硬鳞鱼类', Holothuroidea: '海参类', Echinoidea: '海胆类',
  Crocodylia: '鳄类', Thecostraca: '鞘甲类', Holocephali: '全头类',
  Holostei: '全骨鱼类', Ascidiacea: '海鞘类', Amphibia: '两栖类',
  Scyphozoa: '钵水母类', Myxini: '盲鳗类', Polychaeta: '多毛类',
}
const waterStatus = {
  accepted: '接受名', unaccepted: '非接受名',
  'superseded combination': '原组合已变更',
  'junior subjective synonym': '次主观异名',
  'misspelling - incorrect subsequent spelling': '后续拼写有误',
  'alternative representation': '另一种写法',
  'superseded rank': '分类等级已变更',
}
const wcvp = 'https://doi.org/10.34885/egs6-cp24'
const taxon = id => 'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:' + encodeURIComponent(id)
const wo = id => 'https://www.marinespecies.org/aphia.php?p=taxdetails&id=' + id
const facts = rows => rows.filter(r => r[1]).map(([title, value]) =>
  ' <div class="identityFact"><span>' + title + '</span><span>' + value + '</span></div>').join('')
const latin = (name, author = '') => '<i lang="la">' + esc(name) + '</i>' + (author ? ' ' + esc(author) : '')
const footnotes = (title, body) => '<details class="identityNotes"><summary>' + title + '</summary>' + body + '</details>'

function identityKey(sc, aquatic, catalogues) {
  if (aquatic) return catalogues.aquatic[sc]?.[5]
  const row = catalogues.nomenclature.records[sc]
  if (!row || !(row[0] === 'Accepted' || row[2])) return
  return (row[2] || row[1])[2]
}

export function relatedNames(d, tab, db) {
  const byName = new Map()
  const matched = new Map()
  const byGroup = new Map()
  const aquatic = tab === 'sea'
  const idx = aquatic ? 2 : tab === 'crops' ? 0 : 1
  d.rows.forEach((r, i) => {
    const sc = r[idx]
    byName.set(sc, i)
    const key = identityKey(sc, aquatic, db)
    if (!key) return
    if (!byGroup.has(key)) byGroup.set(key, [])
    byGroup.get(key).push(sc)
  })
  for (const group of byGroup.values()) {
    if (group.length > 1) for (const name of group) matched.set(name, group.filter(sc => sc !== name))
  }
  return { byName, matched }
}

function namesAt(db, sc) {
  const entry = db.nomenclature?.records[sc]
  if (!entry) return []
  const accepted = entry[2] || entry[1]
  return db.nomenclature.aliases[accepted[0]] || []
}

export function fieldTerms(db, sc, aquatic = false) {
  const [list, usage, simplified] = db.otherNames[sc] || []
  const terms = [list?.[1], list?.[2], simplified, ...(usage || []).flatMap(x => x.slice(2))]
  if (aquatic) {
    const row = db.aquatic[sc]
    if (row) terms.push(row[3], row[6], row[7], row[8], row[9], aquaticClass[row[7]], ...row[10].map(k => habitats[k]))
  } else {
    const record = db.nomenclature.records[sc]
    if (record) terms.push(record[2]?.[0], record[3]?.[0], ...namesAt(db, sc).map(v => v[0]))
  }
  return terms.join('¦')
}

// Keep a regional spelling next to the source that used it.
const variants = text => text?.split('、').filter(name => !/[\ue000-\uf8ff]/.test(name)).join('、')
function regional(db, sc) {
  const row = db.otherNames[sc]
  if (!row) return ''
  const [name, other] = row
  const notes = []
  if (name) {
    const [id, title, aliases] = name
    notes.push([link('https://taicol.tw/zh-hant/taxon/' + id, 'TaiCOL'),
      [title, variants(aliases)].filter(Boolean).map(esc).join(' · ')])
  }
  for (const [source, code, label, aliases] of other) {
    notes.push([link('https://data.gov.tw/dataset/' + source, source === '134250' ? '鱼类名代码' : '水产图说'),
      esc(label) + (variants(aliases) ? ' · ' + esc(variants(aliases)) : '') + ' <small>' + esc(code) + '</small>'])
  }
  return '<div class="nameSlip"><h4>台湾地区用名</h4>' + facts(notes) +
    '<small>保留资料中的原字形，检索时也可用简体字。' +
    (name ? ' ' + link('https://taicol.tw/zh-hant/policy', 'TaiCOL · CC BY 4.0') : '') +
    (other.length ? ' ' + link('https://data.gov.tw/license', '农业部门开放资料 · 授权第 1 版') : '') +
    '</small></div>'
}

function parallel(d, tab, sc) {
  const matches = d.relatedNames.matched.get(sc)
  if (!matches?.length) return ''
  const links = matches.map(name =>
    btn('quick:' + tab + ':' + d.relatedNames.byName.get(name), latin(name) + icon('ArrowRight', 16), 'sameTaxon')).join('')
  return '<div class="nameSlip"><h4>同一接受名下的其他记录</h4><p>这几条在分类学上指向同一单元。原资料的名称、用途和限制各自保留。</p>' + links + '</div>'
}
function shortName(row) {
  const [name, author, date, id] = row
  return latin(name, author) + ' ' + (id && date ? link(taxon(id), date) : esc(date))
}
function aliasList(db, sc, baseline) {
  const rows = namesAt(db, sc).filter(a => a[0] !== sc && a[3] !== baseline?.[3])
  if (!rows.length) return ''
  const items = rows.map(v => '<li>' + shortName(v) + '</li>').join('')
  return footnotes('另见 ' + rows.length + ' 个异名', '<ul>' + items + '</ul>')
}

export function botanicalNote(db, d, tab, sc) {
  const row = db.nomenclature.records[sc]
  const local = regional(db, sc)
  if (!row) return local
  const [state, self, accepted, basionym] = row
  const [name, author, id, work, year] = self
  const [, , , , , range, climate, parents] = accepted || self
  const note = facts([
    ['原表学名', latin(name, author)],
    ['名称发表', esc([work, year].filter(Boolean).join(' '))],
    ['基名', basionym && shortName(basionym)],
    ['接受名', accepted && (latin(accepted[0], accepted[1]) + ' ' + esc(accepted[4]))],
    ['杂交亲本', esc(parents)],
    ['主要生境', esc(belts[climate] || climate)],
    ['分布记载', esc(range)],
  ])
  return '<section class="scientificCard" aria-label="学名沿革"><header><h3>学名沿革</h3><span>' +
    esc(status[state] || state) + ' · WCVP</span></header>' + note +
    '<p class="sourceAside">年份指这一学名发表的时间。人们认识或食用它，可能早得多。</p>' +
    aliasList(db, sc, basionym) + parallel(d, tab, sc) + local +
    '<div class="authority">' + link(wcvp, '英国皇家植物园邱园 · WCVP 2026') +
    (id ? link(taxon(id), '查名称出处') : '') +
    (accepted?.[2] ? link(taxon(accepted[2]), '查接受名') : '') + '</div></section>'
}

export function aquaticNote(db, d, name) {
  const entry = db.aquatic[name]
  const genus = name.endsWith(' spp.')
  let note = ''
  if (genus) note = '<p>这里的 <i>spp.</i> 把一个属中的多种生物列在一起，无法由此确定某个物种。</p>'
  if (!entry) {
    if (name.includes(' x ')) note = '<p>此处列的是杂交组合。亲本各自的名称和图片不能代表杂交后代。</p>'
    return '<section class="scientificCard"><h3>核对学名</h3>' + note +
      '<p>未和 WoRMS 的分类记录唯一匹配，保留 FDA 原名。</p></section>'
  }
  const [id, authority, state, accepted, author, validID, phylum, cls, order, family, areas, source] = entry
  const label = aquaticClass[cls]
  const body = facts([
    [genus ? '属名' : '原表学名', latin(name.replace(/ spp\.$/, ''), authority)],
    ['接受名', validID !== id && latin(accepted, author)],
    ['分类', [phylum, cls, order, family].filter(Boolean).map(esc).join(' › ')],
    ['环境记录', areas.map(k => habitats[k]).join(' · ')],
  ])
  return '<section class="scientificCard" aria-label="物种与生境"><header><h3>' + (label || '分类与生境') + '</h3><span>' +
    esc(waterStatus[state] || state) + ' · WoRMS</span></header>' + note + body +
    parallel(d, 'sea', name) + regional(db, name) +
    footnotes('分类资料出处', '<p lang="en">' + esc(source) + '</p>') +
    '<div class="authority">' + link(wo(id), '世界海洋物种名录 · ' + id) +
    (validID !== id ? link(wo(validID), '查接受名') : '') + '</div></section>'
}
