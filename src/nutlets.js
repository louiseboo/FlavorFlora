import plates from './folios/nutlets.json'
import measurements from './folios/measurements.json'
import { btn, esc, icon, link } from './ui'
import { silhouettes } from './nutlet-drawing'
import './nutlets.css'

// Short IDs = first page of a spread in NIBR's digital book.
// Five-digit IDs = individual RUG/DAI Digital Plant Atlas photographs.
// The two sources share only the first five fields, a key and two labels
// plus the length and width. Never interpret an accession as a sample mean.
const lots = {...plates, ...measurements}
const book = 'https://www.nibr.go.kr/aiibook/access/ecatalogt.jsp?Dir=993&start='
const photo = 'https://p-atlas.app.rug.nl/item/Photo/'
const menuGroups = new Map([['唇形科 · 显微图谱', ['92','106','94','16','50','84','104','110','108']],
  ['花与花萼',[]], ['果实和果序',[]], ['分果与小坚果',[]], ['果核',[]], ['种子',[]]])
const first = new Map()
const local = new Map()
for (const [code,row] of Object.entries(measurements)) {
  const title = {Seed:'种子', Fruitlet:'分果与小坚果', 'Fruit (endocarp)':'果核',
    Bud:'花与花萼', Calyx:'花与花萼', Floret:'花与花萼'}[row[5]] || '果实和果序'
  menuGroups.get(title).push(code)
  if(!first.has(row[0])) first.set(row[0],code)
}
for(const [key,code] of Object.entries({
  M82:'92',M68:'106',M50:'94',M86:'16',T129:'50',B475:'84',C202:'104',C95:'110',T122:'106',
  C52:'81405',C34:'79606',C79:'82215',C209:'83418',C64:'84157',C237:'79058',C221:'79319',
  G141:'81766',G167:'82685',M7:'79807',M44:'81402',M53:'79949',M52:'79949',M58:'82326',
  T135:'80577',T141:'80577',M72:'81891',M73:'81891',M79:'80510',M62:'81879',C87:'80149',
  S165:'81388',T148:'82986',C139:'79943',C227:'78071',C199:'81049',C204:'79927',
})) first.set(key,code)
const byName=new Intl.Collator('zh-Hans-CN-u-co-pinyin')
for (const group of [...menuGroups.values()].slice(1)){
  group.sort((a,b)=>byName.compare(lots[a][1],lots[b][1]))
}
for(const code of [...menuGroups.values()].flat()){
  const key=lots[code][0]
  if(!local.has(key))local.set(key,[])
  local.get(key).push(code)
}
const peer = code=>measurements[code]?.[9]||({106:'92',94:'50',50:'94',104:'92'}[code]||'106')
const matches = (a,b)=>a!==b && Object.hasOwn(lots,a) && Object.hasOwn(lots,b)
const valid = spec => {
  const [a,b,view,...rest]=String(spec||'').split('~')
  if (!matches(a,b) || rest.length || (view!==undefined && view!=='detail')) return null
  return {pair:[a,b], close:view==='detail'}
}
const related = code=> {
  const key=lots[code][0]
  const group = ['M68','C95'].includes(key) ? ['106','110','108'] : local.get(key)
  return [...new Set([...group,peer(code)])]
}
function menu(code,i,near) {
  const group=(label,ids)=>ids.length?`<optgroup label="${label}">${ids.map(k=>
    `<option value="${k}"${k===code?' selected':''}>${esc(lots[k][1])}</option>`
  ).join('')}</optgroup>`:''
  return `<label><span>${i?'乙':'甲'} · 选择标本</span>
    <select data-nut-choice="${i}">
    ${group('这组标本',near)}
    ${[...menuGroups].map(([label,ids])=>group(label,ids.filter(k=>!near.includes(k)))).join('')}
    </select></label>`
}
function description(code,here) {
  const [key,name,sci,,,,,note]=lots[code]
  const src=measurements[code]
  return `<div class="nutSpec">
    <strong>${esc(name)}</strong>
    <i lang="la">${esc(sci)}</i>
    <p>${esc(note)}</p>
    ${src?link(photo+code,'看馆藏原图'):link(book+code,'原图 · '+code+'–'+(Number(code)+1)+' 页')}
    <span>${src?esc(src[6])+' · '+esc(src[5]):'图中标注 '+plates[code][10].split(' / ').map(v=>v+'×').join('、')}</span>
    ${key===here?'':btn('folio:'+key,'读'+esc(key==='C95'?'紫苏':name.split('·')[0].trim())+'详卡'+icon('ArrowRight',14),'paperJump')}
  </div>`
}
function provenance(pair) {
  const a=pair.filter(id=>plates[id]), b=pair.filter(id=>measurements[id])
  return `<details class="nutFoot"><summary>尺寸和学名是怎么记的？</summary>
    ${a.length?`<p>韩国国立生物资源馆《本土植物种子Ⅰ· 唇形科》（2019）。${link(book+12,'读图说明')}中的长和宽有固定顺序，宽可能大于长。原表单位是毫米。</p>
      ${a.map(id=>{const r=lots[id];return `<p><b>${esc(r[1])}</b>　长 ${r[3].toFixed(2)} ± ${r[5]}，宽 ${r[4].toFixed(2)} ± ${r[6]}。</p>`}).join('')}`:''}
    ${a.includes('92')?`<p>图册里的薄荷用旧名 <i lang="la">Mentha arvensis var. piperascens</i>，${link('https://powo.science.kew.org/taxon/77283045-1','邱园植物名录')}把它归入 <i lang="la">Mentha canadensis</i>。</p>`:''}
    ${b.length?`<p>${link('https://p-atlas.app.rug.nl/','Digital Plant Atlas')} 由格罗宁根大学和德国考古研究院合作编制。按每件标本的编号查 Length 和 Width，沿用原记录的部位与方向。斜线只是标记长宽的辅助线，不能用来认表面纹理。</p>`:''}
    <p>按长宽绘出的简图只表示大小和比例。照片、标尺和放大倍数请联网看原图。即使是同一种植物，照片也可能来自不同批次，尺寸不能代表整个物种。</p>
  </details>`
}
const size = code=>{
  const number=v=>measurements[code]?String(v):v.toFixed(2)
  return `<div><span>长 ${number(lots[code][3])} mm</span><span>宽 ${number(lots[code][4])} mm</span></div>`
}
const sameBook = ids=>ids.every(id=>plates[id])
function finding(a,b,close,both) {
  const lead = close?(both?'两粒已分别放大，此时只看表面。':'两份已分别放大，此时只看形状比例。'):'按同一毫米尺读图。'
  const [x,y]=a[3]>=b[3]?[a,b]:[b,a]
  const diff=x[3]-y[3]
  const delta=both?diff.toFixed(2):Number(diff.toFixed(2))
  const ratio=Number((x[3]/y[3]).toFixed(2))
  if(!diff) return lead+`这两份的记录长度相同，都是 <b>${x[3]} mm</b>。${x[4]===y[4]?'连宽度也一样，单靠长宽无法区分。':'再比较一下宽度。'}`
  return lead+`${esc(x[1])}比${esc(y[1])}长 <b>${delta} mm</b>，两者的长度比约为 <b>${ratio} ∶ 1</b>。`
}
function scene(scope,here,pair,close) {
  const [a,b]=pair.map(id=>lots[id])
  const both=sameBook(pair)
  return `<div class="nutPrint" data-mode="${close?'detail':'scale'}">
    <span>${close?('各自放大 · '+(both?'纹理示意':'比例示意')):'同一比例 · 轮廓示意'}</span>
    ${silhouettes(scope,pair,[a,b],close)}
    <div class="nutNumbers">${pair.map(size).join('')}</div>
  </div>
  <p class="nutFinding" role="status">${finding(a,b,close,both)}</p>
  <div class="nutNotes">${pair.map(id=>description(id,here)).join('')}</div>
  ${provenance(pair)}`
}
const detailText = ids=>sameBook(ids)?'放大看纹理':'分别放大'
const presets = ['81405','92','81891','82215','79949','78723','84157','80510','83024','84294','81398','79058','79606','106']
const intro = pair=>sameBook(pair)?'薄荷和紫苏是近亲。花谢后，子房可分成四枚小坚果，每枚通常包着一粒种子。挑两枚放在一把尺上，看看哪枚还不到一毫米。':
  '挑两件标本，让它们站在同一条刻度线上。斜线标出长宽，原物的颜色和细节可以到馆藏照片里看。'
