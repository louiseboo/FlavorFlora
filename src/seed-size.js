import lots from './folios/seed-size.json'
import series from './folios/seed-views.json'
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
  B463: '瘦果',
  B475: '小坚果',
  B476: '小坚果',
}
const specimen = {
  M31: '野生赤豆',
  M72: '国槐',
  B4: '垂序商陆（有毒）',
}
const label = (code) => {
  const [key] = lots[code]
  const name = specimen[key] || volume.get(key).name
  const repeated = codes.some((k) => k !== code && lots[k][0] === key)
  return `${name} · ${key === 'M72' ? '种实' : unit[key] || '种子'}${repeated ? ' ' + code : ''}`
}
const plateName = {km: '显微图', ks: '单粒图', kt: '染色切面', kg: '萌发图'}
const values = ([, , length, width]) =>
  `<span>平均长 ${length} mm</span>，<span>宽 ${width} mm</span>`
export function seedDimensions(id) {
  if (!/^k[mstg]/.test(id)) return ''
  const code = id.slice(2, 6) + '-' + id.slice(6, 12)
  if (!Object.hasOwn(lots, code)) return ''
  return `<span class="seedByLot">馆藏 ${code} · ${values(lots[code])}</span>`
}

// Keep the accession as the join key. A species alone is not a match.
export function lotSiblings(id, findImage) {
  if (!/^k[mstg]/.test(id)) return ''
  const code = id.slice(2, 6) + '-' + id.slice(6, 12)
  if (!Object.hasOwn(series, code)) return ''
  const [key, cover] = lots[code]
  const buttons = [cover, ...series[code]].filter((v) => v !== id).map((v) => {
    const tag = plateName[v.slice(0, 2)]
    return btn('material:' + key + ':' + findImage(key, v), tag, 'lotJump', label(code) + ' · 同批' + tag)
  })
  return `<span class="lotSequence"><span>同批</span>${buttons.join('')}</span>`
}
const control = (code, i) => `<label><span>样本${i ? '乙' : '甲'}</span>
  <select data-seed-lot="${i}">${codes
    .map(
      (k) =>
        `<option value="${k}"${k === code ? ' selected' : ''}>${esc(label(k))}</option>`,
    )
    .join('')}</select></label>`
function readout(code, findImage, scale) {
  const line = (n) => `<span style="width:${(n / scale) * 100}%"></span>`
  const [key, id, length, width] = lots[code]
  const image = `<img src="${picture(id)}" loading="lazy" alt=""><span>看详卡</span>`
  return `<div class="seedReadout">
    ${btn('material:' + key + ':' + findImage(key, id), image, 'seedMount', '看详卡，' + label(code) + '的' + plateName[id.slice(0, 2)])}
    <div><strong>${esc(label(code))}</strong><span>${values(lots[code])}</span>
    <div aria-hidden="true" class="seedBars">${line(length)}${line(width)}</div>
    <span class="lotNumber">馆藏 ${code}</span>${lotSiblings(id, findImage)}</div></div>`
}
function table(pair, findImage) {
  const [a, b] = pair
  const [big, small] = lots[a][2] >= lots[b][2] ? [a, b] : [b, a]
  const step = lots[big][2] > 8 ? 2 : 1
  const times = lots[big][2] / lots[small][2]
  const factor = Number(times.toFixed(2))
  const verdict =
    times === 1
      ? '两批种实的平均长度相同。'
      : `${esc(label(big))} 的平均长度约为 ${esc(label(small))} 的 <b>${factor}</b> 倍。`
  return `<div class="seedMetric" data-lots="${pair.join(' ')}">
    ${readout(a, findImage, step * 8)}
    <div class="seedRulerTicks" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<span>${i * step}</span>`).join('')}</div>
    ${readout(b, findImage, step * 8)}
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
    <p>照片各自放大，两批种实共用一把毫米尺。墨绿线是整批的平均长，赭色线是平均宽。选到较大的样本时，尺子会换成每格 2 毫米。</p>
    <div class="seedControls">${pair.map(control).join('')}</div>
    <p class="seedCite">韩国树木园庭园管理院 · ${link('https://www.data.go.kr/data/15111059/fileData.do', '显微图')} / ${link('https://www.data.go.kr/data/15111063/fileData.do', '单粒图')}<br>${link('https://www.data.go.kr/data/15111052/fileData.do','萌发图')} / ${link('https://www.data.go.kr/data/15111031/fileData.do','染色图')}按馆藏号配对。同一批里取的样本可能不同。切面上的红色来自${link('https://seedlab.iastate.edu/project/tetrazolium-tz-test','四唑染色')}。仅供观察，勿据图采食。</p>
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
