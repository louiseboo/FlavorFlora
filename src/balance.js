import { symbol, unit, pile } from './grains'
import { byId, plates, url, amount } from './data'
import { facts, fmt, sidUrl, sourceWeights } from './biology'
import { icon, btn, esc, rnd, link, select, $ } from './ui'
import { labNav } from './wheel'

const names = {
  43: '芝麻',
  15: '胡椒',
  48: '枸杞',
  26: '甘蓝',
  12: '白菜',
  39: '可可',
  41: '稻',
  53: '香荚兰',
  77: '枣',
  47: '莲',
  23: '月桂',
  64: '芹',
  61: '洋葱',
  52: '细香葱',
  60: '黑种草',
  78: '薯蓣',
  74: '葡萄',
}
const herbs = new Map(plates.map((p) => [p.sci, p]))
const choices = Object.entries(facts)
  .map(([sc, [uuid, storage, rows, common, key]]) => {
    const plate = herbs.get(sc),
      g = rows.find((a) => a[0] === 'Seed')
    if (!g) return null
    const label = names[plate?.id] || plate?.name || common || sc
    return {
      sc,
      uuid,
      plate,
      label,
      n: g[1],
      lo: g[2],
      hi: g[3],
      mass: g[4],
      image: plate?.image || (key ? 'botany/' + key + '.webp' : 'sprout.svg'),
    }
  })
  .filter(Boolean)
