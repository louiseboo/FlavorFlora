// Steamed and toasted tofu chikuwa. Descriptions and primary sources on B132.
// Original illustration, not a photograph or scale model.
// node scripts/folios/chikuwa.mjs [output directory]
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
// A continuous pale crumb, a hole left by the mandrel and, on the
// toasted specimen, streaks of colour on the outside only.
const ramp = (id, c) =>
  `<linearGradient x2="0" y2="1" id="${id}">${c.map((color, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
const defs = [
  ramp('pale', [
    '#e4d9bc',
    '#faf8df',
    '#fffde9',
    '#f8f1da',
    '#e9e2c8',
    '#d3c5a8',
    '#b3a688',
  ]),
  ramp('baked', [
    '#c3904c',
    '#f5c577',
    '#ffd586',
    '#f2b352',
    '#c68333',
    '#b36b32',
    '#754320',
  ]),
  ramp('face', ['#fffde8', '#fbf4da', '#f4edcf', '#ece5c7']),
  ramp('hole', ['#614d32', '#8f805d', '#c4b596', '#e2d7b7']),
]
const stroke = '#766344'
const ellipse = (x, y, r, w, tone, width = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${w}" stroke="${stroke}" stroke-width="${width}" fill="url(#${tone})"/>`
const glaze = (length) =>
  sum(Math.floor(length * 0.33), () => {
    const x = rand() * length,
      y = rand() * 168 - 84,
      r = 0.6 + rand() * 4,
      l = 6 + rand() * 64
    return sum(5, (i) =>
      spot(
        x + i * 3,
        y + i,
        l * rand(),
        r * rand() + 1,
        rand() > 0.22 ? '#843409' : '#fff1ae',
        0.18,
        rand() * 12 - 6,
      ),
    )
  })
function makeRoll(length, baked = false, rx = 48) {
  const skin = baked ? 'baked' : 'pale'
  const r = 85,
    id = skin + length
  const end = length
  const contour = `M0 -85 Q${length / 2} -89 ${end} -85 C${end + rx * 1.38} -84 ${end + rx * 1.34} 81 ${end} 85 Q${end * 0.17} 83 0 85Z`
  const side = path(contour, 'url(#' + skin + ')', stroke, 1.7)
  defs.push(`<clipPath id="${id}">${path(contour)}</clipPath>`)
  const grain = sum(5 * length, () => {
    const x = rand() * (length + rx),
      y = rand() * 170 - 85,
      k = rand() * 1.8
    return spot(
      x,
      y,
      k + 0.42,
      k * 0.6,
      rand() > 0.3 ? '#794219' : '#fffdf0',
      n(0.04 + rand() * 0.23),
      rand() * 45 - 23,
    )
  })
  const striae = sum(Math.ceil(length * 0.18), () => {
    const x = rand() * length,
      y = rand() * 170 - 85,
      u = rand() * 80
    return path(
      `M${x} ${y}q${u} ${n(rand() * 10 - 5)} ${u * 2} 0`,
      'none',
      rand() > 0.6 ? stroke : '#ffffea',
      rand() * 1.32 + 0.55,
      rand() * 0.28,
    )
  })
  const pores = sum(850, () => {
    const a = rand() * 2 * PI,
      d = Math.sqrt(rand() * 0.92 + 0.06),
      x = rx * d * cos(a),
      y = r * d * sin(a),
      w = rand() ** 2 * 1.75 + 0.22
    return spot(
      x,
      y,
      (w * rx) / r,
      w,
      rand() > 0.4 ? '#887455' : '#fefcef',
      n(0.08 + rand() * 0.29),
      rand() * 175,
    )
  })
  return (
    side +
    `<g clip-path="url(#${id})">${baked ? glaze(length) : ''}${grain}${striae}</g>` +
    ellipse(0, 0, rx, 85, 'face', baked ? 2.5 : 1.6) +
    pores +
    ellipse(0.5, 0, rx * 0.256, 22, 'hole', 1.5) +
    path(
      `M${-rx * 0.24} 2 q1 20 ${rx * 0.25} 20 t${rx * 0.24} -20`,
      'none',
      '#fff9df',
      1.4,
      0.9,
    )
  )
}
function render(roasted) {
  const body =
    group(174, 306, -17, makeRoll(518, roasted)) +
    group(542, 395, -8, makeRoll(25, roasted, 73), 0.99) +
    group(693, 343, 15, makeRoll(29, roasted, 76), 1.04)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1080" viewBox="0 0 860 540">
  <defs>${defs.join('')}</defs>
  <rect width="860" height="540" fill="#f6f2e4"/>
  <g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`
}
for (const roasted of [false, true]) {
  const svg = render(roasted)
  await sharp(Buffer.from(svg))
    .resize(1160)
    .webp({ quality: 91, effort: 6 })
    .toFile(join(dest, roasted ? 'vtoasty.webp' : 'vtofu.webp'))
}
