import { btn, link } from './ui'
import { herbs } from './data'

// Editorial search keys. These are cross-references to our notes, not transcriptions
// of either standard's table, source plants, numbered order, or permitted uses.
export const currentTerms = {
  八角: 'IN28',
  白欧芥: 'SC31',
  百里香: 'IN49',
  草果: 'SC04',
  菖蒲: 'IN29',
  大葱: 'CN02',
  大清桂: 'CN10',
  丁香: 'IN33',
  豆蔻: 'SC09',
  多香果: 'IN45',
  刺柏: 'IN37',
  刺山柑: 'IN32',
  调料九里香: 'IN18',
  枫茅: 'CN11',
  甘草: 'CN12',
  甘牛至: 'IN40',
  高良姜: 'SC07',
  葛缕子: 'IN13',
  桂皮: 'IN16',
  黑芥籽: 'CN08',
  胡椒: 'IN02',
  胡麻: 'CN15',
  花椒: 'SC02',
  葫芦巴: 'IN09',
  姜: 'SC30',
  姜黄: 'IN05',
  椒样薄荷: 'IN20',
  辣根: 'IN31',
  韭葱: 'CN03',
  辣椒: 'SC32',
  留兰香: 'SC29',
  龙蒿: 'IN51',
  罗晃子: 'IN52',
  芒果: 'CN13',
  蒙百里香: 'CN16',
  迷迭香: 'IN46',
  木姜子: 'SC08',
  牛至: 'IN50',
  欧芹: 'IN22',
  芹菜: 'CN06',
  肉豆蔻: 'IN41',
  砂仁: 'SC05',
  山奈: 'SC03',
  莳萝: 'IN14',
  石榴: 'IN23',
  蒜: 'IN17',
  甜罗勒: 'IN43',
  细叶芹: 'CN05',
  香椿: 'CN17',
  香豆蔻: 'IN01b',
  香旱芹: 'IN12',
  香荚兰: 'IN25',
  香茅: 'SC11',
  小葱: 'SC23',
  小豆蔻: 'IN01a',
  小茴香: 'IN08',
  洋葱: 'CN01',
  杨桃: 'CN07',
  阴香: 'CN09',
  芫荽: 'IN06',
  圆叶当归: 'CN04',
  月桂叶: 'IN38',
  藏红花: 'IN24',
  孜然: 'IN07',
  薄荷: 'CN14',
  荜拨: 'IN27',
  阿魏: 'IN34',
}
export const nextTerms = {
  白芷: 'SC06',
  陈皮: 'SC28',
  大高良姜: 'IN30',
  当归: 'CN21',
  枸杞: 'CN27',
  荷叶: 'CN28',
  化橘红: 'CN24',
  黄芥子: 'CN19',
  火葱: 'SC24',
  藿香: 'CN20',
  韭菜: 'CN18',
  决明子: 'CN23',
  龙眼肉: 'CN26',
  罗汉果: 'CN29',
  肉苁蓉: 'CN22',
  山楂: 'CN25',
  山葵: 'SC18',
  香露兜: 'SC26',
  益智仁: 'CN31',
  枣: 'CN30',
  紫苏: 'SC21',
}

const relatedNames = new Map(Object.entries({ ...currentTerms, ...nextTerms }).map(([name, id]) => [id, name]))
const additional = new Set(Object.values(nextTerms))
const oldStandard = 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=340A4AF12A860FB365729480933AFDC8'
const newStandard = 'https://std.samr.gov.cn/gb/search/gbDetailed?id=5CB12E0EFAA02034E06397BE0A0A34FB'
const listReference = 'https://yanfa.foodmate.net/news/show-2571.html'
const exception = 'https://www.nhc.gov.cn/sps/c100087/201306/757c0cedc1504f4c924483368e3a1f0d.shtml'
export const spiceSearch = (id) => relatedNames.get(id) || ''
const directoryLinks = {
  IN02: '黑胡椒',
  IN04: '姜（生姜、干姜）',
  IN05: '姜黄',
  IN08: '小茴香',
  IN16: '肉桂',
  IN24: '西红花',
  IN27: '荜茇',
  IN28: '八角茴香',
  IN33: '丁香',
  IN41: '肉豆蔻',
  SC01: '花椒',
  SC02: '花椒',
  SC03: '山柰',
  SC04: '草果',
  SC05: '砂仁',
  SC06: '白芷',
  SC07: '高良姜',
  SC12: '紫苏籽',
  SC21: '紫苏',
  SC28: '橘皮',
  SC30: '姜（生姜、干姜）',
  CN12: '甘草',
  CN14: '薄荷',
  CN15: '黑芝麻',
  CN19: '黄芥子',
  CN20: '藿香',
  CN21: '当归',
  CN22: '肉苁蓉（荒漠）',
  CN23: '决明子',
  CN24: '化橘红',
  CN25: '山楂',
  CN26: '龙眼肉（桂圆）',
  CN27: '枸杞子',
  CN28: '荷叶',
  CN29: '罗汉果',
  CN30: '枣（大枣、酸枣、黑枣）',
  CN31: '益智仁',
  FR29: '乌梅',
}
export function seasoningRef(id) {
  const name = relatedNames.get(id),
    legal = directoryLinks[id]
  if (!name && !legal) return ''
  const item = legal && herbs.find((h) => h.name === legal)
  const info = name
    ? '<p class="meta">调味名称对照 · ' +
      name +
      '　' +
      (additional.has(id) ? '2026 版新增，2027 年 4 月 1 日实施。' : '新旧两版均有相关名称。') +
      '这里只关联检索词，基原和使用部位须另核标准。</p>'
    : ''
  const standards = name
    ? link(
        additional.has(id) ? newStandard : oldStandard,
        additional.has(id) ? 'GB/T 12729.1—2026' : 'GB/T 12729.1—2008',
      ) + link(listReference, '名称整理参考')
    : ''
  const comparison = item
    ? btn('quick:med:' + herbs.indexOf(item), '另核食药物质「' + item.name + '」', 'textbutton')
    : ''
  const caution =
    item?.year === '2019'
      ? '<p class="useLimit">按食药物质公告，「' + item.name + '」仅作为香辛料和调味品使用。</p>'
      : ''
  return info + caution + '<div class="lawLinks">' + standards + comparison + '</div>'
}

export function seasoningIndex() {
  const list = (terms) =>
    '<div class="termList">' +
    Object.entries(terms)
      .sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
      .map(([name, id]) => btn('spiceNote:' + id, name))
      .join('') +
    '</div>'
  return `<details class="spiceIndex">
    <summary>中国香辛料名称对照 · 2008 版与 2026 版</summary>
    <p>《香辛料和调味品 名称》2026 版定于 2027 年 4 月 1 日实施。这里根据公开整理的名称查厨房笔记，不能用来判断食品准入。查植物来源、使用部位或具体要求时，请看相应版本原文。</p>
    <h2>两版相关名称 · ${Object.keys(currentTerms).length}</h2>
    ${list(currentTerms)}
    <h2>2026 版新增名称 · ${Object.keys(nextTerms).length}</h2>
    ${list(nextTerms)}
    <p class="useLimit">2008 版还列有罂粟。2013 年主管部门批复明确排除罂粟种子，本页不把它列作可用调味原料。</p>
    <div class="lawLinks">${link(oldStandard, '2008 版 · 国家标准信息')}${link(newStandard, '2026 版 · 实施日期')}${link(exception, '2013 年批复')}${link(listReference, '名称对照参考 · 食品伙伴网')}</div>
  </details>`
}
