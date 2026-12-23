import { isExtract, basisNote } from './sample-basis'
import {esc,link} from './ui'
import missing from './folios/chemistry-missing.json'
import './sample-chemistry.css'

// Nutrition is keyed to a source sample, never inferred from a plate or a species.
// Keep just the negative index in the app. Tables load only on opening a drawer.
const absent = Object.fromEntries(Object.entries(missing).map(([k,v])=>[k,new Set(v)]))
const pending = new WeakMap()
const sourceNames = {
  legacy:'美国 · USDA 历史库', foundation:'美国 · USDA 基础库',
  taiwan:'台湾地区 · 食品成分', japan:'日本 · 食品成分'
}
function source(tab,id){
  if(tab==='local')return 'taiwan'
  if(tab==='food')return 'legacy'
  if(tab==='composition')return id.startsWith('F')?'foundation':'japan'
}
const us = key => key==='legacy'||key==='foundation'
const label = (key,id) => us(key)?'FDC '+id.replace(/^F/,''):key==='japan'?id.slice(1):id
const values = (key,id) => key && !absent[key].has(id)
const primary = (key,id) => us(key)
  ? link('https://fdc.nal.usda.gov/food-details/'+id.replace(/^F/,'')+'/nutrients','USDA · '+label(key,id))
  : key==='japan'
    ? link('https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html','文部科学省 · 日本食品標準成分表（八訂）増補2023年')
    : link('https://data.gov.tw/dataset/8543','食藥署 · 食品營養成分資料集')

export function sampleChemistry(samples=[],tab,uid){
  const key = source(tab,uid)
  const rows = samples.filter(([t,id])=>source(t,id))
  const size = rows.filter(([t,id])=>values(source(t,id),id)).length
  if(!size)return ''
  const selected = key ? rows.findIndex(([t,id])=>t===tab&&id===uid) :
    rows.findIndex(([t,id])=>values(source(t,id),id))
  const options = rows.map(([t,id,name,original,form],i)=>{
    const k = source(t,id)
    const short = [name||original,form].filter(Boolean).join(' · ')
    const text = [sourceNames[k].split(' · ')[0],short,label(k,id)].join(' · ')
    const detail = [...new Set([name,original,form].filter(Boolean))].join(' · ')
    return `<option value="${esc(id)}" data-bank="${k}" data-sample-name="${esc(detail)}"${i===selected?' selected':''}>${esc(text)}${values(k,id)?'':' · 未列'}</option>`
  }).join('')
  return `<details class="sampleChem" data-sample-chem>
    <summary>成分细读<span>${size===rows.length?size:size+' / '+rows.length} 份样本 · ${rows.some(([,id])=>isExtract(id))?'按样本基准':'每 100 克'}</span></summary>
    <label>按部位和加工方式选样本<select data-chem-source>${options}</select></label>
    <div class="chemProgress" role="status" aria-atomic="true"></div>
    <div class="chemReport"></div>
  </details>`
}

