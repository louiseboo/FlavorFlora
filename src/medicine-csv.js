// The archive retains its official numbering. Both the on-screen selection
// and the CSV exclude the same six entries, independent of search filters.
const outsideEdition = new Set(['乌梢蛇', '牡蛎', '阿胶', '鸡内金', '蜂蜜', '蝮蛇'])
export const inEdition = row => !!row && !outsideEdition.has(row.name)
export const interpretation = {
  2023: 'https://www.samr.gov.cn/xw/sj/art/2023/art_8d005589c2914083a4aa9442102babf8.html',
  2024: 'https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2024082618294573714/index.shtml',
}
export const spiceOnly = '仅作为香辛料和调味品使用。'
export const guidanceText = (r) =>
  !r.limits
    ? ''
    : '本批按传统方式适量食用。官方解读不推荐孕妇、哺乳期妇女和婴幼儿等特殊人群食用。' +
      (r.name === '天麻'
        ? '另提示过敏体质者不宜食用天麻。'
        : ['党参', '西洋参'].includes(r.name)
          ? '另提示' + r.name + '不宜与藜芦同用。'
          : '')
export const itemAdvice =
  'https://wsjkw.zhoukou.gov.cn/sitesources/wsjkwyh/page_pc/zwgk/fdzdgknr/zcjd/articleb4f9398701b74eadb09e4daaf0a45af6.html'

export function medicineCSV(law) {
  const columns = [
    '序号',
    '文件列名',
    '批次',
    '依据',
    '文件落款',
    '基原',
    '学名简写',
    '科',
    '部位',
    '文件说明',
    '公告解读提示',
    '干品铅上限 mg/kg',
    '干品镉上限 mg/kg',
    '干品砷上限 mg/kg',
    '干品汞上限 mg/kg',
    '干品二氧化硫上限 mg/kg',
    '名单或附件',
    '公告正文',
    '解读',
    '分项说明',
    '管理规定',
    '核对日期',
    '使用提示',
  ]
  const rows = law.entries.filter(inEdition).map((r, i) => {
    const d = law.documents.find((d) => d.year === r.year)
    return [
      i + 1,
      r.name,
      r.year,
      d.ref,
      d.date,
      r.from,
      r.latin,
      r.family,
      r.part,
      r.year === '2002'
        ? '附件 1 只列名称。'
        : r.year === '2019'
          ? spiceOnly + (r.name === '西红花' ? '在香辛料和调味品中又称“藏红花”。' : '')
          : '限量按干品列示，鲜品按水分折算。',
      guidanceText(r),
      ...Array.from({ length: 5 }, (_, j) => r.limits?.[j]),
      d.link,
      d.announcement,
      interpretation[r.year],
      r.year === '2023' ? itemAdvice : '',
      law.management,
      law.checked,
      '植物与菌藻选录。空白表示本表未列，不代表无限制。名单不延伸至其他物种、部位或提取物。具体要求以现行文件为准。',
    ]
  })
  const quote = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"'
  return '\uFEFF' + [columns, ...rows].map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n'
}
