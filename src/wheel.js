import { plates } from './data'
import { btn, icon, portrait, rnd, esc } from './ui'
import {dial, isCompact, wheelButtons, installDial} from './wheel-dial'
import {observations, references} from './wheel-guide'

// A discovery aid for qualitative words in the profiles, not a measured sensory scale.
export const families=[
 ['青绿',25,['#305935', '#91bd74', '#a3c993', '#aad178', '#cfce7c'],['青草','草本','清新','干草'],'揉开一片叶子','刚割过的草、撕开的青叶和晒干的草垛，闻起来有哪里不同？'],
 ['花果',38,['#923955', '#e5a4bb', '#ec9383', '#f4b26e'],['花香','果香','柑橘'],'花瓣还是果皮？','想到香菜时，可以先想它的叶子，再想压碎的熟果。两者的香味并不一样。'],
 ['甜酸',74,['#88550f', '#e9bb54', '#f3d87d', '#f9bf6a', '#f7a658'],['甘甜','清甜','酸甜','酸味'],'闻起来甜，吃起来呢？','肉桂的气味让人联想到甜点。舌头感到的甜味和鼻子闻到的甜香，可以分开描述。'],
 ['辛麻',2,['#a33a24', '#ec8763', '#ef946a', '#e6a57b', '#e9af92'],['辛辣','麻感','辛香','硫香'],'辣、麻和冲鼻','辣椒给人灼热感，花椒让嘴唇像有细小气泡。它们都能调味，触感却很不一样。'],
 ['木质',11,['#62412c', '#cfa37b', '#b7b282', '#dbaf85', '#bca188'],['木香','松木','温暖','泥土'],'树皮和松林','一片干桂皮和一枝迷迭香来自不同的植物部位，也能让人想到木头和枝叶。'],
 ['焙香',40,['#834719', '#dfae71', '#edc087', '#d3a475', '#cb9773'],['坚果','谷香','豆香','烘烤'],'烤箱门打开的一刻','从生豆到烘焙豆，从麦粒到面包，想想加热前后多了哪些气味。'],
 ['鲜醇',45,['#235766', '#91bebb', '#7fbdbf', '#98c3d5', '#99b0c9'],['鲜味','海洋','发酵','鱼腥'],'鲜味从哪里来？','蘑菇、番茄和海带长得完全不同，却都能为一锅汤贡献鲜味。'],
 ['苦涩',26,['#534969', '#b2accd', '#c49ec3'],['微苦','微涩'],'细细分辨回味','苦是舌头尝到的味道，涩是口腔收紧的感觉。一杯浓茶里，两者可能同时出现。'],
 ['清爽',4,['#146056', '#80c7b4', '#a6cfbc'],['清凉','清淡'],'清凉还是清淡？','薄荷让人感到凉，黄瓜则清淡多汁。清爽的感觉可以有好几种来源。']
]
const modes = [['lab','食材对比'],['wheel','风味轮'],['molecules','风味分子']]
export function labNav(current) {
  return '<div class="labNav tabs" role="group" aria-label="风味实验室">' +
    modes.map(([id, label]) => `<button type="button" data-act="go:${id}" class="${current===id?'on':''}" aria-pressed="${current===id}">${label}</button>`).join('') +
    '</div>'
}
const terms = families.flatMap(group => group[3])
const pageSize = 6
export const wheel = { family: 1, tag: '柑橘', page: 0, detail: false }

export function setTaste(tag) {
  const family = families.findIndex(group => group[3].includes(tag))
  if (family !== -1) Object.assign(wheel, { family, tag, page: 0 })
}

export function spin() {
  wheel.family = rnd(families.map((_, i) => i).filter(i => i !== wheel.family))
  wheel.tag = ''
  wheel.page = 0
}

export function wheelMatches() {
  const targets = wheel.tag ? [wheel.tag] : families[wheel.family][3]
  const samples = targets.flatMap(t => references[t])
  if (!wheel.tag) {
    const lead = families[wheel.family][1]
    samples.sort((a, b) => Number(b === lead) - Number(a === lead))
  }
  // Lead with the specimens printed on this branch, then show other matches.
  const order = new Map(samples.map((id, i) => [id, i]))
  const rank = p => order.get(p.id) ?? (samples.length + targets.length - p.notes.filter(t => targets.includes(t)).length)
  return plates.filter(p => p.notes.some(x => targets.includes(x))).sort((a,b) => rank(a) - rank(b))
}

function gallery() {
  const matches = wheelMatches(), pages = Math.ceil(matches.length / pageSize)
  const compare = matches.length < 2 ? '' : btn('wheelPair', '挑两种对比' + icon('MoveRight', 19), 'matchPair')
  const arrows = pages <= 1 ? '' : `<div class="wheelPager">
    ${btn('wheelPage:-1',icon('ChevronLeft',17),'','上一页')}
    <span aria-live="polite">${wheel.page+1} / ${pages}</span>
    ${btn('wheelPage:1',icon('ChevronRight',17),'','下一页')}
  </div>`
  const items = matches.slice(wheel.page * pageSize, (wheel.page + 1) * pageSize)
  const cards = items.map(p => btn('item:' + p.id, `<span class="wPhoto">${portrait(p)}</span>
    <strong>${esc(p.name)}</strong><small>${p.notes.map(n=>`<span>${n}</span>`).join(' · ')}</small>`, 'wItem')).join('')
  return `<div class="wheelResults"><h3>相关食材</h3>${compare}${arrows}</div>
    <div class="miniGrid" data-count="${items.length}">${cards}</div>`
}

