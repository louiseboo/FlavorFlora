import { esc, btn, icon, link } from './ui'
import { volume, picture } from './folios'
import { drawStudy, illustrations, references } from './studies'

// Source photographs stay distinct from the atlas's own schematic drawings.
// Picking a different illustration never changes the active nutrient sample.
export function comparisonDeck(key, photos, labels, medium) {
  const p=volume.get(key)
  return [
    ...photos.map(([id,role,caption],i)=>({
      id, i, role, kind:medium(id,caption), name:labels[role]||'图版', caption, image:picture(id)
    })),
    ...illustrations(p).map(s=>({...s, sketch:true, kind:s.relative?'同属示意':'形态示意'}))
  ]
}
export function choosePair(deck,start) {
  if(deck.length<2||!deck[start])return
  const role=deck[start].role
  const priority=role==='干'?'鲜果粉籽叶花株源用':role==='粉'?'干籽鲜果源叶制株':role==='籽'?'株鲜干花果用叶粉':role==='鲜'?'干粉制籽果株花叶用':'鲜干籽制粉果花用叶株源'
  for(const key of priority) {
    if(key===role)continue
    const other=deck.findIndex(s=>s.role===key)
    if(other!==-1)return [start,other]
  }
  return [start,(start+1)%deck.length]
}
const heading=i=>i===0?'左图':'右图'
const number=i=>String(i+1).padStart(2,'0')
export function comparePage(state,source) {
  const {p,deck,selected,focus,solo,part}=state
  function renderSide(side) {
    const idx=selected[side]
    const item=deck[idx]
    const name=item.name
    const badge=item.kind+(solo===null?'':' · 返回双图')
    const options=deck.map((opt,i)=>`<option value="${i}"${idx===i?' selected':''}>${number(i)}　${esc(opt.name)} · ${opt.kind} · ${esc(opt.caption)}</option>`).join('')
    const figure=item.image?`<img src="${item.image}" alt="${esc(item.caption)}">`:drawStudy(item,'shape'+side)
    const from=item.sketch
      ?`<span class="proofLine">食趣园绘制 · 示意图不按比例，色彩仅供参考。请结合本条图版与文献阅读。仅供观察，不代表可食用范围。${references(p).map(([name,url])=>link(url,name)).join(' · ')}</span>`
      :source(item.id)
    return `<figure class="studySide" data-side="${side}" ${solo!==null&&solo!==side?'hidden':''}>
      <div class="studyChoice">
        ${btn('flipStudy:'+side+':-1',icon('ChevronLeft',16),'studyStep',heading(side)+'上一幅')}
        <label><select aria-label="${heading(side)}选择图版" data-study-selector="${side}">${options}</select>
          <span>${number(idx)}　${esc(name)}${icon('ChevronDown',14)}</span>
        </label>
        ${btn('flipStudy:'+side+':1',icon('ChevronRight',16),'studyStep',heading(side)+'下一幅')}
      </div>
      ${btn('studyFocus:'+side,figure+`<span class="studyBadge">${badge}${solo===null?' '+icon('ZoomIn',14):''}</span>`,'studyFrame',badge+(solo===null?' · 放大'+heading(side)+'查看':'对照')+' · '+item.caption)}
      <figcaption aria-live="polite"><span>${esc(item.caption)}</span>
        <details><summary>${item.sketch?'绘图说明':'来源与许可'}</summary>${from}</details>
      </figcaption>
    </figure>`
  }
  const grid = deck.map((e,i)=>{
    const pos=selected.indexOf(i)
    const visual=e.image?`<img alt="" src="${e.image}" loading="lazy">`:drawStudy(e,'tile'+i,true)
    return `<button type="button" data-act="studyPick:${i}" aria-pressed="${pos!==-1}" class="studyTile">
      ${visual}${e.sketch?'<i>绘</i>':''}<span>${esc(e.name)}</span>${pos===-1?'':`<b>${heading(pos)[0]}</b>`}<span class="studySpoken">${esc((pos===-1?'':'图')+' · '+number(i)+' '+e.kind+' '+e.caption)}</span>
    </button>`
  }).join('')
  return `<section class="studyRoom">
    <header><div><span class="studyEyebrow">形态对照　/　${deck.length} 幅</span>
    <h2 id="zoomTitle">${esc(p.name)}</h2></div><span class="studyPart">${esc(part)}</span></header>
    <div class="studyPair${solo!==null?' solo':''}">${renderSide(0)}${renderSide(1)}</div>
    <div class="studyCatalog">
      <div class="studyTools">${solo===null?`<span>选择要换的图</span>${[0,1].map(side=>`<button type="button" data-act="studySide:${side}" aria-pressed="${side===focus}">${heading(side)}</button>`).join('')}`:btn('studyFocus:'+solo,'返回双图','studyReturn')}<small>${esc(p.sci)}</small></div>
      <div class="studyTiles" role="group" aria-label="为${heading(focus)}选图">${grid}</div>
    </div>
  </section>`
}
export function selectInStudy(state,side,index) {
  const {deck,selected}=state
  if(!deck[index]||![0,1].includes(side))return
  if(index===selected[1-side])selected[1-side]=selected[side]
  selected[side]=index
  state.focus=side
}
export function nextInStudy(state,side,delta) {
  const {deck,selected}=state
  let index=(selected[side]+deck.length+delta)%deck.length
  if(index===selected[1-side]&&deck.length>2)index=(index+deck.length+delta)%deck.length
  selectInStudy(state,side,index)
}
