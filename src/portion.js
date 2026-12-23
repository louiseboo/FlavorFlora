import { hasSurvey, weightRange } from './sodium-range'
import { waterLine } from './moisture'
import { isExtract, sampleBasis, weightNote } from './sample-basis'
import {esc, link} from './ui'
import {rollImage} from './fieldguide'

const units = {
  tsp: '茶匙', tbsp: '汤匙', tablespoon: '汤匙', teaspoon: '茶匙',
  cup: '杯', oz: '盎司', ounce: '盎司', 'fl oz': '液体盎司', lb: '磅', serving: '份',
  piece: '块', pieces: '块', slice: '片', slices: '片', sprigs: '枝', leaves: '片叶',
  dash: '小撮', clove: '瓣', can: '罐', package: '包', item: '个', kernel: '粒', kernels: '粒',
  'cup leaves, whole': '杯整叶', 'cup sprigs': '杯枝叶', 'cup slices': '杯切片',
  'tsp or 1 packet': '茶匙或 1 包', 'cup (8 fl oz)': '杯（8 液体盎司）',
  'piece, cooked, excluding refuse (yield from 1 lb raw meat with refuse)': '份熟肉可食部分（原料含不可食部分共 1 磅）',
}
const state = {
  crumbled: '揉碎', ground: '研磨', whole: '整粒', leaves: '叶', chopped: '切碎',
  drained: '沥干', shredded: '切丝', diced: '切丁', sliced: '切片', 'chopped or diced': '切碎或切丁',
}
const labels = ['能量', '蛋白质', '脂肪', '碳水化合物', '膳食纤维', '钠']
const scales = ['kcal', 'g', 'g', 'g', 'g', 'mg']
const archive = 'https://epi.grants.cancer.gov/asa24/resources/portionsize.html'
const foodTables = 'https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/food-surveys-research-group/docs/fndds-download-databases'
const years = {2:'2021–2023', 8:'2019–2020', 14:'2017–2018', 20:'2015–2016'}
const portions = { food: row=>row.slice(3,9), local: row=>row.slice(7,13), composition: row=>row[5].slice(0,6) }

function nameOf(n, unit) {
  const [key, part, extra] = unit.split(', ')
  const text = units[unit] || (!extra && units[key] && state[part] ? units[key] + '（' + state[part] + '）' : unit)
  return n + ' ' + text
}
function portionName(q) {
  const match = q.match(/^([0-9./-]+) (cups?|ounces?|tablespoons?|teaspoons?|pieces?|slices?)$/i)
  return match ? nameOf(match[1].replace('-', ' '), match[2].toLowerCase().replace(/s$/,'')) : q
}
function renderGallery(db, fid) {
  const item = db?.samples?.[fid]
  if (!item) return ''
  const [name, code, year, ids] = item
  const plates = ids.map(id=>{
    const [, , , filename, title, quantity] = db.media[id]
    return `<figure>${rollImage(db,id,name+' · '+portionName(quantity),'helpingPhoto')}<figcaption lang="zh" title="${esc(title+' · '+filename)}">${esc(portionName(quantity))}</figcaption></figure>`
  }).join('')
  return `<div class="helpingPage">
    <h4>放到盘子里看看</h4>
    <div class="helpingGallery">${plates}</div>
    <p>美国 ASA24 份量示例 · <span lang="en">${esc(name)}</span>。画面与下方的换算相互独立，食材形态和制法可能有别。</p>
    <details><summary>份量照片与原始编号</summary>
      <p>美国国家癌症研究所（NCI）· 贝勒医学院儿童营养研究中心与 Westat。已按比例缩小并转为 WebP。</p>
      <ol>${ids.map(id => `<li lang="en">${esc(db.media[id][4])} · ${esc(db.media[id][3])}</li>`).join('')}</ol>
      ${link(archive,'NCI · ASA24 说明与原图')} ${link(foodTables,'FNDDS '+years[year]+' · '+code)}
    </details>
  </div>`
}

export function helpingThumb(db,id) {
  const images=db?.samples?.[id]?.[3]
  return images?rollImage(db,images[Math.floor(images.length/2)],'','recordPhoto servingThumb'):''
}

