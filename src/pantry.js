import { data, collate, inlineRecord, tabs, nutrientTotal, catalogTotal } from './atlas'
import { amount, byId, unique, foodGroups, norm, herbs } from './data'
import { topics, topicLinks } from './topics'
import { seasoningIndex } from './seasoning'
import { folios, nutrientTopics, studyLabel } from './folios'
import { btn, icon, link, select, topHero, empty, esc, $, portrait } from './ui'

const samples = ['local', 'food', 'composition']
const plants = ['crops', 'cn', 'codex', ...samples]
const catalogues = {
  spice: ['guide', ...plants],
  fruit: ['guide', ...plants],
  vegetable: ['guide', ...plants],
  grain: ['guide', ...plants],
  protein: ['guide', 'notices', 'cn', ...samples, 'sea', 'crops', 'codex'],
  ingredients: ['guide', 'cn', 'gb', 'notices', 'additives', 'codex', 'crops', ...samples],
}
const copy = {
  med: ['Chinese Food & Medicine', 48, '只列中国国家公布的食药物质。', ''],
  spice: [
    'Spices & Herbs',
    3,
    '香料、香草、复合调味和有调味记录的作物。食品用香料请到食品辅料里查。',
    '孜然、白胡椒、咖喱叶、五香粉',
  ],
  fruit: [
    'Fruit',
    37,
    '从鲜果到果干、果汁。这里按食用习惯与来源库分组，保留不同品种和样品。',
    '百香果、覆盆子、菠萝蜜、山竹',
  ],
  vegetable: [
    'Vegetables',
    26,
    '叶菜、根茎、果菜和豆菜等。食用菌与藻类也可在这里查，生物分类另见物种记录。',
    '油麦菜、羽衣甘蓝、花椒芽、西兰花',
  ],
  grain: [
    'Grains & Seeds',
    41,
    '谷物、拟谷物、杂豆和淀粉来源。各库保留原来分组，按厨房用途放在一起看。',
    '黑麦、高粱、薏米、藜麦、莜麦粉',
  ],
  protein: [
    'Sources of Protein',
    42,
    '查肉、鱼、蛋、奶、豆、籽仁与蛋白原料。也可以按每 100 克可食部分的蛋白质筛看成分表。',
    '乳清蛋白、豌豆蛋白、酵母蛋白、牛肉',
  ],
  ingredients: [
    'Ingredients',
    89,
    '从厨房的糖、盐、油、淀粉到发酵原料、添加剂和加工助剂。各来源分开统计，名称收录不等同于准入。',
    '小苏打、酵母、果胶、乳铁蛋白、INS 415',
  ],
}

const cropGroups = {
  spice: ['调味'],
  fruit: ['水果'],
  vegetable: ['蔬菜', 'GVS'],
  grain: ['谷物', '干豆'],
  protein: ['干豆', '坚果', '种子'],
  ingredients: ['辅料', '淀粉', '油料', '制糖'],
}
const domestic = {
  spice: ['调味料'],
  fruit: ['水果'],
  vegetable: ['蔬菜', '食用菌'],
  grain: ['谷物'],
  protein: ['动物源性食品', '坚果'],
  ingredients: ['调味料', '油料和油脂', '糖料', '营养强化剂', '食品菌种'],
}
const kitchen = {
  spice: ['香辛料', '复合调味'],
  grain: ['谷物', '拟谷物', '杂粮与淀粉'],
  fruit: ['水果', '果蔬配料'],
  vegetable: ['蔬菜', '食用菌'],
  protein: ['植物蛋白', '动物蛋白', '乳蛋白', '微生物蛋白', '蛋白制品'],
  ingredients: ['复合调味', '糖与盐', '淀粉与粉料', '油脂', '发酵与调味', '复配辅料', '果蔬配料'],
}
const codexGroups = {
  spice: [24, 25, 53],
  fruit: [15, 16, 17, 18, 19, 20, 21, 45, 52],
  vegetable: [30, 31, 32, 33, 34, 35, 37, 38, 39, 51, 54, 57, 62],
  grain: [22, 36, 44, 50, 55],
  protein: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 26, 29, 35, 36, 41, 43, 60, 61, 63],
  ingredients: [8, 12, 23, 27, 28, 40, 42, 46, 47, 48, 49, 56, 58],
}
const usGroups = {
  spice: [22],
  fruit: [16],
  vegetable: [3],
  grain: [13, 14, 17],
  protein: [8, 9, 11, 12, 14, 15, 18, 19, 24],
  ingredients: [7, 22, 23],
}
const otherGroups = {
  spice: ['调味料与香辛料', '调味料及香辛料类'],
  fruit: ['水果', '水果类'],
  vegetable: ['蔬菜类', '蔬菜', '菌菇', '菇类', '藻类', '薯类与淀粉'],
  grain: ['谷物类', '谷物', '豆类'],
  protein: [
    '豆类',
    '坚果及种子类',
    '坚果与种子',
    '肉类',
    '鱼贝类',
    '蛋类',
    '乳品类',
    '水产',
    '畜禽等肉类',
    '蛋',
    '乳制品',
  ],
  ingredients: [
    '调味料与香辛料',
    '调味料及香辛料类',
    '淀粉类',
    '薯类与淀粉',
    '糖与甜味料',
    '糖类',
    '油脂类',
    '油脂',
  ],
}

