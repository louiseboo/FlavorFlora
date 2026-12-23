import { waterChart } from './moisture'
import { isExtract, sampleBasis, comparisonNote } from './sample-basis'
import { labels } from './data'
import { esc, btn, icon, link } from './ui'
import namesakes from './folios/matched.json'
import registry from './folios/us-reference.json'

const { numbers, scientific, shared } = registry
const crosswalk = new Map()
const byName = new Set(namesakes.map(([,a,b])=>[a[0],b[0]].sort().join('/')))
const cases = [...namesakes]
for(const [a,b] of shared){
  crosswalk.set(a[0],b)
  crosswalk.set(b[0],a)
  if(!byName.has([a[0],b[0]].sort().join('/')))cases.push(['ndb',a,b])
}
export function usWords(id){
  return Object.hasOwn(numbers,id) ? ['NDB '+numbers[id], 'FDC '+String(id).replace(/^F/,''), scientific[id]].filter(Boolean) : []
}
export const sampleTerms=query=>query.normalize('NFKC')
  .replace(/\b(ndb|fdc)\s*(?:id|no\.?)?[:#\s-]*0*(\d+)/gi,'$1$2')
export function referenceNumber(id){
  return Object.hasOwn(numbers,id) ? numbers[id] : ''
}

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
  const other = entry?.other ?? crosswalk.get(id)
  return other ? [original(other[0]),other[0]] : null
}
function usLabel(id) {
  const row = [original(id),id]
  return (id.startsWith('F') ? '基础库' : '历史库') + ' · ' + identity(row)
}
export function sameTitle(tab, row) {
  if (tab !== 'food' && !(tab === 'composition' && row[0].startsWith('F'))) return ''
  const key=String(row[0]), ndb=referenceNumber(key), name=scientific[key]
  const identification = `<p class="usIdentity"><b>NDB ${esc(ndb)}</b>${name?`<span>原表学名 <i lang="la">${esc(name)}</i></span><span>按 USDA 原文保留，可能采用旧名或较宽的分类。</span>`:''}</p>`
  const pair=matched.get(key), related=crosswalk.get(key)
  const links=[]
  if(pair)links.push([pair.rule==='exact'?'同名样本':'近似名称',pair.other])
  if(related&&related[0]!==pair?.other[0])links.push(['同一食品编号',related])
  return identification+links.map(([label,[id,title,kcal]])=>{
    const state=ndb===numbers[id]?'两条记录共用食品编号 NDB '+ndb+'，FDC 编号不同。':'这条记录的食品编号是 NDB '+numbers[id]+'。'
    return `<aside class="sameLabel">
      <b>${label} · ${esc(usLabel(id))}</b>
      <p lang="en">${esc(title)}</p>
      <p>${state}该记录标为 ${esc(kcal ?? '—')} kcal / 100 g。</p>
      ${open(id, '查这份样本')}</aside>`
  }).join('')
}
export function auditExample(index) {
  const [rule,left,right] = cases[index]||cases[0]
  const label = rule === 'exact' ? '英文原名相同' : rule === 'similar' ? '英文名称写法相近' : '名称不同'
  const title = label + (numbers[left[0]]===numbers[right[0]] ? ' · 共用 NDB '+numbers[left[0]] : ' · 食品编号不同')
  return `<span>${title}</span><div class="matchColumns">${[left,right].map(([id,name,kcal])=>`<div>
    <b lang="en">${esc(name)}</b>
    <span>${esc(kcal ?? '—')} kcal / 100 g</span>
    ${open(id,usLabel(id))}
  </div>`).join('')}</div>`
}
export function auditOverview() {
  const count = literal.filter(([,a,b])=>a[2]!==b[2]).length
  const first = namesakes.findIndex(([rule,a,b])=>rule==='exact'&&a[1]==='Radicchio, raw'&&a[2]!==b[2])
  const options = ['exact','similar','ndb'].map(rule => {
    const items = cases.map(([tag,a],i)=>tag===rule ? `<option value="${i}"${i===first?' selected':''}>${esc(a[1])} · NDB ${numbers[a[0]]}</option>` : '').join('')
    return `<optgroup label="${rule==='exact'?'原名完全相同':rule==='similar'?'大小写、标点或间距有别':'名称不同、食品编号相同'}">${items}</optgroup>`
  }).join('')
  return `<details class="usCases"><summary>美国成分表中，同名的 ${literal.length} 对样本有何不同？</summary>
    <div><p>按英文原名逐字核对，${literal.length} 对同名，其中 ${count} 对标出的能量有差异。另有 ${namesakes.length-literal.length} 对只在大小写、标点或空格上有差别。</p>
    <p>再按食品编号比对，历史库与基础库有 ${shared.length} 对共用一个 NDB 编号。其中 ${cases.length-namesakes.length} 对连名称写法也有变化。每份记录保留各自的 FDC 编号和数值。${link('https://fdc.nal.usda.gov/help/','USDA · 如何区分两种编号')}</p>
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
  const all = usable.filter(i=>i!==first)
  const sameBasis = all.filter(i=>sampleBasis(rows[i][1])===sampleBasis(left[1]))
  const right = sameBasis.length ? sameBasis : all
  const sameNumber = i=>isUS(left)&&isUS(rows[i])&&crosswalk.get(left[1])?.[0]===rows[i][1]
  const second = right.find(i=>current!=null && sameNumber(i)) ??
    right.find(i=>current!=null && equalName(left,rows[i])) ??
    right.find(i=>area(left)==='local' ? isUS(rows[i]) : area(rows[i])==='local') ??
    right.find(sameNumber) ?? right.find(i=>equalName(left,rows[i])) ??
    right.find(i=>area(rows[i])!==area(left)) ?? right[0]
  return [first,second]
}

export function compareMeasurements(key, samples, tab, id) {
  const pair = startingPair(samples, tab, id)
  if (!pair) return ''
  return `<details class="samplePair" data-measure-pair="${key}" data-start="${pair.join(',')}">
    <summary>并排看两份样本 · ${samples.some(([,id])=>isExtract(id))?'核对计量对象':'每 100 克'}</summary>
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
// Only compare measured numbers at the precision the source displayed.
// Traces, estimates in parentheses and missing fields stay visible.
const numeric = x => /^\d+(?:\.\d+)?$/.test(String(x).trim())
export function compareValues(a,b){
  return labels.map((_,i) => {
    if (!numeric(a[i]) || !numeric(b[i])) return 'unknown'
    return Number(a[i])===Number(b[i]) ? 'same' : 'different'
  })
}
function tally(rows){
  const same=rows.filter(r=>r==='same').length
  const diff=rows.filter(r=>r==='different').length
  const unknown=rows.length-same-diff
  const totals=[`${same} 项数值相同`,`${diff} 项不同`,unknown?`${unknown} 项未比较`:''].filter(Boolean)
  const toggle=same&&same<rows.length?'<label><input type="checkbox">隐藏相同项</label>':''
  return `<div class="comparisonSummary"><span>${totals.join(' · ')}</span>${toggle}</div>`
}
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
  const commonId = chosen.every(isUS) && crosswalk.get(chosen[0][1])?.[0]===chosen[1][1]
    ? '两条记录共用食品编号 NDB '+numbers[chosen[0][1]]+'。' : ''
  const methods = chosen.some(r=>area(r)==='local') ? '台湾地区原表列粗蛋白与粗脂肪。' : ''
  const notes = chosen.some(r=>area(r)==='jp') ? '括号为推定值，Tr 为微量。' : ''
  const basis = chosen.map(([,id])=>sampleBasis(id))
  const mixed = basis[0]!==basis[1]
  const comparison = mixed ? labels.map(()=>'unknown') : compareValues(...records)
  const head = side => '样本 '+(side?'B':'A')+(mixed?' · '+basis[side]:'')
  const hint = comparisonNote(...basis)
  const legend = mixed ? '缺项以 — 表示。' : '只比较两边都有明确数值的项目，缺项以 — 表示。数值相同也可能来自不同样本，请核对编号、部位与加工方式。'
  const body = labels.map((label, i) => {
    const split = label.lastIndexOf(' ')
    const name = label.slice(0, split), unit = label.slice(split+1)
    return `<tr data-comparison="${comparison[i]}"><th scope="row">${esc(name)} <small>${esc(unit)}</small></th>${records.map(r=>'<td>'+value(r[i])+'</td>').join('')}</tr>`
  }).join('')
  return `<div class="matchColumns">${names}</div>
    ${waterChart(chosen)}
    ${mixed?`<p>${hint}</p>`:tally(comparison)}
    <table aria-label="每 100 克${mixed?"（计量对象不同）":basis[0]}的样本数据">
     <thead><tr><th scope="col">每 100 g</th><th scope="col">${head(0)}</th><th scope="col">${head(1)}</th></tr></thead>
     <tbody>${body}</tbody>
    </table><p>${intro}${commonId}${methods}${notes}${legend}</p>`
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
