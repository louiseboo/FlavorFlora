import law from './regulations.json'
import { docSources, herbs, norm, url } from './data'
import { medicineCSV, interpretation, spiceOnly, guidanceText, itemAdvice } from './medicine-csv'
import { btn, esc, link } from './ui'

export const verifiedDate = law.checked
const batch = (year) => law.documents.find((d) => d.year === year)
const contexts = new Map([
  ['人参', '人参（人工种植）另见新食品原料。西洋参、党参各有列名，不可互相替代。'],
  [
    '藏红花',
    '2019 年公告注明，“西红花”在香辛料和调味品中又称“藏红花”。列明部位为柱头，仅作为香辛料和调味品使用。',
  ],
  ['番红花', '“西红花”的基原为番红花，列明部位为柱头，仅作为香辛料和调味品使用。'],
  ['红花', '目录列名“西红花”，请勿把红花与西红花混同。'],
  ['桃胶', '桃胶另见新食品原料公告。'],
  ['虫草花', '请按“蛹虫草”查新食品原料公告并核对实际基原。'],
  ['蛹虫草', '请另核新食品原料公告中的具体条件。'],
  ['留兰香', '目录中的“薄荷”不等于所有薄荷属植物。'],
  ['肉苁蓉', '2023 年公告明确列为“肉苁蓉（荒漠）”，部位为肉质茎。'],
  ['铁皮枫斗', '请核对来源、部位与制法，目录按“铁皮石斛”列名。'],
  ['重瓣红玫瑰', '重瓣红玫瑰另有普通食品的文件依据。不要把观赏品种当成食品用花。'],
  ['玫瑰花', '重瓣红玫瑰另有普通食品的文件依据，不能由此延伸到所有玫瑰。'],
  ['五指毛桃', '国卫办食品函〔2014〕205 号另按有传统食用习惯的普通食品管理。请认清来源，警惕混入钩吻。'],
  ['姜黄素', '目录列名姜黄，仅作香辛料和调味品。姜黄素另查食品添加剂标准。'],
  ['白姜黄', '白姜黄与公告中的姜黄须按植物来源分开核对。'],
  ['五味子', '请区分保健食品原料和食药物质。'],
  ['番木瓜', '目录中的“木瓜”不能直接对应水果摊上的番木瓜。'],
  ['木瓜', '请核对具体基原，勿与番木瓜混同。'],
  ['黄芥子', '药材名与商品颜色分开核对。'],
  ['白芥子', '目录列黄芥子，不能按颜色互相替代。'],
  ['白胡椒', '原名单列的是黑胡椒。'],
  ['萝卜', '莱菔子对应种子，萝卜根另看普通食品资料。'],
  ['莲藕', '按目录分别查莲子和荷叶，不能延伸到整株莲。'],
  ['灵芝孢子粉', '灵芝条目列明子实体，不能延伸到孢子粉。'],
  ['杜仲', '杜仲叶的列名不包括杜仲树皮。'],
  ['橘红', '2002 年名单使用“桔红”，与 2024 年列名的化橘红分开核对。'],
  ['陈皮', '可查橘皮、桔红、化橘红，各自的部位和来源要单独核对。'],
  ['石斛', '目录中明确列出铁皮石斛的茎，不能泛指全部石斛。'],
])
const otherNotices = new Map([
  ['人参', '人参（人工种植）'],
  ['桃胶', '桃胶'],
  ['虫草花', '蛹虫草'],
  ['蛹虫草', '蛹虫草'],
])
const labels = new Map(herbs.map((h) => [norm(h.name), h]))
// Names explicitly grouped by the ministry are distinct from search aliases.
const included = new Map()
for (const row of herbs) {
  const match = row.name.match(/^(.+)（(.+)）$/)
  if (!match || row.name === '肉苁蓉（荒漠）') continue
  included.set(match[1], row.name)
  for (const key of match[2].split('、')) included.set(match[1] === '杏仁' ? key + '杏仁' : key, row.name)
}
export function medSearchNote(query, compact = false) {
  const term = query.trim(),
    q = norm(term)
  if (!q) return ''
  const exact = labels.get(q)
  if (compact && !contexts.has(term) && !exact && !included.has(term)) return ''
  if (!compact && /^(2002|2019|2023|2024|药食同源|食药同源|食药物质)$/.test(term)) return ''
  const next = otherNotices.get(term)
  const cross = next
    ? ' ' + btn('lookupNotice:' + next, '查「' + esc(next) + '」原料公告', 'textbutton')
    : term === '五指毛桃'
      ? ' ' + link('https://zwfw.nhc.gov.cn/kzx/tzgg/xspylsp_225/201403/t20140313_1277.html', '查国家复函')
      : ['重瓣红玫瑰', '玫瑰花'].includes(term)
        ? ' ' +
          link(
            'https://www.gov.cn/fuwu/2018-07/17/5306995/files/773fbddfbf2144718a2e14033e6684c5.pdf#page=198',
            '查玫瑰花说明',
          )
        : ''
  const line = exact
    ? '「' + esc(exact.name) + '」与文件列名一致。' + (exact.year === '2019' ? spiceOnly : '')
    : included.has(term)
      ? '文件把「' + esc(term) + '」列在「' + esc(included.get(term)) + '」中，合计为一项。'
      : '本站选录未以「' +
        esc(term) +
        '」单独列名。' +
        (contexts.has(term) ? '' : '请核对匹配到的原名、部位和基原。')
  return (
    '<p class="medMatch">' +
    (compact ? '<b>中国食药物质</b>　' : '') +
    line +
    esc(contexts.get(term) || '') +
    cross +
    '</p>'
  )
}