const ready = new Map(choices.map((entry) => [entry.sc, entry]))
const pantry = choices.filter((f) => f.plate).sort((a, b) => a.plate.id - b.plate.id)
const get = (id) => ready.get(byId(id)?.sci)
const combinations = [
  [43, 42],
  [33, 44],
  [7, 40],
  [15, 70],
  [9, 75],
  [2, 71],
].filter(([a, b]) => get(a) && get(b))
export const balance = { a: get(43), b: get(42), count: 20 }
export function setPair(a, b, count = 1) {
  if (!a || !b || a.sc === b.sc) return
  balance.a = a.mass <= b.mass ? a : b
  balance.b = a.mass <= b.mass ? b : a
  balance.count = count
}
export function weigh(sc) {
  const item = ready.get(sc)
  if (item) setPair(item, item.sc === get(42).sc ? get(43) : get(42))
}
export const preset = (i) => setPair(...combinations[i].map(get))
export function randomBalance() {
  const a = rnd(pantry)
  const other = pantry.filter((b) => {
    const ratio = Math.max(a.mass / b.mass, b.mass / a.mass)
    return ratio >= 2 && ratio < 550 && ![balance.a, balance.b].includes(b)
  })
  setPair(a, rnd(other))
}
export function chooseSample(id, sc) {
  const e = ready.get(sc),
    other = balance[id === 'sampleA' ? 'b' : 'a']
  setPair(e, other)
  return e === balance.a ? 'sampleA' : 'sampleB'
}
let pieces = []
const stand = () => {
  const { a, b } = balance
  pieces = pile(maxCount())
  // The two pans stay level. All moving parts share the original pivot and arm span.
  const side = (key, x) => `<g class="pan ${key}">
    <path d="M${x - 87} 183L${x} 55l87 128" fill="none" stroke="#27493a" stroke-width="1.7"/>
    <path d="M${x} 55v119" stroke="#746447" stroke-width="1"/>
    <circle cx="${x}" cy="55" r="7.5" fill="url(#brass)" stroke="#183829" stroke-width="1.8"/>
    <circle cx="${x}" cy="55" r="2.4" fill="#183829"/>
    <ellipse cx="${x}" cy="183" rx="92" ry="9" fill="#e5d8be" stroke="#715c36" stroke-width="1.4"/>
    ${key === 'panL' ? '<g class="grainPile"></g>' : unit('grainB', 640, 151, 35, 36)}
    <g transform="translate(${x} 0)" stroke="#6c542d">
      <path d="M-93 182q93 16 186 0q-15 43-93 43t-93-43Z" fill="url(#brass)" stroke-width="1.5"/>
      <path d="M-91 186q91 16 182 0m-178 6q87 14 174 0" fill="none" stroke-width="1.1"/>
      <path d="M-87 191q87 14 174 0" fill="none" stroke="#fffcde" stroke-width="1.8"/>
      <path d="M-79 201Q0 227 79 201Q55 226 0 225Q-57 226-79 201" fill="url(#etch)" stroke="none"/>
      <path d="M-19 224q19 5 38 0" fill="#8a7243" stroke-width="1.2"/>
    </g>
  </g>`
  const ticks = Array.from(
    { length: 25 },
    (_, i) =>
      `<path transform="rotate(${(i - 12) * 1.25} 380 55)" d="M380 199v-${i % 4 ? (i % 2 ? 5 : 8) : 15}" stroke-width="${i % 4 ? 1 : 1.8}"/>`,
  ).join('')
  return `<svg viewBox="0 0 760 310" class="scaleArt" aria-hidden="true">
    <defs>${symbol(a, 'grainA')}${symbol(b, 'grainB')}
      <linearGradient id="brass">
        <stop stop-color="#917242"/><stop offset=".14" stop-color="#cfaf70"/>
        <stop offset=".33" stop-color="#f5e9c6"/><stop offset=".63" stop-color="#ceb078"/>
        <stop offset=".91" stop-color="#a38549"/><stop offset="1" stop-color="#d8ba84"/>
      </linearGradient>
      <pattern id="etch" patternUnits="userSpaceOnUse" width="3.3" height="4">
        <path d="M1 0v4" stroke="#332919" stroke-width=".92" opacity=".57"/>
      </pattern>
    </defs>
    <ellipse cx="380" cy="284" rx="109" ry="4" fill="#16241C" opacity=".08"/>
    <g stroke="#214333" fill="#234934" stroke-width="1.6">
      <path d="M374 55h12l6 191h-24Z" fill="url(#brass)"/>
      <path d="M376 65l-3 173m11-173 3 173M380 65v173" fill="none" stroke="#6f5736" stroke-width="1"/>
      <rect x="366" y="225" width="28" height="4" rx="2" fill="url(#brass)"/>
      <path d="M367 230h26l3 17q3 10 21 11v5h-74v-5q18-1 21-11Z"/>
      <path d="M361 248h38m-47 10h56" stroke="#e8d496" stroke-width="1.35"/>
      <path d="M306 277Q309 265 344 263h72q35 2 38 14Z"/>
      <path d="M315 271q65-5 130 0" fill="none" stroke="#c7b97e" stroke-width="1.2"/>
      <rect x="298" y="276" width="164" height="7" rx="1.5"/>
      <path d="M302 279h156" stroke="#b79652" stroke-width="1.25"/>
      <path d="M346 164A114 114 0 0 0 414 164L426 197A150 150 0 0 1 334 197Z" fill="var(--paper)" stroke="#80643c"/>
      <path d="M343 195A148 148 0 0 0 417 195" fill="none" stroke-width="1"/>
      ${ticks}
    </g>
    <g class="beam">
      <path d="M120 52L380 45L640 52V58L380 65L120 58Z" fill="#204635" stroke="#143526" stroke-width="1.7"/>
      <path d="M120 55H640" stroke="#cbae77" stroke-width="1.8"/>
      <path d="M376 61H384L380 193Z" fill="#906735" stroke="#76572b" stroke-width="1"/>
    </g>
    ${side('panL', 120)}${side('panR', 640)}
    <g stroke="#173a2a">
      <circle cx="380" cy="55" r="18" fill="url(#brass)" stroke-width="2"/>
      <circle cx="380" cy="55" r="13" fill="none"/>
      <circle cx="380" cy="55" r="6" fill="#173a2a"/>
      <path d="M377 58l6-6" stroke="#e1ce9b" stroke-width="1.4"/>
    </g>
  </svg>`
}
const maxCount = () => Math.max(5, Math.ceil((1.65 * balance.b.mass) / balance.a.mass))
const ratio = () => balance.b.mass / balance.a.mass
const filled = () => Math.max(0, Math.min(100, ((balance.count - 1) * 100) / (maxCount() - 1))) + '%'
export function verdict() {
  const fraction = balance.count / ratio()
  return {
    angle: -10 * Math.tanh(Math.log(fraction)),
    done: balance.count === Math.round(ratio()),
    fraction,
  }
}
export function moveScale(n) {
  const { a, b } = balance
  balance.count = Math.max(1, Math.min(maxCount(), Math.round(n) || 1))
  const el = $('.balanceGame')
  if (!el) return
  const { angle, done, fraction } = verdict()
  const visible = Math.min(pieces.length, balance.count)
  const tokens = $('.grainPile')
  if (tokens.childElementCount !== visible) tokens.innerHTML = pieces.slice(0, visible).join('')
  $('#representative').hidden = visible === balance.count
  el.style.setProperty('--tilt', angle + 'deg')
  el.style.setProperty('--drift', Math.sin((angle * Math.PI) / 180) * 260 + 'px')
  el.style.setProperty('--inset', (1 - Math.cos((angle * Math.PI) / 180)) * 260 + 'px')
  el.classList.toggle('solved', done)
  $('#quantity').value = balance.count
  $('#quantity').setAttribute('aria-valuetext', amount(balance.count) + ' 粒')
  $('#quantity').style.setProperty('--progress', filled())
  $('#unitCount').textContent = amount(balance.count) + ' 粒'
  $('#massL').textContent = fmt(a.mass * balance.count, 5) + ' mg'
  $('#massR').textContent = fmt(b.mass, 5) + ' mg'
  $('#scaleHint').textContent = done
    ? '这是最接近的整粒数！'
    : fraction < 1
      ? '左边轻了，再加一些'
      : '左边重了，减一点试试'
  $('#scaleDelta').textContent = done
    ? '按中位数折算，约为 ' + fmt(ratio(), 4) + ' 倍'
    : '相差约 ' + fmt(Math.abs(b.mass - a.mass * balance.count), 3) + ' mg'
  $('#minusOne').disabled = balance.count <= 1
  $('#plusOne').disabled = balance.count >= maxCount()
}
export function solve() {
  moveScale(Math.round(ratio()))
}
function sample(item, other, id) {
  const list = pantry.includes(item) ? pantry : [item, ...pantry]
  return (
    '<div class="sampleControls"><div class="samplePick"><img src="' +
    url(item.image) +
    '" alt="">' +
    select(
      id,
      id === 'sampleA' ? '左盘食材' : '右盘食材',
      list.filter((x) => x !== other).map((x) => [x.sc, x.label]),
      item.sc,
      false,
    ) +
    '</div><strong id="' +
    (id === 'sampleA' ? 'massL' : 'massR') +
    '"></strong><small>' +
    esc(item.sc) +
    '</small></div>'
  )
}
const quote = (v) =>
  '<div><b>' +
  esc(v.label) +
  '</b><p>每千粒 ' +
  fmt(v.mass, 5) +
  ' g · ' +
  v.n +
  ' 条' +
  (v.n > 1 ? '，范围 ' + fmt(v.lo, 4) + '–' + fmt(v.hi, 4) + ' g' : '') +
  '</p>' +
  link(sidUrl + v.uuid, v.sc) +
  (v.plate ? btn('item:' + v.plate.id, '看详卡 ' + icon('ArrowRight', 14), 'textbutton') : '') +
  '</div>'