function reading() {
  const [name, , colors, options, title, text] = families[wheel.family]
  const choices = ['', ...options].map(tag => `<button type="button" data-act="hint:${tag}"
    aria-pressed="${tag === wheel.tag}" class="${tag === wheel.tag ? 'on' : ''}">${tag || '这一组'}</button>`).join('')
  const heading = wheel.tag ? `<span>${name}</span>${icon('MoveRight', 24)}<b>${wheel.tag}</b>` : `<b>${name}</b>`
  return `<div class="wheelInfo" role="group" aria-label="${wheel.tag || title}" style="--pigment:${colors[0]}">
    <div class="wheelPath">
      <h2 aria-live="polite" aria-atomic="true">${heading}</h2>
      <div class="noteSteps">
        ${btn('nextNote:-1',icon('ArrowLeft',18),'','上一个风味词')}
        ${btn('nextNote:1',icon('ArrowRight',18),'','下一个风味词')}
      </div>
    </div>
    <p>${wheel.tag ? observations[wheel.tag] : text}</p>
    <div class="wheelTags" role="group" aria-label="风味词">${choices}</div>
  </div><div class="wheelGallery">${gallery()}</div>`
}

function legend() {
  const [name,,,tags] = families[wheel.family]
  const first = wheel.detail ? `<span>${name}</span>` : `<b>${families.length}</b> <span>风味大类</span>`
  const words = wheel.detail ? tags.length : terms.length
  const samples = wheel.detail ? tags.flatMap(tag => references[tag]).length : plates.length
  return `<span>${first}</span>${icon('MoveRight', 19)}
    <span><b>${words}</b> <span>风味词</span></span>${icon('MoveRight', 19)}
    <span><b>${samples}</b> <span>参照食材</span></span>`
}

function zoomLabel() {
  return wheel.detail ? icon('ArrowLeft', 16) + '返回全轮' : icon('ZoomIn', 16) + '放大本组'
}

export function tasteWheel() {
  return `<div class="wrap inner wheelPage">${labNav('wheel')}
    <div class="palette">
      <div class="wheelHead">
        <h1>风味轮</h1><i lang="en" aria-hidden="true">Flavor Wheel</i>
        ${btn('wheelZoom', zoomLabel(), 'wheelZoom')}
        <p>从内圈往外读，选一种风味，再点食材看详卡。</p>
      </div>
      <figure class="wheelFigure">
        ${wheelButtons(families, wheel)}
        <figcaption>${legend()}</figcaption>
      </figure>
      <section class="wheelList">${reading()}</section>
    </div>
    <p class="wheelColophon"><span>每种食材在轮上只标一次，点选风味词可查到其他同味食材。色块大小不代表风味强度。</span><span>小屏全轮每个风味词选一例，放大后可看这一组的全部参照。色块大小不代表风味强度。</span></p>
  </div>`
}

export function installWheel(root) {
  installDial(root, families, wheel)
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && wheel.detail && event.target.closest('.wheelPage')) {
      root.querySelector('.wheelZoom').click()
    }
  })
}

// Keep the shell and the spin button in place. Switching a page of photos
// should not remount the dial or jump back to the top of the document.
export function updateWheel(el) {
  const root = el.closest('.wheelPage')
  const [action, key] = el.dataset.act.split(':')
  const restoreFocus = () => {
    const control = root.querySelector(`[data-act="${el.dataset.act}"]`)
    control?.focus({ preventScroll: true })
  }
  if (action === 'wheelPage') {
    const pages = Math.ceil(wheelMatches().length / pageSize)
    wheel.page = (wheel.page + Number(key) + pages) % pages
    root.querySelector('.wheelGallery').innerHTML = gallery()
    restoreFocus()
    return
  }
  switch (action) {
    case 'wheelZoom': wheel.detail = !wheel.detail; break
    case 'spin': spin(); break
    case 'sector': Object.assign(wheel, { family: Number(key), tag: '', page: 0 }); break
    case 'hint':
    case 'note':
      if (key) setTaste(key)
      else Object.assign(wheel, { tag: '', page: 0 })
      break
    case 'wheelSample': setTaste(el.dataset.tag); break
    case 'nextNote': {
      const tags = families[wheel.family][3]
      const cycle = wheel.detail ? tags : terms
      const start = cycle.indexOf(wheel.tag || tags[0])
      const step = !wheel.tag && key === '1' ? 0 : Number(key)
      setTaste(cycle[(start + step + cycle.length) % cycle.length])
      break
    }
  }
  root.querySelector('.rotor').outerHTML = dial(families, wheel, isCompact())
  root.querySelector('.wheelFigure figcaption').innerHTML = legend()
  if (action === 'wheelZoom') {
    root.querySelector('.wheelZoom').innerHTML = zoomLabel()
  }
  else root.querySelector('.wheelList').innerHTML = reading()
  if (action === 'spin') root.querySelector('.rotor').classList.add('spinning')
  restoreFocus()
}