// Only source-backed groups are projected onto a topic. Unknown and non-human
// FoodOn descendants and taxa with no such use remain in the full catalogue.
export function topicGroup(topic, t, d, i) {
  const r = d.rows[i]
  // Retain the original reference and composition samples in the full catalogs.
  // Excluding a few ambiguous or unsuitable names is not a safety review.
  if (t === 'guide' && ['IN44', 'IN29'].includes(r[0])) return ''
  if (
    t === 'crops' &&
    [
      'Papaver somniferum',
      'Ricinus communis',
      'Acorus calamus',
      'Atropa belladonna',
      'Datura stramonium',
    ].includes(r[0])
  )
    return ''
  if ((t === 'food' && /poppy/i.test(r[1])) || (t === 'composition' && r[1] === '罂粟籽')) return ''
  if (t === 'guide') {
    const extra = {
      fruit: {
        VE16: '名称里有果的蔬菜',
        VE30: '水果型蔬菜',
        VE31: '水果型蔬菜',
        GR29: '坚果',
      },
      grain: {
        VE17: '淀粉来源',
        VE31: '鲜玉米',
        PL05: '谷物蛋白',
        SC12: '籽实',
        KA51: '谷物制品',
      },
      spice: { KA42: '茶粉调味' },
      ingredients: { GR25: '淀粉与粉料', GR30: '淀粉与粉料' },
    }
    const byUse = {
      fruit: ['CN07', 'CN13', 'CN25', 'CN26', 'CN27', 'CN29', 'CN30', 'IN23', 'IN52'],
      vegetable: ['CN01', 'CN02', 'CN03', 'CN06', 'CN17', 'CN18', 'IN17', 'SC22', 'SC24', 'SC39', 'SC40'],
      ingredients: ['CN13', 'CN15', 'CN29', 'IN17', 'IN04', 'SC32'],
      protein: ['CN15'],
    }
    if (
      topic === 'ingredients' &&
      ['SC48', 'SC49', 'SC50', 'SC51', 'SC52', 'SC53', 'SC54', 'SC55'].includes(r[0])
    )
      return '调味配料'
    if (byUse[topic]?.includes(r[0]))
      return topic === 'protein' ? '种子' : topic === 'ingredients' ? '果蔬及籽料' : '也可调味'
    if (extra[topic]?.[r[0]]) return extra[topic][r[0]]
    if (topic === 'ingredients' && /蛋白$/.test(r[1])) return '蛋白配料'
    return kitchen[topic]?.includes(r[1]) ? r[1] : ''
  }
  if (t === 'cn') {
    if (topic === 'protein' && (r[3].includes('杂粮类') || ['大豆', '花生仁', '葵花籽'].includes(r[1])))
      return '豆类与籽仁'
    if (topic === 'protein' && /脂肪/.test(r[1] + r[3])) return ''
    if (topic === 'ingredients' && /成品粮/.test(r[3]) && /粉|胚/.test(r[1])) return '淀粉与粉料'
    return domestic[topic].includes(r[2]) ? r[2] : ''
  }
  if (t === 'crops') {
    if (topic === 'spice' && r[0] === 'Stevia rebaudiana') return '甜味来源'
    const cat = topic === 'grain' && r[4].includes('淀粉')
      ? '淀粉来源'
      : r[4].map((x) => x.split('·')[0]).find((x) => cropGroups[topic].includes(x))
    if (cat && studyLabel(r[0])) return studyLabel(r[0])
    return cat === 'GVS' ? '蔬菜' : cat || ''
  }
  if (t === 'codex') {
    const cat = d.meta[i].cat
    if (r[6] === 'ref' || ['零陵香豆', '胡薄荷', '菖蒲根', '罂粟籽'].includes(r[1])) return ''
    if (r[2] === 59) return topic === 'grain' ? '种仁及其他' : ''
    if (topic === 'ingredients' && r[2] === 60 && /粉/.test(r[1])) return '蛋制品'
    if (topic === 'ingredients' && r[2] === 44 && /粉/.test(r[1])) return '淀粉与粉料'
    if (cat === '树坚果') return topic === 'protein' ? cat : ''
    if (cat === '调味酱') return topic === 'ingredients' ? cat : ''
    return codexGroups[topic].includes(r[2]) ? cat : ''
  }
  if (t === 'notices')
    return topic === 'ingredients'
      ? r[2]
      : topic === 'protein' && r[2] === '新食品原料' && /蛋白|菌丝/.test(r[1])
        ? '含蛋白关键词的公告'
        : ''
  if (t === 'gb') return topic === 'ingredients' ? d.meta[i].cat : ''
  if (t === 'additives') return topic === 'ingredients' ? '国际编号索引' : ''
  if (t === 'sea') return topic === 'protein' ? '水产' : ''
  if (t === 'food' || (t === 'composition' && r[4] === 'USDA')) {
    const name = t === 'food' ? r[1] : r[3]
    if (
      topic === 'ingredients' &&
      ((r[2] === 2 && /sugar|syrup|molasses|honey/i.test(name)) ||
        /leavening agents|yeast|starch|flour|gelatin|pectin/i.test(name))
    )
      return '其他配料'
    if (topic === 'protein' && /protein (isolate|powder|concentrate)|isolated protein/i.test(name))
      return '蛋白原料'
    return usGroups[topic].includes(r[2]) ? foodGroups[r[2]] : ''
  }
  const cat = t === 'local' ? r[2] : d.meta[i].cat
  return otherGroups[topic].includes(cat) ? cat : ''
}
export const sampleValue = (t, r) =>
  t === 'local' ? r[8] : t === 'food' ? r[4] : t === 'composition' ? r[5][1] : null