export function balancePage() {
  const { a, b, count } = balance
  return (
    '<div class="wrap inner balance">' +
    labNav('balance') +
    '<section class="balanceGame"><div class="balanceHead"><small>Seed Balance</small><h1>种子天平</h1><p>几粒<b>' +
    esc(a.label) +
    '</b>的种子，能和一粒<b>' +
    esc(b.label) +
    '</b>的种子一样重？</p></div><div class="weigh">' +
    stand() +
    '<div class="counter leftCount"><b id="unitCount">' +
    amount(count) +
    ' 粒</b></div><div class="counter rightCount"><b>1 粒</b></div>' +
    '<div class="sampleRow">' +
    sample(a, b, 'sampleA') +
    sample(b, a, 'sampleB') +
    '</div></div>' +
    '<div class="sliderBlock"><p role="status"><b id="scaleHint"></b>　<small id="scaleDelta"></small></p><div class="slideRow"><button class="circle" id="minusOne" data-act="adjust:-1" aria-label="减少一粒">−</button><input type="range" min="1" max="' +
    maxCount() +
    '" value="' +
    count +
    '" step="1" aria-label="左盘的粒数" id="quantity"><button class="circle" id="plusOne" data-act="adjust:1" aria-label="增加一粒">+</button></div><div class="actions">' +
    btn('randomBalance', icon('Shuffle', 16) + ' 换一组', 'pill') +
    btn('solve', icon('Scale', 16) + ' 帮我配平', 'pill on') +
    '</div></div></section>' +
    '<div class="seedOptions">' +
    combinations
      .map(([l, r], i) =>
        btn(
          'samplePair:' + i,
          esc(get(l).label + ' × ' + get(r).label),
          'pill ' + (get(l) === a && get(r) === b ? 'on' : ''),
        ),
      )
      .join('') +
    '</div>' +
    '<p class="weightGuide">左盘自动放较轻的种子。种子形状为示意，大小不按比例，倾角只提示轻重。<b id="representative" hidden>左盘数量较多，最多画出 420 粒。</b></p>' +
    '<details class="evidence"><summary>这些数字怎么算？</summary><div class="scaleRefs">' +
    quote(a) +
    quote(b) +
    '</div><p>取种子数据库里称量材料注明为 Seed 的千粒重中位数，除以 1,000 后换算为毫克。用未四舍五入的数值计算轻重比例。实际种子会随品种、含水量、采集地点和附属结构不同而变化，结果只作量级比较。</p>' +
    link(sourceWeights, 'SID · 称量说明') +
    link('https://creativecommons.org/licenses/by/2.0/', 'SER / INSR / RBG Kew · CC BY 2.0') +
    '</details></div>'
  )
}
