import { labels } from './data'
import { esc, btn, icon, link } from './ui'
import namesakes from './folios/matched.json'

const area = ([source, id]) => source === 'composition' ? id.startsWith('F') ? 'us' : 'jp' : source
const sourceLabels = {
  food: '美国 · USDA 历史库', us: '美国 · USDA 基础库', jp: '日本 · 食品成分', local: '台湾地区 · 食品成分'
}
const uid = ([tab, id]) => (area([tab, id]) === 'us' ? id.slice(1) : id)
const identity = row => (['us','food'].includes(area(row)) ? 'FDC ' : '') + uid(row)
const sampleName = row => [row[2],row[3],row[4]].filter(Boolean).join(' · ')
const original = id => id.startsWith('F') ? 'composition' : 'food'
const matched = new Map()
const literal = namesakes.filter(pair => pair[0] === 'exact')
for (const [rule, left, right] of namesakes) {
  matched.set(left[0], { rule, other: right })
  matched.set(right[0], { rule, other: left })
}
const open = (id, text) => btn('namesake:' + id, esc(text) + icon('ArrowRight',15), 'textbutton')
const usInfo = 'https://fdc.nal.usda.gov/data-documentation.html'
export function partner(id) {
  const entry = matched.get(id)
  return entry ? [original(entry.other[0]),entry.other[0]] : null
}
function usLabel(id) {
  const row = [original(id),id]
  return (id.startsWith('F') ? '基础库' : '历史库') + ' · ' + identity(row)
}
export function sameTitle(tab, row) {
  if (tab !== 'food' && !(tab === 'composition' && row[0].startsWith('F'))) return ''
  const pair = matched.get(String(row[0]))
  if (!pair) return ''
  const [id, title, kcal] = pair.other
  const label = pair.rule === 'exact' ? '同名样本' : '近似名称'
  return `<aside class="sameLabel">
    <b>${label} · ${esc(usLabel(id))}</b>
    <p lang="en">${esc(title)}</p>
    <p>另一条记录为 ${esc(kcal ?? '—')} kcal / 100 g。编号不同，保留各自的测定值。</p>
    ${open(id, '查这份样本')}</aside>`
}
export function auditExample(index) {
  const [rule,left,right] = namesakes[index]
  const title = rule === 'exact' ? '英文原名相同' : '英文名称写法相近'
  return `<span>${title}</span><div class="matchColumns">${[left,right].map(([id,name,kcal])=>`<div>
    <b lang="en">${esc(name)}</b>
    <span>${esc(kcal ?? '—')} kcal / 100 g</span>
    ${open(id,usLabel(id))}
  </div>`).join('')}</div>`
}
export function auditOverview() {
  const count = literal.filter(([,a,b])=>a[2]!==b[2]).length
  const first = namesakes.findIndex(([rule,a,b])=>rule==='exact'&&a[1]==='Radicchio, raw'&&a[2]!==b[2])
  const options = ['exact','similar'].map(rule => {
    const items = namesakes.map(([tag,a],i)=>tag===rule ? `<option value="${i}"${i===first?' selected':''}>${esc(a[1])}</option>` : '').join('')
    return `<optgroup label="${rule==='exact'?'原名完全相同':'大小写、标点或间距有别'}">${items}</optgroup>`
  }).join('')
  return `<details class="usCases"><summary>美国成分表中，同名的 ${literal.length} 对样本有何不同？</summary>
    <div><p>按英文原名逐字核对，${literal.length} 对同名，其中 ${count} 对标出的能量有差异。另有 ${namesakes.length-literal.length} 对只在大小写、标点或空格上有差别。美国历史库和基础库的样本编号均保留。</p>
    <label>查一组原名<select data-us-names>${options}</select></label>
    <div class="matchExample" aria-live="polite">${auditExample(Math.max(first,0))}</div>
    <p>不同样本的取样、分析及计算方法可能不同。${link(usInfo,'USDA · 各库的数据来源与方法')}</p></div>
  </details>`
}

const eligible = entry => Object.hasOwn(sourceLabels,area(entry))
const isUS = row => ['food','us'].includes(area(row))
const equalName = (a,b) => isUS(a) && isUS(b) && a[3]===b[3]
// Prefer the active sample and a second record of that ingredient. Never use
// classifications, recipes inferred from another dish, or averaged numbers.
export function startingPair(rows, tab, id) {
  rows = rows || []
  const usable = rows.map((row, i) => eligible(row) ? i : -1).filter(i=>i>=0)
  if (usable.length < 2) return
  const current = usable.find(i=>rows[i][0]===tab && rows[i][1]===id)
  const first = current ?? usable.find(i=>isUS(rows[i])) ?? usable[0]
  const left = rows[first]
  const right = usable.filter(i=>i!==first)
  const second = right.find(i=>current!=null && equalName(left,rows[i])) ??
    right.find(i=>area(left)==='local' ? isUS(rows[i]) : area(rows[i])==='local') ??
    right.find(i=>equalName(left,rows[i])) ??
    right.find(i=>area(rows[i])!==area(left)) ?? right[0]
  return [first,second]
}