export function proteinGrams(v) {
  const raw = String(v ?? '')
    .trim()
    .replace(/^\((.*)\)$/, '$1')
  return /^(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw) : null
}
const normal = () => ({
  topic: 'spice',
  query: '',
  source: '',
  section: '',
  order: '',
  limit: 36,
})
export const shelf = normal()
export function setShelf(topic, query = '') {
  Object.assign(shelf, normal(), {
    topic: Object.hasOwn(catalogues, topic) ? topic : '',
    query,
  })
}
const orderOptions = [
  ['', '常见蛋白来源'],
  ['high', '按蛋白质含量从高到低'],
  ['all', '所有成分样本 · ' + amount(nutrientTotal)],
]
const sourceLimit = (topic, order) => (order === 'all' ? samples : catalogues[topic])
// Asserted against the live filters in tests/coverage.mjs. A topic is a
// cross-section of the source catalogues, not another set of records.
export const totals = {
  spice: 1154,
  fruit: 2086,
  vegetable: 4614,
  grain: 1922,
  protein: 8531,
  ingredients: 5986,
  med: herbs.length,
}
function indexPage() {
  const lines = {
    spice: '叶、根、种子与调味粉',
    fruit: '鲜果、果干与果汁',
    vegetable: '从嫩芽到根茎，也收菌藻',
    grain: '稻麦、杂粮与拟谷物',
    protein: '肉、蛋、奶、豆与蛋白配料',
    ingredients: '厨房配料、国标与原料公告',
    med: '中国目录 · 四批官方文件',
  }
  return `<div class="wrap inner pantryIndex">
    <div class="indexHead"><h1>食材总索引</h1>
      <p>全库 ${amount(catalogTotal)} 条记录，另有 ${amount(folios.length)} 张图文详卡。<br>其中 ${amount(nutrientTotal)} 份成分样本可在 ${amount(nutrientTopics)} 张卡里按地区、部位和做法对照。</p>
      <a data-act="go:atlas" href="#atlas">浏览 ${Object.keys(tabs).length} 个资料库 ${icon('ArrowRight', 16)}</a>
    </div>
    <div class="indexGrid">${Object.entries(topics)
      .map(([t, title]) => {
        const [, id] = copy[t],
          p = byId(id)
        return `<article class="indexChapter">
        <a data-act="topic:${t}" href="#${t === 'med' ? 'atlas/med' : 'pantry/' + t}">
          <span class="indexCover">${portrait(p, false)}</span>
          <h2>${title}<small>${amount(totals[t])} ${t === 'med' ? '项' : '条'}</small>${icon('ArrowRight', 19)}</h2>
          <p>${lines[t]}</p>
        </a>
        ${btn('item:' + id, '图 · ' + p.name + '　查看署名', 'indexCredit')}
      </article>`
      })
      .join('')}
    <div class="indexEnd"><h2>从名字出发</h2><p>同一株芫荽，叶子是香菜，干果是香料。同一件食材，在不同资料里也会有不同名字。</p>${btn('find', '搜索全站 ' + icon('Search', 17), 'textbutton')}${btn('about', '资料来源 ' + icon('ArrowRight', 17), 'textbutton')}</div>
    </div>
    <p class="meta">七个主题有重叠，物种、产品和成分样本分别计数。名录仍在补充，收录不代表所有部位都可食用，也不表示已获当地食品准入。</p>
  </div>`
}

