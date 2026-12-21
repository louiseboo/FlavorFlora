import lots from './folios/seed-size.json'
import { picture, volume } from './folios'
import { btn, esc, link } from './ui'
import './seed-size.css'

// The catalogue gives mean length and width for a lot. A single photograph
// cannot be used to infer either the magnification or individual dimensions.
const codes = Object.keys(lots)
const unit = {
  M6: '小核',
  C111: '干果',
  C123: '干果',
  M86: '小坚果',
  C238: '小果',
  X168: '小果',
  T129: '小坚果',
}
const label = (code) => {
  const [key] = lots[code]
  const name = key === 'B4' ? '垂序商陆（有毒）' : volume.get(key).name
  return (
    name +
    ' · ' +
    (unit[key] || '种子') +
    (key === 'M86' ? ' ' + code.slice(0, 4) : '')
  )
}
const values = ([, , length, width]) =>
  `<span>平均长 ${length} mm</span>，<span>宽 ${width} mm</span>`
export function seedDimensions(id) {
  if (!id.startsWith('km')) return ''
  const code = id.slice(2, 6) + '-' + id.slice(6, 12)
  if (!Object.hasOwn(lots, code)) return ''
  return `<span class="seedByLot">馆藏 ${code} · ${values(lots[code])}</span>`
}

const control = (code, i) => `<label><span>样本${i ? '乙' : '甲'}</span>
  <select data-seed-lot="${i}">${codes
    .map(
      (k) =>
        `<option value="${k}"${k === code ? ' selected' : ''}>${esc(label(k))}</option>`,
    )
    .join('')}</select></label>`
const line = (n) => `<span style="width:${n * 12.5}%"></span>`
function readout(code, findImage) {
  const [key, id, length, width] = lots[code]
  const image = `<img src="${picture(id)}" loading="lazy" alt=""><span>看详卡</span>`
  return `<div class="seedReadout">
    ${btn('material:' + key + ':' + findImage(key, id), image, 'seedMount', '看详卡，' + label(code) + '的显微图')}
    <div><strong>${esc(label(code))}</strong><span>${values(lots[code])}</span>
    <div aria-hidden="true" class="seedBars">${line(length)}${line(width)}</div>
    <span class="lotNumber">馆藏 ${code}</span></div></div>`
}
function table(pair, findImage) {
  const [a, b] = pair
  const [big, small] = lots[a][2] >= lots[b][2] ? [a, b] : [b, a]
  const times = lots[big][2] / lots[small][2]
  const factor = Number(times.toFixed(2))
  const verdict =
    times === 1
      ? '两批种实的平均长度相同。'
      : `${esc(label(big))} 的平均长度约为 ${esc(label(small))} 的 <b>${factor}</b> 倍。`
  return `<div class="seedMetric" data-lots="${pair.join(' ')}">
    ${readout(a, findImage)}
    <div class="seedRulerTicks" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<span>${i}</span>`).join('')}</div>
    ${readout(b, findImage)}
    <p role="status">${verdict}</p></div>`
}

export function seedRuler(rows, findImage) {
  const visible = new Set(rows.map((p) => p.key))
  const hits = codes.filter((k) => visible.has(lots[k][0]))
  if (!hits.length) return ''
  const pair = [hits[0], hits[1] || codes.find((k) => k !== hits[0])]
  return `<details class="seedRule">
    <summary>一粒有多大？<span>比较 ${codes.length} 批馆藏种实</span></summary>
    <div class="seedChapter"><div>
    <p>两张显微图各自放大。要看尺寸，沿着中间的毫米尺读两条线。墨绿是平均长度，赭色是平均宽度。</p>
    <div class="seedControls">${pair.map(control).join('')}</div>
    <p class="seedCite">${link('https://www.data.go.kr/data/15111059/fileData.do', '韩国树木园庭园管理院 · 馆藏数据')}<br>同一种植物，不同批次的数值也可能有差别。仅供观察，勿据图采食。</p>
    </div><div class="seedCompare">${table(pair, findImage)}</div></div>
  </details>`
}
export function measureSeed(select, findImage) {
  const box = select.closest('.seedRule')
  const before = box.querySelector('.seedMetric').dataset.lots.split(' ')
  const menus = [...box.querySelectorAll('select')]
  const i = Number(select.dataset.seedLot)
  // Picking the other specimen exchanges the two; focus stays on the select.
  if (select.value === before[1 - i]) menus[1 - i].value = before[i]
  box.querySelector('.seedCompare').innerHTML = table(
    menus.map((m) => m.value),
    findImage,
  )
}
