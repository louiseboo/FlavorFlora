import { waterLine } from './moisture'
import { sampleState, basisNote } from './sample-basis'
import { plates, labels, foodGroups, foodUrl, unique, norm } from './data'
import { btn, link, esc, select } from './ui'
import { spiceSearch, seasoningRef } from './seasoning'
import kitchenSources from './guide-sources.json'

export const extraTitles = {
  guide: '厨房笔记',
  cn: '国内分类',
  codex: '国际商品',
  composition: '美日成分',
  gb: '添加剂国标',
  notices: '原料公告',
}
export const extraCounts = {
  guide: 409,
  cn: 478,
  codex: 2556,
  composition: 2962,
  gb: 2362,
  notices: 529,
}
export const hints = {
  guide: '如 草豆蔻、五香粉、乳清蛋白、藜麦',
  cn: '如 油麦菜、羽衣甘蓝、乳双歧杆菌、乳铁蛋白',
  codex: '如 柑橘、罗勒、海鱼、Macadamia',
  composition: '如 牛奶、鸡蛋、とうもろこし、Salmon',
  gb: '如 小苏打、INS 500(ii)、N229、丁香叶油',
  notices: '如 人参、酵母蛋白、阿洛酮糖、2026年第7号',
}
export const descriptions = {
  guide:
    '按厨房里的名字找原料。香辛料从印度香料局的 52 个编号展开，另收各地调味、蛋白原料、谷物和辅料。笔记用来辨名，不能判断准入。',
  cn: '中国文件中的名称示例。分别索引 GB 2763 的食品类别、GB 14880 的营养强化剂及 2022 年第 4 号公告附件 1 的菌种。各自适用范围不同。',
  codex:
    'FAO / WHO 食品法典。农残库选录 1,510 条商品记录，另按 CXA 4-1989 分类文件补查 1,046 条。含组名、别名及仅供核对的非食用线索，不能据此判断安全或准入。',
  composition:
    '美国 USDA Foundation Foods 与日本文部科学省成分表。中文是检索提示，样品以原名为准。通常按每 100 克可食部分列示，日本口香糖按咀嚼溶出物计。各来源的测定方法有差异。',
  gb: 'GB 2760—2024 名称索引。按表 A.1、B.2、B.3、C.1 至 C.3 分列。只提供定位线索，品种组、食品类别、用量、工艺和后续公告须查原文。',
  notices:
    '国家卫生健康委 20 份公告。含 2009—2021 汇总目录的两张表及 2022 年至 2026 年第 7 号的相关公告。保留历次调整，同名可重复。食药物质请另查专录。',
}
const groupNames = {
  'A.1': '食品添加剂（含品种组）',
  'B.2': '食品用天然香料',
  'B.3': '食品用合成香料',
  'C.1': '加工助剂 · 表 C.1',
  'C.2': '加工助剂 · 表 C.2',
  'C.3': '食品用酶制剂',
}
const cnSources = {
  A: 'GB 2763—2026',
  B: 'GB 14880—2012',
  M: '2022 年第 4 号公告',
}
const joined = (...xs) => xs.filter(Boolean).join(' · ')
const govPDF = 'https://gdgrain.gd.gov.cn/attachment/0/561/561845/4506199.pdf'
const cxaFile = 'https://codex.fao.org/restapi/searchstandard/CXA_004e.pdf?lang=en&id=39'
const codexURL =
  'https://codex.fao.org/codex-texts/codex-online-databases/pesticides-residues/commodity-categories'
const mext = 'https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html'
const industryURL =
  'https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/spscs/art/2023/art_b3565d4b5c374b2f91b6c388e593f8f6.html'
const noticeURL = 'https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202208/t20220829_2363.html'
const bacteria =
  'https://www.nhc.gov.cn/sps/c100088/202208/4040243c8bb04d389bc7f9d51963a8c2/files/1734002774074_98813.pdf'