function mount(code,key='') {
  const pair=[code,peer(code)], scope=key?'folioNut':'catalogNut'
  const near=related(code)
  return `<div class="nutBench" data-nut-scope="${scope}" data-nut-key="${key}" data-start="${code}">
    <div class="nutLayout">
      <p class="nutIntro">${intro(pair)}</p>
      <div class="nutControls">${pair.map((id,i)=>menu(id,i,near)).join('')}</div>
      <div class="nutSwitch" role="group" aria-label="标本观察方式">
        <button type="button" data-act="nutMode:scale" aria-pressed="true">同尺比大小</button>
        <button type="button" data-act="nutMode:detail" aria-pressed="false">${detailText(pair)}</button>
      </div>
      <div class="nutStage">${scene(scope,key,pair,false)}</div>
    </div>
    <div class="nutBar">
      ${btn('nutMode:another','换一组'+icon('ArrowRight',15),'paperJump')}
      <button type="button" data-act="nutMode:start" class="paperJump nutReset" disabled>回到本组</button>
      ${key?btn('shareNuts:'+key,icon('Link2',16)+'复制对照','paperJump nutShare'):''}
    </div>
  </div>`
}
export const nutletJump = key => first.has(key)?btn('jump:nutletSection','同尺比较'+icon('ArrowRight',14),'paperJump'):''
export const nutletEntry = key => first.has(key)?`<section id="nutletSection" class="nutChapter" tabindex="-1">
  <h3>标本毫米尺</h3>${mount(first.get(key),key)}
</section>`:''
export function nutletCatalog(rows) {
  const row=rows.find(p=>p.key==='M82')||rows.find(p=>first.has(p.key))
  if(!row)return ''
  return `<details class="nutCatalog"><summary>标本毫米尺 <span>同尺比较 · ${Object.keys(lots).length} 份记录</span></summary>${mount(first.get(row.key))}</details>`
}
const choices = box => [...box.querySelectorAll('select[data-nut-choice]')]
function update(box,pair,close) {
  const panel=box.querySelector('.nutStage')
  const expanded=panel.querySelector('.nutFoot').open
  choices(box).forEach((el,i)=>el.value=pair[i])
  for(const button of box.querySelectorAll('.nutSwitch button')){
    button.setAttribute('aria-pressed',String(button.dataset.act===(close?'nutMode:detail':'nutMode:scale')))
    if(button.dataset.act==='nutMode:detail') button.textContent=detailText(pair)
  }
  box.querySelector('.nutIntro').textContent=intro(pair)
  panel.innerHTML=scene(box.dataset.nutScope,box.dataset.nutKey,pair,close)
  panel.querySelector('.nutFoot').open=expanded
  box.querySelector('.nutReset').disabled=pair[0]===box.dataset.start && pair[1]===peer(pair[0]) && !close
}
export function changeNutlet(control,mode) {
  const box=control.closest('.nutBench')
  if(!box)return
  const pair=choices(box).map(el=>el.value)
  if(mode==='start'||mode==='another'){
    const id=mode==='start'?box.dataset.start:presets[(presets.indexOf(pair[0])+1)%presets.length]
    return update(box,[id,peer(id)],false)
  }
  const i=Number(control.dataset.nutChoice)
  if(pair[0]===pair[1]&&(i===0||i===1)){
    pair[1-i]=box.querySelectorAll('[data-print]')[i].dataset.print
  }
  const close=(mode||box.querySelector('.nutPrint').dataset.mode)==='detail'
  if(matches(...pair)) update(box,pair,close)
}
export function currentNutlets(root) {
  const box=root.querySelector('#nutletSection .nutBench')
  if(!box)return ''
  return choices(box).map(el=>el.value).join('~')+(box.querySelector('[data-mode="detail"]')?'~detail':'')
}
export function restoreNutlets(root,spec,reveal) {
  const choice=valid(spec)
  const section=root.querySelector('#nutletSection')
  if(!choice||!section)return
  update(section.querySelector('.nutBench'),choice.pair,choice.close)
  if(reveal){
    section.focus({preventScroll:true})
    section.scrollIntoView({block:'start',behavior:'instant'})
  }
}