export function pantryScreen() {
  if (!shelf.topic) return indexPage()
  const { topic, query, order } = shelf
  const [en, id, lead, hint] = copy[topic]
  return `<div class="wrap inner pantryPage">
    ${topHero(byId(id), en, topics[topic], lead)}
    ${topicLinks(topic)}
    ${topic === 'spice' ? seasoningIndex() : ''}
    <div class="catalog">
      <div class="catalogSearch">${icon('Search')}<input id="pantryQuery" type="search" autocomplete="off" aria-label="在${topics[topic]}里查找" value="${esc(query)}" placeholder="${hint}"></div>
      <div id="pantryFilters"></div>
      ${topic === 'protein' ? select('proteinOrder', '蛋白来源与排序', orderOptions, order, false) : ''}
    </div>
    <div class="shelfInfo">
      <span>物种、商品和样品分别计数。名称收录不表示安全或准入，请勿据此采食。</span>
      <a data-act="go:atlas" href="#atlas">按资料来源查 ${icon('ArrowRight', 15)}</a>
    </div>
    ${topic === 'protein' ? '<p class="meta numericNote">成分通常按每 100 克可食部分列示，日本口香糖按咀嚼溶出物计。括号为推定值，Tr 表示微量，缺测不当作零。鲜品、干品和提取物含水量不同，请先看原样品名称。</p>' : ''}
    <div id="shelfRecords"><p class="loading">正在查找${topics[topic]}…</p></div>
  </div>`
}