export function medHeader(cat) {
  const file = import.meta.env.DEV
    ? 'data:text/csv;charset=utf-8,' + encodeURIComponent(medicineCSV(law))
    : url('data/food-medicine-cn.csv')
  return `<aside class="lawIntro" aria-label="中国食药物质目录依据">
    <div class="lawTitle"><h2>按公告批次查选录</h2><span>核对至 ${law.checked}</span></div>

    <div class="lawYears" role="group" aria-label="选择公告批次">
      ${docSources.map(([year, , , names]) => `<button type="button" data-act="batch:${year}" aria-pressed="${cat === year}"><b>${year}</b> ${names.split(' ').length} 项</button>`).join('')}
    </div>
    <p class="useLimit">2019 年新增的当归、山柰、西红花、草果、姜黄、荜茇，仅作为香辛料和调味品使用。</p>
    <a class="directoryDownload" href="${file}" download="中国食药物质-植物与菌藻选录-${law.checked}.csv">下载本站选录 ${herbs.length} 项 · CSV</a>
    <details><summary>四批原文、列名口径与管理规定</summary>
      <p>国家公布的「按照传统既是食品又是中药材的物质」共 ${law.entries.length} 项。这里按植物、菌藻及其制品选录 ${herbs.length} 项，完整目录见下列原文。按原文件计数，括号内的名称不拆项。保健食品原料、新食品原料和试点不据此列入。</p>
      <div class="lawLinks">${law.documents.map((d) => link(d.link, d.ref + (d.year >= '2023' ? ' · 附件' : ''))).join('')}
      ${link(law.management, '国卫食品发〔2021〕36 号 · 目录管理规定')}
      ${link(law.countSource, '市场监管总局 · ' + law.countDate + ' 公开的答复（106 项）')}</div>
      <p>本页展示核对当日的资料。目录动态管理，产品生产经营应核对后续公告与适用标准，不得声称具有保健功能或涉及疾病预防治疗。未在此列名也不说明不能作为普通食品使用。</p>
    </details>
  </aside>`
}

export function medFacts(r, fact) {
  const source = batch(r.year)
  const items = r.part
    ? '<dl>' +
      fact('文件列名基原', r.from) +
      fact('文件学名简写', r.latin) +
      fact('文件所属科', r.family) +
      fact('列明部位', r.part) +
      '</dl>'
    : '<p>附件 1 只列名称，没有逐项列出基原、科属和部位。下方生物举例只帮助认识原料。</p>'
  const limits = r.limits
    ? `<details class="limits"><summary>公告附件的安全限量值 · 干品</summary>
    <dl>${r.limits.map((n, i) => fact(['铅 Pb', '镉 Cd', '砷 As', '汞 Hg', '二氧化硫 SO₂'][i], '≤ ' + n + ' mg/kg')).join('')}</dl>
    <p>限量按干品确定，鲜品按水分折算。此表用于核看附件，不是食用量。检测方法、农药限量及其他适用要求请查原文与现行标准。</p></details>`
    : ''
  const guidance = r.limits
    ? `<div class="legalAdvice"><b>公告解读 · 人群提示</b><p>${guidanceText(r)}</p>
    <div class="lawLinks">${link(interpretation[r.year], r.year + ' 年官方说明')}${r.year === '2023' ? link(itemAdvice, '分项解读') : ''}</div></div>`
    : ''
  return `<div class="lawRef"><strong>${source.ref}</strong>　${source.date} · 文件落款</div>
    ${r.year === '2019' ? '<p class="useLimit"><b>' + spiceOnly + '</b></p>' : ''}
    ${items}${r.name === '西红花' ? '<p>公告注明，在香辛料和调味品中又称“藏红花”。</p>' : ''}${guidance}${limits}
    ${r.plate ? '<p>关联详卡「' + esc(r.plate.name) + '」　' + esc(r.plate.scope) + '。</p>' : ''}
    <div class="warning">列名不延伸到近似物种、其他部位或提取物。请核对适用人群、来源、制法与最新公告，不据此采食、用药或判断产品合规。</div>
    <div class="lawLinks">${link(r.link, r.doc + (r.limits ? ' · 附件' : ''))}${r.limits ? link(source.announcement, '公告正文 · 国家卫生健康委员会公报') : ''}${link(law.management, '食药物质目录管理规定')}</div>
    <p class="meta">中国 · 核对至 ${law.checked}　${btn('medBrowse', '查本站选录 ' + herbs.length + ' 项', 'textbutton')}</p>`
}
