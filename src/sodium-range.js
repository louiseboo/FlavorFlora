import {btn, esc, icon, link} from './ui'
import './sodium-range.css'

// Thomas, Ahuja & Daniel, USDA/ARS. Table 1, milligrams of sodium
// per 100 g. A menu-name comparison, not a join to the lab samples.
// FDC SR Legacy ID, group name, key, n, mean, std dev, min, max, CV (%).
const source = 'https://www.ars.usda.gov/ARSUserFiles/80400525/Articles/NDBC38_ChineseRest.pdf#page=1'
export const restaurantSurvey = [
  ['168072','牛肉炒什蔬','B1427',12,393,120,118,584,31],
  ['168083','鸡肉炒面','B1430',12,311,127,75,505,41],
  ['167678','鸡肉炒什蔬','B1425',11,431,113,273,711,26],
  ['167668','无肉炒饭','B69',12,361,96,215,509,27],
  ['167675','左宗棠鸡','B1422',12,435,55,298,501,13],
  ['167676','宫保鸡丁','B1423',12,402,89,284,535,22],
  ['167674','柠檬鸡','B1421',14,252,141,97,490,56],
  ['167679','橙味鸡','B1426',9,553,183,381,950,33],
  ['168080','虾仁炒什蔬','B1428',12,375,98,149,514,26],
  ['168082','咕咾肉','B72',12,304,118,144,578,39],
  ['168084','蔬菜炒面','B1431',10,344,92,227,528,27],
  ['167677','蔬菜捞面','B1424',12,430,63,371,578,15]
]
const byID=new Map(restaurantSurvey.map(row=>[row[0],row]))
const byPlate=new Map(restaurantSurvey.map(row=>[row[2],row]))
const byAverage=restaurantSurvey.slice().sort((a,b)=>a[4]-b[4])
export const hasSurvey=(tab,id)=>tab==='food'&&byID.has(String(id))

export function weightRange(id, grams, scale) {
  const row=byID.get(String(id))
  if(!row||!Number.isFinite(grams)||grams<=0||grams>1000000) return ''
  const [,name,,n,mean,,min,max]=row
  return `按相同重量换算，另查餐馆调查的 ${n} 个${name}样本，钠约为
    <strong>${esc(scale(min,grams))}–${esc(scale(max,grams))} mg</strong>，均值 ${esc(scale(mean,grams))} mg。下文图表保留每百克的原数。`
}

function bar(row, book, active) {
  const [id,name,key,n,mean,,min,max]=row
  const i=book[key].samples.findIndex(s=>s[0]==='food'&&s[1]===id)
  const text=`<span class="sodiumName">${name}${active?'':icon('ArrowUpRight',14)}</span>
    <span>${n} 个样本</span>
    <span class="sodiumTrack" aria-hidden="true"><i style="left:${min/10}%;width:${(max-min)/10}%"></i><b style="left:${mean/10}%"></b></span>
    <span>${min}–${max} mg</span><span>均值 <strong>${mean}</strong> mg</span>`
  return active ? `<div class="sodiumRow" aria-current="true">${text}</div>` :
    btn('sample:'+key+':'+i,text,'sodiumRow','查看美国成分表 · '+name)
}

export function surveyChart(key, tab, uid, book) {
  const row=byPlate.get(key)
  if(!row || (tab && (!hasSurvey(tab,uid)||row[0]!==String(uid))))return ''
  const [,name,,n,,sd,min,max,cv]=row
  return `<section class="sodiumSurvey">
    <h3>同一道菜，钠差多少？</h3>
    <p>把${n}个${name}样本都折到 100 克，钠最低 ${min} 毫克，最高 ${max} 毫克。横线是这组样本的范围，圆点是均值。</p>
    ${bar(row,book,!!tab)}
    <details><summary>与另外 11 道菜对照</summary>
      <p>按均值从低到高。每条横轴都从 0 到 1,000 毫克，单位为钠毫克 / 100 克。点菜名可翻到对应的美国成分表。</p>
      ${byAverage.map(entry=>bar(entry,book,entry===row)).join('')}
    </details>
    <p>美国农业部在 2009 年和 2013 年分批调查了美国独立中餐馆。${name}这一组的标准差是 ${sd} 毫克，变异系数为 ${cv}%。实测范围只描述当时的样本，不能预测眼前这一盘。</p>
    <p>按菜单名称对照。原研究与 SR Legacy 成分表的样品范围和均值可能不同，分量换算保留各自的数值。${link(source,'USDA · 原研究表 1')}</p>
  </section>`
}
