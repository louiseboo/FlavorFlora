import {btn, esc, icon, link} from './ui'
import chapters from './folios/sections.json'

// Each volume has its own observations and source record. Never infer a tissue
// type from the displayed greyscale or apply a measurement to a different lot.
const entries = {
  ...chapters,
  K233: {
    name: '番茄籽',
    title: '番茄籽里藏着哪一圈？',
    note: '正中有个卷起来的胚。先看这圈浅色的线，再换到垂直切面，留意它如何藏在扁薄的种皮里。滑到边缘时，画面里还会出现种子外的支撑物。',
    context: '剖开番茄，籽外包着一层胶状物。这里放大的是种子本身。种皮之内，弯曲的胚被胚乳包围，种皮外还有细短的毛。',
    paper: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC3115364/','Plant Signaling & Behavior · 番茄种子的剖面'],
    detail: '取自一粒番茄籽的 999 层重建影像。按扫描文件记录的像素间距等距重排，标尺为估算值。'
  },
  M11: {
    name: '火麻仁',
    title: '火麻籽里，种仁怎么折叠？',
    note: '看正中的切面。沿着亮边往里找，种仁弯成一道弧。挪到两头，同一团组织的轮廓会变小，有时还会分成几块。换个方向看，就能把它们连起来。',
    context: '大麻的果实内包着一粒种子。显微研究可以分辨内外两片子叶和胚根。这里的灰度反映 X 射线衰减差异，不用亮暗判定营养成分。',
    paper: ['https://academic.oup.com/aobpla/article/15/6/plad082/7441378','AoB PLANTS · 种子结构'],
    detail: '取自一粒带壳样本的 568 层连续影像。'
  },
}
const states = new WeakMap()
const names = ['原始断层', '垂直切面 A', '垂直切面 B']
const planes = [[2,1],[2,0],[1,0]] // [across, down] in array order Z,Y,X
const middle = n => Math.floor((n - 1) / 2)
const centers = doc => doc.axes.map(axis => middle(axis.positions.length))
const picture = (doc, which) => {
  const [u,v] = planes[which]
  return `<span class="sliceImage" style="aspect-ratio:${doc.shape[u]}/${doc.shape[v]}">
    <img alt="" width="${doc.shape[u]}" height="${doc.shape[v]}" draggable="false">
    <span class="sliceV" aria-hidden="true"></span><span class="sliceH" aria-hidden="true"></span>
  </span>`
}
export function sectionButton(key) {
  return entries[key] ? btn('showScan',(chapters[key]?'看 CT 断层':'显微 CT')+icon('ArrowRight',14),'paperJump') : ''
}
export function sectionTeaser(ps) {
  const links = ps.filter(p => Object.hasOwn(entries,p.key) && !chapters[p.key]).map(p =>
    btn('readScan:'+p.key,`<span>${esc(entries[p.key].title)}</span><small>${esc(entries[p.key].name)} · 看种子内部${icon('ArrowRight',15)}</small>`,'sliceTeaser')
  ).join('')
  return links ? `<div class="sliceTeasers">${links}</div>` : ''
}
export function sectionChapter(key) {
  if (!entries[key]) return ''
  const {title} = entries[key]
  const series = chapters[key]
  return `<details class="scan" data-scan="${key}">
    <summary>${esc(title)}<span>${series?`X 射线 CT · ${series.frames} 层选图`:"显微 CT · 三向断层"}</span></summary>
    <div class="scanMount"><p role="status">正在载入切片…</p></div></details>`
}
// Selected Y slices retain the original file numbers. They can be unevenly
// spaced, so the range is a frame index. Do not invent a depth or scale bar.
function seriesLayout(doc, item) {
  return `<p>${esc(item.note)}</p>
    <div class="seriesFigure">
      <img width="${doc.shape[2]}" height="${doc.shape[1]}" alt="">
      <span class="seriesNumber"></span>
    </div>
    <label class="sliceMove"><span>沿切面翻看</span><b></b><input type="range" data-slice step="1" min="0"></label>
    <div class="sliceControls">
      ${btn('scanStep:-1',icon('ArrowLeft',15)+' 上一层')}
      ${btn('scanStep:1','下一层 '+icon('ArrowRight',15))}
      ${btn('scanCenter','回到起点')}
      ${btn('shareScan',icon('Link2',14)+' 复制切面链接')}
    </div>
    <p>${esc(item.context)} ${link(...item.paper)}</p>
    <div class="sliceSource">
      <strong>${esc(doc.id)} · ${item.frames} 幅选图</strong>
      层号来自原图文件名。选图间距可能不等，不按屏幕尺寸比较实物大小。<br>
      ${link('https://doi.org/'+doc.doi,doc.title)} · ${esc(doc.credit)}<br>
      调整灰阶、缩放及压缩 · ${link('https://creativecommons.org/licenses/by/4.0/',doc.license)}
    </div>`
}
function paintSeries(panel, state) {
  const {doc,index} = state
  const frame = index[0]
  const {images,positions} = doc.axes[0]
  const n = positions[frame]
  const image = panel.querySelector('.seriesFigure img')
  const range = panel.querySelector('[data-slice]')
  const title = entries[panel.dataset.scan].name+'，CT 第 '+n+' 层'
  image.src = 'data:image/webp;base64,'+images[frame]
  image.alt = title
  range.max = positions.length-1
  range.value = frame
  range.setAttribute('aria-label','沿切面翻看'+entries[panel.dataset.scan].name)
  range.setAttribute('aria-valuetext',title+'，选图 '+(frame+1)+' / '+positions.length)
  panel.querySelector('.sliceMove b').textContent = (frame+1)+' / '+positions.length
  panel.querySelector('.seriesNumber').textContent = 'Y · '+String(n).padStart(4,'0')
  panel.querySelector('[data-act="scanStep:-1"]').setAttribute('aria-disabled',String(frame===0))
  panel.querySelector('[data-act="scanStep:1"]').setAttribute('aria-disabled',String(frame===positions.length-1))
}
function layout(doc, item) {
  const {axes, stepMicrons} = doc
  const count = axes.reduce((n,a) => n + a.positions.length,0)
  const stride = (axes[0].positions[1] - axes[0].positions[0]) * stepMicrons
  const licenseURL = doc.license === 'CC BY-SA 4.0'
    ? 'https://creativecommons.org/licenses/by-sa/4.0/'
    : 'https://creativecommons.org/licenses/by/4.0/'
  return `<p>${esc(item.note)}</p>
    <div class="sliceStage">
      <div class="sliceLarge">
        ${names.map((_,i)=>picture(doc,i)).join('')}
        <div class="sliceScale"><span></span>1 mm</div>
      </div>
      <div class="sliceChoices" role="group" aria-label="观察方向">
        ${names.map((text,i)=>`<button data-act="scanAxis:${i}" type="button" aria-pressed="false">${picture(doc,i)}<span>${text}</span></button>`).join('')}
      </div>
    </div>
    <label class="sliceMove"><span></span><b></b><input type="range" data-slice step="1" min="0"></label>
    <div class="sliceControls">
      ${btn('scanLine','定位线')}
      ${btn('scanCenter','回到中心')}
      ${btn('shareScan',icon('Link2',14)+' 复制切面链接')}
    </div>
    <p>移动滑块切换层面，也可以点大图，让另外两个切面移到最近的位置。定位线标出三个切面的交点。</p>
    <p>${esc(item.context)} ${link(...item.paper)}</p>
    <div class="sliceSource">
      <strong>样本 ${esc(doc.id)} · ${Number(stepMicrons.toFixed(3))} μm / 体素</strong>
      ${esc(item.detail)}三个方向共选取 ${count} 幅，每步 ${Number(stride.toFixed(1))} μm。标尺仅对应上方大图。<br>
      ${link('https://doi.org/'+doc.doi,doc.title)} · ${esc(doc.credit)}<br>
      重排切面、调整灰阶及压缩 · ${link(licenseURL,doc.license)}
    </div>`
}
const position = (state, i) => state.doc.axes[i].positions[state.index[i]]
function paint(panel) {
  const state = states.get(panel)
  if (state.doc.axes.length===1) return paintSeries(panel,state)
  const {doc,index,which,line} = state
  const {shape,stepMicrons,axes} = doc
  panel.classList.toggle('lineOff', !line)
  panel.querySelector('[data-act="scanLine"]').setAttribute('aria-pressed',String(line))
  const large = panel.querySelector('.sliceLarge')
  const buttons = panel.querySelectorAll('.sliceChoices button')
  const small = panel.querySelectorAll('.sliceChoices .sliceImage')
  const main = large.querySelectorAll('.sliceImage')
  for (let i=0;i<3;i++) {
    const [u,v] = planes[i]
    const current = i === which
    buttons[i].setAttribute('aria-pressed',String(current))
    main[i].hidden = !current
    for(const box of [small[i],main[i]]) {
      if(box.dataset.pos !== String(index[i])) {
        box.querySelector('img').src = 'data:image/webp;base64,'+axes[i].images[index[i]]
        box.dataset.pos = String(index[i])
      }
      box.style.setProperty('--cross-x', ((position(state,u)+.5)/shape[u]*100)+'%')
      box.style.setProperty('--cross-y', ((position(state,v)+.5)/shape[v]*100)+'%')
    }
  }
  const w = shape[planes[which][0]]
  large.querySelector('.sliceScale span').style.width = (100000 / (w * stepMicrons))+'%'
  const slider = panel.querySelector('[data-slice]')
  const max = axes[which].positions.length
  const current = index[which] + 1
  const label = '第 '+current+' 幅，共 '+max+' 幅'
  slider.max = max-1
  slider.value = index[which]
  slider.setAttribute('aria-label',names[which]+'位置')
  slider.setAttribute('aria-valuetext',label)
  panel.querySelector('.sliceMove span').textContent = names[which]
  panel.querySelector('.sliceMove b').textContent = current+' / '+max
  main[which].querySelector('img').alt = entries[panel.dataset.scan].name+'，'+names[which]+'，'+label
}
function goTo(panel) {
  const head = panel.querySelector('summary')
  head.focus({preventScroll:true})
  head.scrollIntoView({block:'start',behavior:'instant'})
}
export function showScan(dialog, value='1') {
  const panel = dialog.querySelector('[data-scan]')
  if (!panel) return
  if (!panel.open) {
    panel.dataset.initial = value
    panel.open = true
  }
  goTo(panel)
}
export async function loadScan(panel, data) {
  if (states.has(panel) || panel.hasAttribute('aria-busy')) return
  panel.setAttribute('aria-busy','true')
  const key = panel.dataset.scan
  const mount = panel.querySelector('.scanMount')
  try {
    const doc = await data('scan-'+key)
    if (!panel.isConnected) return
    const series = doc.axes.length === 1
    const start = series ? [doc.focus] : centers(doc)
    const state = {doc,index:[...start],start,which:0,line:true}
    const parsed = (series ? /^(0)-(\d{1,4})$/ : /^([0-2])-(\d{1,4})-(\d{1,4})-(\d{1,4})$/).exec(panel.dataset.initial)
    if (parsed) {
      const [which,...index] = parsed.slice(1).map(Number)
      if (index.every((n,i)=>n<doc.axes[i].positions.length)) Object.assign(state,{which,index})
    }
    states.set(panel,state)
    mount.innerHTML = (series ? seriesLayout : layout)(doc, entries[key])
    paint(panel)
  } catch {
    states.delete(panel)
    mount.innerHTML = `<p role="status">未能载入切片，请检查网络或离线文件。${btn('retryScan','重新载入','textbutton')}</p>`
  } finally {
    panel.removeAttribute('aria-busy')
  }
}
export function moveSlice(control, command, arg) {
  const panel = control.closest('[data-scan]')
  const state = states.get(panel)
  if (!state) return
  if (command==='scanAxis') state.which = Number(arg)
  if (command==='scanLine') state.line = !state.line
  if (command==='scanCenter') state.index = [...state.start]
  if (command==='scanStep') {
    const next = state.index[0]+Number(arg)
    if (next<0 || next>=state.doc.axes[0].positions.length) return
    state.index[0] = next
  }
  if (command==='step') state.index[state.which] = control.valueAsNumber
  paint(panel)
}
export function pickSlice(event) {
  const area = event.target.closest?.('.sliceLarge .sliceImage')
  if (!area || !event.detail) return
  const panel = area.closest('[data-scan]')
  const state = states.get(panel)
  if (!state) return
  const rect = area.getBoundingClientRect()
  const fractions = [(event.clientX-rect.left)/rect.width, (event.clientY-rect.top)/rect.height]
  planes[state.which].forEach((axis,i)=>{
    const aim = fractions[i]*state.doc.shape[axis]-.5
    const rows = state.doc.axes[axis].positions
    state.index[axis] = rows.reduce((best,p,n)=>Math.abs(p-aim)<Math.abs(rows[best]-aim)?n:best,0)
  })
  state.line = true
  paint(panel)
}
export function scanPath(el) {
  const panel = el.closest('[data-scan]')
  const state = states.get(panel)
  return '?scan='+[state.which,...state.index].join('-')
}