const grouped = new WeakMap()
function classList(topic, t, d) {
  if (!grouped.has(d)) grouped.set(d, new Map())
  const classes = grouped.get(d)
  if (!classes.has(topic))
    classes.set(
      topic,
      d.rows.map((r, i) => topicGroup(topic, t, d, i)),
    )
  return classes.get(topic)
}
export async function pantryHits(state) {
  const { topic, query, source, section, order } = state
  const active = sourceLimit(topic, order)
  const packs = await Promise.all(
    active.map(async (t) => {
      try {
        const d = await data(t),
          mapped = order === 'all' ? null : classList(topic, t, d)
        const { hits } = collate(t, d, query)
        const rows = []
        for (const i of hits) {
          const cat = mapped ? mapped[i] : '成分样本'
          if (!cat) continue
          const value = sampleValue(t, d.rows[i])
          const grams = proteinGrams(value)
          if (order === 'high' && grams == null) continue
          rows.push({ d, t, i, cat, value, grams })
        }
        return { t, rows }
      } catch (error) {
        return { t, rows: [], failed: true }
      }
    }),
  )
  const errors = packs.filter((p) => p.failed).map((p) => tabs[p.t])
  const counts = packs.map(({ t, rows }) => [t, tabs[t] + ' · ' + amount(rows.length)])
  const included = packs.filter((p) => !source || source === p.t)
  const groups = unique(included.flatMap((p) => p.rows.map((x) => x.cat)))
  if (section && !groups.includes(section)) groups.unshift(section)
  const batches = included.map((p) => (section ? p.rows.filter((x) => x.cat === section) : p.rows))
  let results = []
  if (order) {
    results = batches.flat().sort((a, b) => (b.grams ?? -1) - (a.grams ?? -1))
  } else {
    // Interleave to avoid burying smaller collections below thousands of samples.
    for (let j = 0, more = true; more; j++) {
      more = false
      for (const batch of batches)
        if (batch[j]) {
          results.push(batch[j])
          more = true
        }
    }
  }
  return { results, counts, groups, errors }
}
function resultCard(topic, entry) {
  const { t, d, i, value } = entry
  let html = inlineRecord(d, t, i)
  if (topic === 'protein' && samples.includes(t)) {
    const amount = value == null || value === '-' || value === '' ? '未测或缺失' : esc(value) + ' g'
    html = html.replace('</small>', '</small><b class="proteinValue">蛋白质 ' + amount + '</b>')
  }
  return html
}
function shelfNote(query, topic) {
  const term = query.trim()
  if (/^(玫瑰盐|粉盐|喜马拉雅粉盐|喜马拉雅玫瑰盐|粉红岩盐|天然粉红岩盐)$/.test(term))
    return (
      '<p class="medMatch">请区分食用盐和非食用粉色岩盐。这里不把玫瑰盐、粉盐列作可食配料。' +
      link(
        'https://scj.shenyang.gov.cn/zwgk/fdzdgknr/xzzf/ssjygk/202609/t20260904_5084538.html',
        '沈阳市市场监管局 · 非食用盐提示',
      ) +
      '</p>'
    )
  if (term === '橘红' || term === '桔红')
    return (
      '<p class="medMatch">果皮药材另见「桔红」和「化橘红」，两个名称分别列在不同批次。' +
      btn('topic:med', '查食药物质目录', 'textbutton') +
      '</p>'
    )
  const suggestions = { 琵琶: '枇杷', 香草夹: '香草荚', 末茶: '抹茶' }
  if (Object.hasOwn(suggestions, term)) {
    const corrected = suggestions[term]
    return (
      '<p class="medMatch">也可以尝试这个写法　' +
      btn('shelfSpell:' + corrected, '查「' + corrected + '」', 'textbutton') +
      '</p>'
    )
  }
  if (topic === 'spice' && term === '姜黄素')
    return (
      '<p class="medMatch">姜黄素与整块姜黄、姜黄粉分开收录。' +
      btn('lookupGb:姜黄素', '查食品添加剂标准', 'textbutton') +
      '</p>'
    )
  return ''
}
let version = 0
export async function pantryResults() {
  const mount = $('#shelfRecords')
  if (!mount) return
  const ticket = ++version
  const { topic, query, source, section, order, limit } = shelf
  const { results, counts, groups, errors } = await pantryHits({ ...shelf })
  if (ticket !== version || mount !== $('#shelfRecords')) return
  const filter = $('#pantryFilters'),
    focus = document.activeElement?.id
  filter.innerHTML =
    select('shelfSource', '全部来源', counts, source) +
    (order === 'all' ? '' : select('shelfGroup', '全部分类', groups, section))
  if (focus === 'shelfSource' || focus === 'shelfGroup') $('#' + focus)?.focus({ preventScroll: true })
  const issue = errors.length
    ? '<p class="warning">' +
      esc(errors.join('、')) +
      ' 加载失败，以下仅含已载入记录。' +
      btn('retryShelf', '重新加载', 'textbutton') +
      '</p>'
    : ''
  const more = results.length - limit
  const summary = `<div class="resultsHeading">
      <span role="status">${errors.length ? '已加载' : '找到'} <b>${amount(results.length)}</b> 条${order === 'high' ? '有数值的成分样本' : order === 'all' ? '成分样本' : '记录'}</span>
      <div class="actions">${query || section || source || order ? btn('clearShelf', '清空条件', 'textbutton') : ''}${norm(query) ? btn('shelfGlobal', '查全站 ' + icon('ArrowRight', 15), 'textbutton') : ''}</div></div>`
  mount.innerHTML =
    issue +
    shelfNote(query, topic) +
    summary +
    (results.length
      ? '<div class="records">' +
        results
          .slice(0, limit)
          .map((r) => resultCard(topic, r))
          .join('') +
        '</div>' +
        (more > 0
          ? btn('moreShelf', '再看 ' + Math.min(36, more) + ' 条 ' + icon('ChevronDown', 15), 'pill more')
          : '')
      : empty(
          '当前范围内未找到',
          '可尝试其他名称，或到全站查找植物学名、食物分类等资料。',
          btn(query ? 'shelfGlobal' : 'clearShelf', query ? '用这个名称查全站' : '重置条件', 'pill'),
        ))
}