// Parentheses and trace values in the MEXT source are not measured zeroes.
const numeric = /^\d+(?:\.\d+)?$/
const decimal = new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2,useGrouping:false})
export function scaleAmount(raw,g) {
  if(raw == null || raw === '') return '—'
  const value = String(raw).trim()
  if(!value||['-','—'].includes(value))return '—'
  const approx=value.startsWith('(')&&value.endsWith(')')
  const number=approx?value.slice(1,-1):value
  if(/^tr$/i.test(number))return approx?'(Tr)':'Tr'
  if(!numeric.test(number))return '—'
  const computed=Number(number)*g/100
  const formatted = computed>0&&computed<.01 ? '<0.01' : decimal.format(computed)
  return approx?'('+formatted+')':formatted
}
function result(values, g) {
  if(!Number.isFinite(g)||g<=0||g>1000000) return '<p class="measureError">请输入大于 0 且不超过 1,000,000 的克数。</p>'
  return labels.map((label,i)=>{
    const value=scaleAmount(values[i],g)
    return `<div><small>${label}</small><strong>${esc(value)}</strong>${value==='—'||value.includes('Tr')?'':'<i>'+scales[i]+'</i>'}</div>`
  }).join('')
}
export function servingPanel(tab, row, cache, collapsed=true) {
  if(!Object.hasOwn(portions,tab)) return ''
  const survey = hasSurvey(tab,row[0])
  const values = portions[tab](row)
  const measures = tab==='food'?cache.measures[row[0]][1]:[]
  const selected = measures.find(m=>m[1].startsWith('tsp')) || measures[0]
  const gram = selected?.[2] ?? 100
  const label = selected ? nameOf(selected[0],selected[1]) : ''
  const switches = measures.map(m=>`<option value="${m[2]}"${m===selected?' selected':''}>${esc(nameOf(m[0],m[1]))} · ${m[2]} g</option>`).join('')
  const dropdown = measures.length ? `<label>原表分量<select data-mass-option>${switches}<option value="100">每 100 克</option><option value="">自填克数</option></select></label>` : ''
  const defined=selected&&label.length<=14
  const summary=isExtract(row[0]) ? '按溶出物重量换算' : defined ? label+'约 '+gram+' 克' : '按实际分量换算'
  const unitRef=weightNote(row[0]) || (measures.length?'分量和克重来自 USDA SR Legacy，原记录可在成分表下方查阅。':'')
  const explanation=tab==='composition'&&row[4]==='MEXT'?'括号保留推定值，Tr 表示微量。':''
  return `<details class="further measurePanel"${collapsed&&!survey?'':' open'}>
    <summary>${esc(summary)}${defined?' · 换算':''}</summary>
    ${tab==='food'?renderGallery(cache.helpings,row[0]):''}
    ${waterLine(tab,row[0])}
    <div class="weighForm">${dropdown}
      <label>${sampleBasis(row[0])}（克）<input type="number" inputmode="decimal" step="any" min="0.001" max="1000000" value="${gram}" data-mass></label>
    </div>
    <div class="portionResult" data-basis="${esc(JSON.stringify(values))}" aria-live="polite">${result(values,gram)}</div>
    ${survey?`<p data-sodium="${row[0]}" aria-live="polite">${weightRange(row[0],gram,scaleAmount)}</p>`:''}
    <p>${unitRef}按本条每 100 克数据等比估算，缺项保留为 —。${explanation}仅作量感参考，不作摄入建议。</p>
  </details>`
}
export function updatePortion(target) {
  const panel=target.closest('.measurePanel')
  const input=panel.querySelector('[data-mass]')
  const select=panel.querySelector('[data-mass-option]')
  if(target===select) {
    if(!select.value){input.focus();input.select();return}
    input.value=select.value
  }else if(select)select.value=''
  const out=panel.querySelector('.portionResult')
  if(select){
    const title=panel.querySelector('summary')
    title.textContent=select.value?select.selectedOptions[0].textContent+' · 换算':'按实际分量换算'
  }
  out.innerHTML=result(JSON.parse(out.dataset.basis),input.valueAsNumber)
  const survey=panel.querySelector('[data-sodium]')
  if(survey)survey.innerHTML=weightRange(survey.dataset.sodium,input.valueAsNumber,scaleAmount)
}