export function compareMeasurements(key, samples, tab, id) {
  const pair = startingPair(samples, tab, id)
  if (!pair) return ''
  return `<details class="samplePair" data-measure-pair="${key}" data-start="${pair.join(',')}">
    <summary>并排看两份样本 · 每 100 克</summary>
    <div class="pairBody"></div></details>`
}
function chooser(rows, n, other, side) {
  const groups = Object.entries(sourceLabels).map(([source, title])=>{
    const options = rows.map((r, i)=>{
      if (area(r)!==source) return ''
      return `<option value="${i}"${i===n?' selected':''}${i===other?' disabled':''}>${esc(sampleName(r))} · ${esc(identity(r))}</option>`
    }).join('')
    return options ? `<optgroup label="${title}">${options}</optgroup>` : ''
  }).join('')
  return `<label>样本 ${side}<select data-pair-side="${side}">${groups}</select></label>`
}
function rawValues(tab,row) {
  if(tab==='composition')return row[5]
  if(tab==='food')return row.slice(3,13)
  if(tab==='local')return row.slice(7,17)
  throw new Error('无可对照样本')
}
const value = entry => entry==null || ['','-','—'].includes(String(entry).trim()) ? '—' : esc(entry)
export function readingTable(topic, rows, picked, items) {
  const chosen = picked.map(i=>rows[i])
  const records = items.map((row,i) => {
    const [tab,id] = chosen[i]
    if(String(row[0])!==id)throw new Error('编号不符')
    return rawValues(tab,row)
  })
  const names = chosen.map((row, i) => `<div>
      <small>${i?'B':'A'}　${sourceLabels[area(row)]}</small>
      <b>${esc(sampleName(row))}</b>
      ${btn('sample:'+topic+':'+picked[i],esc(identity(row))+icon('ArrowRight',14),'textbutton','查看样本 '+(i?'B':'A')+' '+identity(row))}
    </div>`).join('')
  const intro = equalName(...chosen)?'两条记录的英文原名相同，FDC 编号不同。':''
  const methods = chosen.some(r=>area(r)==='local') ? '台湾地区原表列粗蛋白与粗脂肪。' : ''
  const notes = chosen.some(r=>area(r)==='jp') ? '括号为推定值，Tr 为微量。' : ''
  const body = labels.map((label, i) => {
    const split = label.lastIndexOf(' ')
    const name = label.slice(0, split), unit = label.slice(split+1)
    return `<tr><th scope="row">${esc(name)} <small>${esc(unit)}</small></th>${records.map(r=>'<td>'+value(r[i])+'</td>').join('')}</tr>`
  }).join('')
  return `<div class="matchColumns">${names}</div>
    <table aria-label="每 100 克可食部分的样本数据">
     <thead><tr><th scope="col">每 100 g</th><th scope="col">样本 A</th><th scope="col">样本 B</th></tr></thead>
     <tbody>${body}</tbody>
    </table><p>${intro}${methods}${notes}缺项以 — 表示。比较前请核对部位、水分与加工方式。</p>`
}
const versions = new WeakMap()
export async function showPair(panel, rows, loader) {
  if (!rows || !panel.open) return
  const target = panel.querySelector('.pairBody')
  if (!target.children.length) {
    const [a,b] = panel.dataset.start.split(',').map(Number)
    target.innerHTML = `<div class="pairControls">${chooser(rows,a,b,'A')}${chooser(rows,b,a,'B')}</div>
       <div class="pairTable" aria-live="polite"></div>`
  }
  const out = target.querySelector('.pairTable')
  const selects = [...target.querySelectorAll('[data-pair-side]')]
  const picked = selects.map(s=>Number(s.value))
  selects.forEach((s,i)=>{
    for(const opt of s.options) opt.disabled = Number(opt.value)===picked[1-i]
  })
  const version = (versions.get(panel)||0)+1
  versions.set(panel,version)
  out.setAttribute('aria-busy','true')
  out.textContent = '正在核对原始编号…'
  try {
    const items = await Promise.all(picked.map(i=>loader(rows[i][0],rows[i][1])))
    if (!panel.isConnected || versions.get(panel)!==version) return
    out.innerHTML = readingTable(panel.dataset.measurePair,rows,picked,items)
  } catch {
    if(versions.get(panel)===version)out.textContent='未能打开原始数据。收起后展开可重试。'
  } finally {
    if (versions.get(panel)===version)out.removeAttribute('aria-busy')
  }
}
