// An original schematic of the raised neck, thick pith and pulp of Sanbokan.
// Character descriptions in B118. No photo input or measured dimensions.
// node scripts/folios/citrus.mjs [output directory]
import sharp from 'sharp'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

const dest = process.argv[2] || 'public/cabinet'
await mkdir(dest, { recursive: true })
const { cos, sin, PI } = Math
let seed = 482
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const n = (f) => Math.round(f * 100) / 100
const sum = (count, render) =>
  Array.from({ length: count }, (_, i) => render(i)).join('')
const path = (d, fill = 'none', stroke = '#574c21', width = 1, opacity = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
const spot = (x, y, rx, ry, color, a, rot = 0) =>
  `<ellipse transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" opacity="${a}"/>`
const group = (x, y, rot, body, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`
const colors = (id, c) =>
  `<radialGradient cx=".29" cy=".24" r=".81" id="${id}">${c.map((color, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${color}"/>`).join('')}</radialGradient>`
// Whole fruit, viewed from the side.
const contour =
  'M-6 -197C-45 -206 -62 -187 -69 -154C-79 -122 -125 -130 -165 -81C-204 -34 -202 54 -165 102C-145 130 -123 143 -103 152Q-71 172 -34 174Q-14 178 1 174Q22 179 42 172C114 167 178 122 194 39C211 -47 161 -111 98 -128Q69 -136 63 -163C55 -190 24 -206 -6 -197Z'
function whole() {
  const pores = sum(3700, () => {
    const x = 397 * rand() - 198,
      y = 386 * rand() - 204,
      r = 0.34 + 1.46 * rand()
    const rad = Math.hypot(x, y)
    return (
      spot(x, y + 1.7, r, r * 0.75, '#fff8cd', 0.47) +
      spot(x, y, r, r * 0.88, '#854509', n(0.09 + rad * 0.00095))
    )
  })
  const grooves = sum(19, (i) => {
    const x = (i - 9) * 5.8,
      d = x * 2.38
    return path(
      `M${n(x * 0.6)} -190 Q${n(x)} -187 ${n(x * 1.04)} -153Q${n(d)} -105 ${n(d * 1.21)} ${-72 + n(rand() * 38)} `,
      'none',
      i % 2 === 0 ? '#ffe794' : '#b78116',
      n(1 + rand() * 2.7),
      n(0.04 + rand() * 0.12),
    )
  })
  const arc = sum(43, (i) =>
    path(`M${27 + 4 * i} 125q-5 29 -43 52`, 'none', '#70521c', 0.88, 0.37),
  )
  const calyx =
    path('M-3 -199l-2 -25 10 -1 -1 29 -8 1', '#665625') +
    path(
      'M-5 -208Q-16 -200 -33 -202Q-24 -194 -9 -195Q-12 -189 -23 -186Q-12 -182 4 -191Q13 -184 27 -186L15 -195L37 -197Q28 -205 5 -203Z',
      '#69753a',
      '#4a502d',
      1.4,
    ) +
    path('M-2 -203l-19 4m24 -3l18 3M0 -200l-11 9', 'none', '#d8cf89', 1.22)
  return (
    path(contour, 'url(#shell)', '#735f22', 1.7) +
    `<g clip-path="url(#skin)">${grooves + pores + arc}</g>` +
    calyx
  )
}
// Transverse section. Ring boundaries are deliberately irregular.
const round = (r, a) => [n(cos(a) * r), n(sin(a) * r)]
const point = (a, r) => round(r, a).join(' ')
function slice(i, count) {
  const a = ((i + 0.03) * 2 * PI) / count,
    b = ((i + 1 - 0.015) * 2 * PI) / count
  const r = n(146 + rand() * 5)
  const d = `M${point(a, 25)}L${point(a, r - 8)}Q${point(a, r + 6)} ${point(a + 0.1, r + 7)}A${r} ${r} 0 0 1 ${point(b - 0.08, r + 3)}Q${point(b, r)} ${point(b, r - 7)}L${point(b, 21)}Q${point((a + b) / 2, 6 + 14 * rand())} ${point(a, 25)}Z`
  const juice = sum(109, () => {
    const f = a + (b - a) * rand(),
      rp = 18 + rand() * 137
    const w = 0.8 + rand() * 1.8
    const l = 2.6 + rand() * 8.2
    const [x, y] = round(rp, f),
      turn = (f * 180) / PI + rand() * 22 - 11
    return (
      spot(x, y, l, w, '#be6f0b', 0.24, turn) +
      spot(
        x - 1,
        y - 0.65,
        l * 0.94,
        w * 0.9,
        rand() > 0.45 ? '#ffe290' : '#ffca55',
        0.78,
        turn,
      ) +
      spot(x - 1.4, y - 0.94, l * 0.6, w * 0.35, '#fff9d3', 0.79, turn)
    )
  })
  return (
    `<clipPath id="segment${i}">${path(d)}</clipPath>` +
    path(d, 'url(#sacs)', '#c69235', 0.91) +
    `<g clip-path="url(#segment${i})">${juice}</g>`
  )
}
function cross() {
  const rind = sum(298, (i) => {
    const a = (i * 2 * PI) / 298
    const [x, y] = round(188 + rand() * 3, a)
    return spot(
      x,
      y,
      1 + rand(),
      1 + rand() * 1.5,
      '#874514',
      0.53,
      (180 * a) / PI,
    )
  })
  const mesh = sum(1340, (i) => {
    const a = rand() * 2 * PI,
      z = 154 + rand() * 27
    const [x, y] = round(z, a)
    return spot(
      x,
      y,
      1 + rand() * 2.7,
      0.55 + rand() * 0.8,
      '#b58530',
      n(0.08 + rand() * 0.21),
      180 * rand(),
    )
  })
  const fibers = sum(19, (i) => {
    const a = rand() * 2 * PI
    return path(
      `M${point(a, 178)}Q${point(a + 0.04, 163)} ${point(a - 0.05, 152)}m4 3l5 7`,
      'none',
      '#c0932f',
      0.76,
      0.42,
    )
  })
  return (
    spot(0, 0, 194, 194, '#c88f31', 1) +
    spot(0, 0, 192.2, 192, '#f4bb48', 1) +
    rind +
    spot(0, 0, 183.2, 183, '#fff5d3', 1) +
    mesh +
    fibers +
    sum(11, (i) => slice(i, 11)) +
    path(
      'M-7 -9L-2 -6L6 -11L5 -6L13 -3L7 3L12 11L3 8L-3 12L-5 6L-13 7L-9 -1L-14 -6L-7 -5Z',
      '#cbb480',
      '#a48549',
      0.6,
    )
  )
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1090" viewBox="0 0 860 545">
<defs>
${colors('shell', ['#fff8b8', '#fce48b', '#f4c952', '#e6a630', '#bc822e', '#a67a24'])}
${colors('sacs', ['#ffe08a', '#f7c462', '#e5a646'])}
<clipPath id="skin">${path(contour)}</clipPath></defs>
<rect width="860" height="545" fill="#f6f2e4"/>
<g stroke-linecap="round" stroke-linejoin="round">
${group(225, 267, -11, whole())}
${group(635, 287, 4, cross())}
</g></svg>`
await sharp(Buffer.from(svg))
  .resize(1160)
  .webp({ quality: 89, effort: 6 })
  .toFile(join(dest, 'vsanbo.webp'))