const methods = {
  A:'分析值',AI:'引自分析资料',AR:'回归估计',AS:'加和',Z:'假定为零',NC:'计算值',NR:'其他成分推得',
  O:'推算',T:'引用他表',DA:'浓度折算',DI:'浓度折算',MA:'厂商分析',MC:'厂商提供',LC:'标签换算',
  JA:'汇总',JO:'汇总',CAZN:'同类食品推算'
}
function method(code){
  if(!code)return '未列方法'
  if(/^B/.test(code))return '相近样本推算'
  if(/^R|^FL/.test(code))return '配方推算'
  if(/^P/.test(code))return '组成推算'
  return methods[code]||'见来源'
}
const units = {g:1,mg:.001,'µg':.000001}
function expand(db,items){
  const groups = db.categories.map(name=>({name,rows:[]}))
  for(let i=0;i<items.length;i+=3){
    const [group,name,unit,code] = db.columns[items[i]]
    const raw = items[i+1]
    const number = raw.includes('Tr')?null:Number(raw.replace(/[()†]/g,''))
    const grams = number==null?null:number*units[unit]
    groups[group].rows.push({name,raw,unit,code,how:items[i+2],grams})
  }
  return groups.filter(g=>g.rows.length)
}
const explanations = {
  '氨基酸':'成分表里的谷氨酸可包含蛋白质中的部分，不能用它推算游离谷氨酸或鲜味强度。',
  '脂肪酸':'18:1 表示 18 个碳、1 个双键。总项可能包含多种异构体，和细分项有重叠。',
  '糖与糖醇':'糖的种类、酸度和温度都会影响甜感。这里列的是质量。',
  '有机酸':'有机酸含量与酸碱度是两种指标。'
}
function section({name,rows},isUs){
  const max = Math.max(...rows.map(x=>x.grams||0))
  const positives = rows.filter(x=>x.grams!==0)
  const zeros = rows.filter(x=>x.grams===0)
  function line({name,raw,unit,how,grams,code}){
    const width = grams?100*grams/max:0
    const info = isUs?method(how)+(how?' · '+how:''):code
    return `<div class="chemDatum">
      <dt>${esc(name)}</dt><dd>${esc(raw)} ${esc(unit)}</dd>
      <dd class="chemMethod">${esc(info)}</dd>
      ${width?`<dd class="chemGauge" aria-hidden="true"><span style="width:${width}%"></span></dd>`:''}
    </div>`
  }
  const hint = positives.length && explanations[name]
  return `<section class="chemGroup">
    <h4>${esc(name)}</h4>
    ${positives.length?`<dl>${positives.map(line).join('')}</dl>`:''}
    ${zeros.length?`<details><summary>表中记作零的项目 · ${zeros.length}</summary><dl>${zeros.map(line).join('')}</dl></details>`:''}
    ${hint?`<p>${hint}</p>`:''}
  </section>`
}
function render(db,bank,id){
  const groups = expand(db,db.samples[id])
  const items = groups.flatMap(g=>g.rows)
  const codes = [...new Set(items.map(x=>x.how).filter(Boolean))].sort()
  const note = us(bank)?'条目保留来源方法。假定为零和分析结果分开列明。':
    bank==='japan'?'Tr 表示微量，括号表示推定值。项目旁列原表号和代码。':'项目旁列食藥署的原分析项名。'
  const graph = items.some(x=>x.grams)?'同组中最长一条为该组最大值。不同组各用自己的标尺。':''
  const record = us(bank)?`<details class="chemProvenance"><summary>USDA 项目编号与取值方法</summary>
    <p>${items.map(x=>esc(x.name)+' '+esc(x.code)).join('、')}</p>
    ${codes.map(c=>`<p><b>${esc(c)} · ${method(c)}</b> <span lang="en">${esc(db.methods[c])}</span></p>`).join('')}
  </details>`:''
  return `<p class="chemKey">${basisNote(id)}${graph}未列的项目不能按零计算。${note}</p>
    ${groups.map(g=>section(g,us(bank))).join('')}${record}
    ${primary(bank,id)}`
}

export async function readChemistry(panel,load){
  const option = panel.querySelector('select').selectedOptions[0]
  const bank = option.dataset.bank, id = option.value
  const status = panel.querySelector('.chemProgress')
  const report = panel.querySelector('.chemReport')
  const token = Symbol()
  pending.set(panel,token)
  report.innerHTML = `<div class="chemSpecimen">${esc(sourceNames[bank])} · ${esc(label(bank,id))}<br>${esc(option.dataset.sampleName)}</div>`
  if(!values(bank,id)){
    status.textContent = '所选样本没有收录这些分项，可切换到另一份样本。'
    report.insertAdjacentHTML('beforeend',primary(bank,id))
    return
  }
  status.textContent = '正在读取成分表…'
  try {
    const db = await load('chemistry-'+bank)
    if(!panel.isConnected||pending.get(panel)!==token)return
    report.insertAdjacentHTML('beforeend',render(db,bank,id))
    status.textContent = label(bank,id)+' · 共 '+db.samples[id].length/3+' 项'
  } catch {
    if(pending.get(panel)===token)status.textContent = '这份成分表未能载入。请收起后重新打开。'
  }
}