const fortify =
  'https://www.nhc.gov.cn/sps/c100088/201203/100839a08ca743c298c6fcf9c7373680/files/1732844486534_52257.pdf'
// PDF pages 413–416 were compared with the Chinese government source. The
// agriculture centre copy currently has a mismatched TLS certificate.
const cropsURL = 'https://agendapesticidas.asoex.cl/archivos/ENLACES/GB2763-2026ckj.pdf'
const cropsNotice = 'https://nyncw.sh.gov.cn/ncpaqnybz/20260814/4f267e467b904868a83fd68fe239f661.html'

const commonTerms = {
  蛹虫草: '虫草花 北虫草',
  甜叶菊: '甜菊',
  鸡蛋清: '蛋清 卵白',
  酸奶: '酸牛奶',
  酸奶酪: '酸乳',
  花椒油: '藤椒油',
  西兰花: '青花菜 西蓝花 绿花椰菜',
  花椰菜: '花菜 菜花',
  番茄: '西红柿',
  樱桃番茄: '圣女果',
  羽衣甘蓝: '羽衣甘蓝菜 kale',
  芫荽: '香菜 胡荽',
  结球甘蓝: '包菜 圆白菜 卷心菜 洋白菜',
  球茎甘蓝: '苤蓝',
  赤球甘蓝: '紫甘蓝 紫包菜',
  青蒜: '蒜苗',
  蒜薹: '蒜苔',
  黄秋葵: '秋葵',
  茎用莴苣: '莴笋',
  蕹菜: '空心菜 通菜',
  落葵: '木耳菜',
  甘薯: '红薯 地瓜 番薯',
  叶用莴苣: '生菜',
  马铃薯: '土豆 洋芋',
  西葫芦: '角瓜',
  根甜菜: '红菜头 甜菜根',
  菜用大豆: '毛豆',
  食荚豌豆: '荷兰豆',
  山药: '薯蓣类 淮山',
  山葵: '山嵛菜',
  星果: '杨桃',
  枸杞: '枸杞子',
  芡实: '鸡头米',
  粽叶: '箬叶',
  芥蓝: '芥兰',
  菜薹: '菜心 菜苔',
  豆瓣菜: '西洋菜',
  莲藕: '藕',
  荸荠: '马蹄',
  菜豆: '四季豆 芸豆',
  杧果: '芒果',
  鸭梨: '梨',
  猕猴桃: '奇异果',
  西番莲: '百香果',
  番石榴: '芭乐',
  鳄梨: '牛油果 酪梨',
  樱桃: '车厘子',
  番荔枝: '释迦',
  凤梨: '菠萝',
  龙眼: '桂圆',
  李子: '李',
  桑葚: '桑椹',
  山竹: '莽吉柿',
  澳洲坚果: '夏威夷果',
  小扁豆: '兵豆',
  黍: '大黄米 糜子',
  粟: '小米',
  大豆: '黄豆',
  薏仁: '薏米 薏苡仁',
  小苏打: '碳酸氢钠',
  食盐: '食用盐',
  全脂奶粉: '全脂乳粉 全脂牛奶粉',
  脱脂奶粉: '脱脂乳粉 脱脂牛奶粉',
  豌豆苗: '豌豆尖 豌豆头',
  鲐鱼: '日本鲭 青花鱼',
  牛至: '牛至叶',
  辣椒干: '干辣椒',
  橘皮: '橘子皮',
  甜椒: '彩椒 彩色甜椒',
  裸燕麦: '莜麦',
  味精: '谷氨酸钠',
  小苏打粉: '碳酸氢钠',
  汉生胶: '黄原胶',
  阿斯巴甜: '天门冬酰苯丙氨酸甲酯',
  瓜尔胶: '瓜儿胶',
  木糖醇: 'xylitol',
  果胶: 'pectin',
  柠檬酸: '枸橼酸',
  香兰素: '香草醛 vanillin',
  大茴香: '八角茴香 大料',
  核桃: '胡桃',
  乳清蛋白: 'whey protein',
  大豆蛋白: 'soy protein',
}
const related = new Map()
for (const [key, words] of Object.entries(commonTerms)) {
  const names = [key, ...words.split(' ').filter(Boolean)]
  for (const name of names) related.set(name, joined(related.get(name), ...names))
}
// Only auxiliary catalogues use these search glosses. They never establish a legal match.
const gloss = (name) => related.get(name) || related.get(name?.split(/[（(]/)[0]) || ''
const plateByPlant = new Map(
  plates.flatMap((p) => [
    [p.sci, p],
    [p.taxon, p],
  ]),
)
export const guidePlate = (r) => plateByPlant.get(r[4])
export const correctedCategory = {
  'Macadamia nuts': '树坚果',
  'Tomato ketchup': '调味酱',
}
export const sourceGroup = (r, d) => (r[4] === 'USDA' ? foodGroups[r[2]] : d.jpGroups[r[2]])
export function extraMeta(t, r, d) {
  let title = r[1],
    line,
    key,
    cat,
    reg = '',
    more = [],
    primary = []
  if (t === 'guide') {
    title = r[2]
    cat = r[1]
    key = joined(cat, r[5])
    line = r[4] || r[6]
    reg = r[0].startsWith('IN') ? '印度香料局列名' : '编辑选录'
    primary = [r[4], ...r[3].split(' '), spiceSearch(r[0])]
    more = [
      ...r,
      reg,
      spiceSearch(r[0]),
      guidePlate(r)?.family,
      {
        DA: '乳制品 乳蛋白',
        AN: '动物来源',
        PL: '植物蛋白',
        KA: '厨房辅料',
        IN: '香辛料 香料 印度',
        MX: '香辛料 混合调味',
      }[r[0].slice(0, 2)],
    ]
  } else if (t === 'codex') {
    const [, zh, group, term, code, pg, mode] = r
    cat = correctedCategory[term] || d.groups[group][0]
    title = zh || term
    reg = pg ? '分类文件增补' : '农残商品库'
    key = joined(cat, code, mode === 'ref' ? '仅供核名' : '')
    line = pg ? joined(term, 'CXA · 第 ' + pg + ' 页') : zh ? term : d.groups[group][1]
    more = [
      term,
      code,
      cat === d.groups[group][0] ? d.groups[group][1] : '',
      reg,
      pg ? 'CXA 4-1989' : '',
      mode === 'ref' ? '仅供核名' : '',
    ]
    primary = [term, code]
  } else if (t === 'cn') {
    cat = r[2]
    reg = cnSources[r[5]]
    key = joined(cat, reg)
    line = r[3]
    more = [r[3], ...r[6], reg]
  } else if (t === 'composition') {
    title = joined(r[1], r[7], sampleState(r[0]) || '')
    cat = sourceGroup(r, d)
    line = r[3]
    reg = r[4] === 'MEXT' ? '日本 MEXT' : '美国 USDA'
    key = joined(reg, cat)
    primary = [r[1], r[3], r[0].slice(1)]
    more = [r[3], reg, r[0].slice(1), gloss(r[1]), gloss(r[7]?.split(' · ')[0])]
  } else if (t === 'gb') {
    const [id, name, table, pg, n, ins, cns, fn, fema] = r
    cat = groupNames[table]
    const label = table === 'A.1' ? '' : table.startsWith('B') ? id : '序 ' + n
    key = joined('表 ' + table, label)
    line = joined(fn || cat, ins && 'INS ' + ins, cns && 'CNS ' + cns, fema && fema !== '—' && 'FEMA ' + fema)
    more = [
      table,
      line,
      ins && 'INS' + ins.replace(/[()]/g, ''),
      fn,
      gloss(id.slice(2)),
      'GB 2760 食品添加剂',
      // The printed row and the flavour number diverge where identifiers have gaps.
      table.startsWith('B') ? '序号' + n : '',
    ]
    primary = [id.replace(/^A:/, ''), ins, cns, label]
  } else if (t === 'notices') {
    cat = r[2]
    reg = d.sources[r[3]][0]
    key = joined(cat, reg)
    line = r[6] ? '原公告 ' + r[6] : '国家卫生健康委 · 附件第 ' + r[5] + ' 页'
    if (r[0] === '2517:3:2') line += ' · 历史记录，另见 2026 年第 5 号'
    if (r[0] === '3273:r1') line += ' · 更新基原名称和食用量要求'
    more = [reg, r[6], '三新食品']
  }
  return {
    title,
    key,
    line,
    cat,
    reg,
    primary: [title, ...primary],
    search: [title, cat, gloss(title), ...more, t === 'codex' ? '' : r[0]].join('¦'),
  }
}
export function extraFacets(t, d, cat, reg) {
  const options = unique(d.meta.map((m) => m.cat))
  const secondary = unique(d.meta.map((m) => m.reg).filter(Boolean))
  return (
    select('cat', '全部分类', options, cat) +
    (secondary.length ? select('reg', t === 'notices' ? '全部公告' : '全部来源', secondary, reg) : '')
  )
}
export function extraMatch(d, i, q, alt) {
  return d.idx[i].includes(q) || (alt && d.idx[i].includes(alt))
}
export function extraRank(d, i, q) {
  const ar = d.meta[i].primary.map(norm)
  return ar.includes(q) ? 0 : ar.some((k) => k.startsWith(q)) ? 1 : ar.some((k) => k.includes(q)) ? 2 : 4
}

const readings = new Map()
for (const [ids, href, source] of kitchenSources) {
  for (const id of ids.split(' ')) readings.set(id, (readings.get(id) || '') + link(href, source))
}
function reading(r) {
  const id = r[0],
    group = r[1]
  const direct = readings.get(id)
  if (direct) return direct
  if (id === 'IN44')
    return (
      link(
        'https://www.nhc.gov.cn/sps/c100087/201306/757c0cedc1504f4c924483368e3a1f0d.shtml',
        '卫计生函〔2013〕113 号 · 明确排除罂粟种子',
      ) +
      link(
        'https://www.indianspices.com/sites/default/files/spices%20list%20under%20purview%20of%20spices%20board.pdf',
        '印度香料局 · 第 44 号',
      )
    )
  if (id.startsWith('IN'))
    return link(
      'https://www.indianspices.com/sites/default/files/spices%20list%20under%20purview%20of%20spices%20board.pdf',
      '印度香料局 · 第 ' + Number(id.slice(2, 4)) + ' 号',
    )
  if (id === 'CN19') return link('https://www.dayi.org.cn/cmedical/301424', '中国医药信息查询平台 · 芥子辨名')
  if (id === 'CN20')
    return link(
      'https://anan.gov.cn/anan/yydg/202208/8acf4a3461154cb495794b8187c17fee.shtml',
      '安安网 · 藿香与广藿香',
    )
  if (id === 'CN07')
    return link('https://kepu.wjw.gz.gov.cn/zs/content/post_3037.html', '广州市健康科普 · 杨桃食用提醒')
  if (id.startsWith('CN'))
    return link('https://powo.science.kew.org/results?q=' + encodeURIComponent(r[4]), 'Kew · 学名检索')
  if (/^SC(?:48|49|5[0-5])$/.test(id)) return link(industryURL, '延伸检索 · 调味品与蔬菜制品')
  if (id.startsWith('SC'))
    return link(
      'https://gernot-katzers-spice-pages.com/engl/spice_geo.html',
      'Gernot Katzer · 香辛料地理索引',
    )
  if (id.startsWith('MX'))
    return link(
      'https://gernot-katzers-spice-pages.com/engl/spice_mix.html',
      'Gernot Katzer · 混合香辛料索引',
    )
  if (id === 'AN09')
    return link(
      'https://food.ec.europa.eu/food-safety/novel-food/authorisations/approval-insect-novel-food_en',
      '欧盟委员会 · 昆虫来源原料',
    )
  if (id === 'AN07' || id === 'AN10')
    return link('https://pmc.ncbi.nlm.nih.gov/articles/PMC6060893/', '鱼糜的凝胶与乳化')
  if (id === 'KA46')
    return link(
      'https://www.mawei.gov.cn/xjwz/zwgk/zfxxgkzdgz/spypaq/spaqbz/202012/P020201228518798404594.pdf',
      'GB 30616—2020 · 食品用香精',
    )
  if (id === 'DA10' || id === 'FU01')
    return (
      btn('refNotice:' + id, '对照新食品原料公告', 'pill') +
      (id === 'FU01'
        ? link(
            'https://amr.sz.gov.cn/xxgk/qt/ztlm/spaqjg1/kpzs/content/post_11913394.html',
            '深圳市市场监管局 · 认识俗名与原料名',
          )
        : link('https://www.court.gov.cn/zixun/xiangqing/4424.html', '牛初乳原料使用提示'))
    )
  if (id.startsWith('FU') || id === 'PR01' || (id.startsWith('KA') && +id.slice(2) >= 33))
    return link(industryURL, '延伸检索 · 食品生产许可分类目录')
  if (id === 'FR03')
    return link('https://kexie.dhu.edu.cn/2024/0520/c16075a345321/page.htm', '东华大学科协 · 凤梨与菠萝')
  if (id === 'FR02')
    return link(
      'https://news.cau.edu.cn/mtndnew/178d4cdc156f4736beb40b3a8255fec0.htm',
      '中国农业大学 · 无花果',
    )
  if (id === 'FR08') return link('https://lod.nal.usda.gov/nalt/en/page/153344', 'USDA · 巴西莓')
  if (id === 'FR05')
    return link('https://tb.sz.gov.cn/twbk/zrdl/content/post_125108.html', '深圳市委台办 · 青枣')
  if (id.startsWith('FR') || id.startsWith('VE'))
    return link('https://powo.science.kew.org/results?q=' + encodeURIComponent(r[4]), 'Kew · 学名检索')
  if (id.startsWith('GR'))
    return (
      link(
        'https://wholegrainscouncil.org/whole-grains-101/whole-grains-a-z/',
        'Whole Grains Council · 谷物索引',
      ) + link('https://www.fao.org/4/W1808E/w1808e0c.htm', 'FAO · 小粒谷物')
    )
  if (group === '微生物蛋白') return btn('refNotice:' + id, '查中国原料公告', 'pill')
  if (group.endsWith('蛋白'))
    return (
      link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7759735/', '延伸阅读 · 动植物蛋白') +
      link('https://pmc.ncbi.nlm.nih.gov/articles/PMC11422335/', '乳与植物蛋白的功能性质')
    )
  if (id === 'KA01')
    return link('https://www.kingarthurbaking.com/pro/reference/salt', 'King Arthur Baking · 盐')
  if (group === '糖与盐')
    return link(
      'https://www.kingarthurbaking.com/blog/2023/03/21/a-guide-to-different-types-of-sugars-how-to-use-them-and-when-to-substitute',
      'King Arthur Baking · 糖类',
    )
  if (group === '发酵与调味')
    return (
      link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7581291/', '主题阅读 · 酱油风味') +
      link('https://www.kingarthurbaking.com/learn/guides/sourdough/faq', '酸面团')
    )
  return group === '油脂'
    ? link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7022307/', '主题阅读 · 油脂的结构化')
    : link('https://pmc.ncbi.nlm.nih.gov/articles/PMC3551143/', '主题阅读 · 增稠与凝胶')
}
export const guideNotices = {
  DA10: '初乳碱性蛋白',
  FU01: '蛹虫草',
  MI01: '酵母蛋白',
  MI02: '镰刀菌蛋白',
  MI03: '乳球蛋白',
  MI04: '蛋白核小球藻',
  PL22: '小麦低聚肽',
}
const warning = (text) => '<div class="warning">' + text + '</div>'
const refs = (...links) => '<div class="lawLinks">' + links.join('') + '</div>'
const searchMore = (t, i) => btn('matchMore:' + t + ':' + i, '在全站查相关记录', 'textbutton')
export function extraDetail(t, i, d, fact) {
  const r = d.rows[i],
    m = d.meta[i],
    { title, cat, reg } = m
  let sub = m.key,
    content = '',
    plate
  if (t === 'guide') {
    const [id, group, name, aliases, sc, part, note] = r
    plate = guidePlate(r)
    sub = joined(group, id.startsWith('IN') ? '印度香料局 · ' + Number(id.slice(2, 4)) + ' 号' : '厨房观察')
    content =
      '<p class="kitchenLead">' +
      esc(note) +
      '</p><dl>' +
      fact('常见检索词', aliases) +
      fact('部位或形态', part) +
      (sc ? fact('相关生物举例', sc) : '') +
      '</dl>'
    content += warning(
      '相关名称可涵盖不同物种、配料或制法。学名举例和笔记不代表食品准入，不能据此采食或判断产品用途。',
    )
    content += refs(sc ? btn('guidePlant:' + i, '查相关物种与分布', 'pill') : '', reading(r))
    if (id === 'PL22') content += btn('refNotice:' + id, '查中国原料公告', 'pill')
    if (id.startsWith('US'))
      content +=
        '<p class="meta">此处参考美国文件中的香料名称。所举学名采用植物名录中的写法，不能作为中国食品准入或食药物质依据。</p>'
    content += seasoningRef(id)
    if (id.startsWith('IN'))
      content +=
        '<p class="meta">印度清单用于核对编号与名称。分类、物种举例和观察笔记由食趣园整理。一个编号有时会对应多种商品。</p>'
  } else if (t === 'codex') {
    const [uuid, zh, group, term, code, pg, mode] = r
    sub = joined('Codex', code, reg)
    const pages = pg ? [pg] : d.references[code] || []
    if (pg) {
      content =
        '<dl>' +
        fact('中文检索词', zh) +
        fact('索引分组', cat) +
        fact('商品代码', code) +
        fact('原表位置', 'PDF 第 ' + pg + ' 页') +
        (term ? fact('相关学名举例', term) : '') +
        '</dl>'
      content += warning(
        (mode === 'ref' ? '本条仅供核名，不列入食用主题。' : '') +
          '食品法典按农残测定需要分类，含不宜直接食用、有毒或受限原料。中文检索词由本项目整理，物种举例只按原表学名关联，不能据此采食或判断准入。',
      )
      if (term) content += refs(btn('codexPlant:' + i, '查物种与分布', 'pill'))
      content +=
        '<p class="meta">FAO 与 WHO，2026 年出版。CXA 4-1989，2025 年修订内容及 2026 年勘误。此处索引编号与页码，非官方译本。</p>'
      content += refs(
        link('https://creativecommons.org/licenses/by-nc/4.0/', 'CC BY-NC 4.0'),
        link('https://openknowledge.fao.org/handle/20.500.14283/cd9135en', '分类文件出处'),
      )
    } else {
      content =
        '<dl>' +
        fact('商品原名', term) +
        fact('来源分组', d.groups[group][1]) +
        fact('商品代码', code) +
        '</dl>'
      if (correctedCategory[term])
        content +=
          '<p>来源库的分组与商品名称有出入。主题检索按「' +
          esc(cat) +
          '」归类，此处同时保留原分组供复核。</p>'
      content += warning(
        '这是食品法典农残数据库中的商品名称线索。含组名和别名，中文译名只帮助查找。请勿据此判断食用安全、物种或准入。',
      )
      content += refs(
        link(codexURL + '/commodities-details?commodityId=' + uuid, 'Codex · 商品条目'),
        link(codexURL, 'FAO / WHO · 商品分类'),
      )
    }
    if (pages.length)
      content += refs(
        ...pages.map((page) => link(cxaFile + '#page=' + page, '查分类文件同编码 · 第 ' + page + ' 页')),
      )
  } else if (t === 'cn') {
    const [id, name, kind, section, pg, type, info] = r
    sub = joined(reg, kind)
    if (type === 'A') {
      content =
        '<dl>' +
        fact('原表类别', section) +
        fact('表格位置', '附录 A · 表 A.1 · PDF 第 ' + pg + ' 页') +
        '</dl>'
      content += warning(
        '这里列的是农药残留标准中的食品类别示例。分组仅供该标准使用，不能推断生物学部位、食用方式或食药物质身份。',
      )
      content += refs(
        link(cropsNotice, '三部门公告 · 2026 年第 2 号'),
        link(cropsURL + '#page=' + pg, 'GB 2763—2026 · 中文副本 · 表 A.1'),
      )
    } else if (type === 'M') {
      content =
        '<dl>' +
        fact('更新后拉丁名', section) +
        fact('原用名称', info[0]) +
        fact('原用拉丁名', info[1]) +
        '</dl>'
      if (section.includes('Bifidobacterium animalis'))
        content += '<p>附件中的两个动物双歧杆菌亚种共用原名称栏。</p>'
      content += warning(
        '原表是 2022 年第 4 号公告附件 1，后续增补另见原料公告。婴幼儿食品另有名单与菌株要求，不能按本记录推断。',
      )
      content += refs(
        link(bacteria + '#page=' + pg, '2022 年第 4 号 · 附件 1'),
        link(noticeURL, '国家卫生健康委 · 公告及附件'),
      )
    } else {
      const special = section.includes('C.')
      content =
        '<dl>' +
        fact('原表位置', section + ' · PDF 第 ' + pg + ' 页') +
        fact('所属附录', special ? '特殊膳食用食品' : '营养强化剂化合物来源') +
        '</dl>'
      if (info.length)
        content +=
          '<h3>原表来源名称</h3><ul class="namesList">' +
          info.map((item) => '<li>' + esc(item) + '</li>').join('') +
          '</ul>'
      content += warning(
        (special ? '本项来自特殊膳食用食品附录，不可外推至普通食品。' : '') +
          '这是 GB 14880—2012 的名称索引。适用范围、来源、用量及后续修订需结合现行标准和公告核实。',
      )
      content += refs(link(fortify + '#page=' + pg, 'GB 14880—2012 · ' + section))
    }
  } else if (t === 'gb') {
    const [id, name, table, pg, n, ins, cns, fn, fema] = r
    sub = joined('GB 2760—2024', cat)
    const code = table.startsWith('B')
    content =
      '<dl>' +
      fact('原表位置', '表 ' + table + (n ? ' · 序号 ' + n : '') + ' · PDF 第 ' + pg + ' 页') +
      (fn ? fact('原表功能', fn) : '') +
      (ins ? fact('INS 号', ins) : '') +
      (cns ? fact('CNS 号', cns) : '') +
      (code ? fact('香料编码', id) : '') +
      (fema ? fact('FEMA 号', fema) : '') +
      '</dl>'
    const note =
      table === 'A.1'
        ? '表中可能合列多个品种，编码和功能仅供定位。'
        : code
          ? '食品用香料与厨房用香辛料是不同口径，需核对附录 B 的使用原则和例外。'
          : table === 'C.3'
            ? '同名酶制剂的来源和供体可能不同，请逐行核对。'
            : '加工助剂需核对工艺条件、去除和残留等要求。'
    content += warning(
      note + '列名不代表可直接食用或适用于任意食品。使用前须核对食品类别、使用量、规格、标准和后续公告。',
    )
    content += refs(
      link(govPDF + '#page=' + pg, 'GB 2760—2024 · PDF 第 ' + pg + ' 页'),
      btn('noticeMatch:' + i, '查原料公告中的同名项', 'textbutton'),
    )
  } else if (t === 'notices') {
    const [id, name, type, doc, file, pg, earlier] = r
    const [label, body, ...files] = d.sources[doc]
    sub = joined(type, label)
    content =
      '<dl>' +
      fact('索引文件', label + (doc === '2517' ? ' · 2009—2021 汇总目录' : '')) +
      fact('附件位置', 'PDF 第 ' + pg + ' 页') +
      (earlier ? fact('原公告', earlier) : '') +
      '</dl>'
    content += warning(
      (type === '新食品原料'
        ? '新食品原料与食药物质分别管理。须核对来源、工艺、食用量、使用范围、不适宜人群和标签要求。'
        : '公告可能涉及扩大使用范围、加工助剂、酶制剂、营养强化剂或规格调整。须核对对应事项和现行标准。') +
        '此处只定位文件，同名记录按原公告分别保留。',
    )
    if (id === '2517:3:2' || id === '3273:r1') {
      content += warning(
        (earlier ? '此页保留旧公告的出处。' : '') +
        '2026 年第 5 号公告更新了牡丹籽油的基原名称。原料为杨山牡丹（凤丹、丹凤牡丹）和紫斑牡丹的种仁。原公告中每天不超过 10 克的要求已取消，使用范围仍不包括婴幼儿食品。'
      )
      content += refs(link('https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202605/t20260528_3275.html', '国家卫生健康委 · 2026 年第 5 号公告解读'))
    }
    if (name === '人参（人工种植）')
      content += refs(
        link(
          'https://www.nhc.gov.cn/bgt/s10922/201302/67829e7cedfa4e48b738ce5675091de1/files/1745207113835_48944.pdf#page=7',
          '原始公告 · 2012 年第 17 号',
        ),
      )
    content += refs(
      link(files[file] + '#page=' + pg, '查看附件 · 第 ' + pg + ' 页'),
      link(body, '国家卫生健康委 · ' + label + ' 公告'),
    )
  } else if (t === 'composition') {
    const [id, zh, g, original, src, values, energy] = r
    const jp = src === 'MEXT'
    sub = joined(reg, cat, id.slice(1))
    const row = jp
      ? '日本食品標準成分表（八訂）増補2023年から引用 · 2026 年 3 月勘误版'
      : 'USDA Foundation Foods · 2026 年 10 月版'
    const kind = {
      2048: 'Atwater 专用换算系数',
      2047: 'Atwater 通用换算系数',
      1008: '原表能量项',
    }
    content =
      '<p class="sampleName" lang="' +
      (jp ? 'ja' : 'en') +
      '">' +
      esc(original) +
      '</p><p>' + basisNote(id) + '中文为检索提示，请按原名识别品种、生熟和处理状态。</p>' + waterLine(t,id)
    content +=
      '<dl class="nutri">' +
      labels.map((label, j) => fact(label, String(values[j] ?? '—'))).join('') +
      '</dl>'
    content +=
      '<p class="meta">' +
      esc(row) +
      '。' +
      (jp
        ? '括号表示推定值，Tr 表示微量，短横线表示未测定。'
        : '空缺以长横线表示。' + (energy ? '能量采用' + kind[energy] + '。' : '')) +
      '缺失不按零处理。</p>'
    content += refs(
      jp
        ? link(mext, '文部科学省 · 数据与勘误')
        : link(foodUrl + 'food-details/' + id.slice(1) + '/nutrients', 'USDA · 原始成分数据'),
    )
  }
  content += '<div class="sourceFollow">' + searchMore(t, i) + '</div>'
  return { title, sub, content, plate }
}
