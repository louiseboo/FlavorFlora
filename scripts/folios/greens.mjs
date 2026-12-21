// A series of original botanical drawings for three Japanese market greens.
// Source notes for the distinguishing characters are indexed by folio ID in
// public/data/dossiers.json. These are not calibrated specimen images.
// Run with node scripts/folios/greens.mjs. No remote images or fonts.
import sharp from 'sharp'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

const dest = process.argv[2] || 'public/cabinet'
await mkdir(dest, { recursive: true })
const dark = '#243c24',
  light = '#f1ebbd',
  sea = '#25422d'
const { cos, sin, PI, pow } = Math
const n = (v) => Math.round(10 * v) / 10
const pt = ([x, y]) => n(x) + ' ' + n(y)
const many = (size, make) =>
  Array.from({ length: size }, (_, i) => make(i)).join('')
const group = (what, x, y, rot = 0, sx = 1, sy = sx) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${sx} ${sy})">${what}</g>`
const path = (d, fill = 'none', stroke = dark, width = 1, op = 1) =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" opacity="${op}"/>`
const shade = (d, c, w = 1, a = 0.7) => path(d, 'none', c, w, a)
const grain = (x, y, r, c, alpha = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" opacity="${alpha}"/>`
let seed = 5,
  clip = 0
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const mix = (x, y, f) => [x[0] + f * (y[0] - x[0]), x[1] + f * (y[1] - x[1])]
const q = (a, b, c) => `M${pt(a)}Q${pt(b)} ${pt(c)}`
const paint = [
  ['jade', '#72934a', '#47672f', '#214931'],
  ['viridian', '#548353', '#326046', '#143426'],
  ['leaf', '#8eaa5a', '#627d38', '#33562e'],
  ['sage', '#a3b75f', '#749742', '#486f39'],
  ['stem', '#d9d790', '#a0b063', '#628533'],
  ['white', '#faf1cd', '#dcde9a', '#899453'],
  ['bud', '#baca67', '#83a436', '#427029'],
]
  .map(
    ([id, c1, c2, c3]) =>
      `<linearGradient id="${id}" x1=".15" y1=".2" x2=".92" y2=".8"><stop stop-color="${c1}"/><stop stop-color="${c2}" offset=".5"/><stop stop-color="${c3}" offset="1"/></linearGradient>`,
  )
  .join('')

function stalk(tip, bend, from, thick, base, colour = 'stem') {
  const shift = (p, m) => [p[0] + m, p[1]]
  const left = (w) =>
    q(
      shift(from, -base * w),
      shift(bend, -0.56 * (base + thick) * w),
      shift(tip, -thick * w),
    )
  const d =
    left(1) +
    'L' +
    pt(shift(tip, thick)) +
    'Q' +
    pt(shift(bend, 0.56 * (thick + base))) +
    ' ' +
    pt(shift(from, base)) +
    'Z'
  return (
    path(d, 'url(#' + colour + ')', dark, 1.7) +
    shade(left(0.55), light, base * 0.23, 0.64) +
    many(8, (i) =>
      shade(
        left(i * 0.23 - 0.81),
        i % 3 ? dark : light,
        0.54,
        i % 3 ? 0.49 : 0.7,
      ),
    )
  )
}

// The primary and secondary veins follow the same curved axis as the
// undulating lamina. Short ink marks define the direction of each fold.
function blade(length, width, bend, kind, colour, petiole = 0, neck = 6) {
  const crinkle = kind === 'curled',
    slim = kind === 'slim'
  const fn = () => random() - 0.5
  const freq = crinkle ? 12 : slim ? 5 : 8
  const phase = random() * PI * 2
  const axis = (t) => [
    bend * (0.35 * t + 0.65 * t * t) + width * 0.034 * sin(1.85 * PI * t),
    -t * length,
  ]
  function at(t, u) {
    const a = axis(t),
      f = t * PI
    const swell = pow(
      Math.max(0, sin(f * (slim ? 0.83 : 0.69) + f * t * (slim ? 0.17 : 0.31))),
      slim ? 0.79 : 0.61,
    )
    const rib = crinkle ? 0.093 : 0.048
    const wave = f * freq * 2 + (u > 0 ? 0.58 : 1.67) + phase
    const rough =
      1 +
      rib * sin(wave) +
      0.021 * cos(wave * 3) +
      0.015 * sin(wave * 5) +
      0.06 * sin(5.1 * f + phase) +
      0.035 * sin(13 * f + phase)
    const x =
      width * u * swell * rough * (0.79 + 0.25 * t + (crinkle ? 0.09 : 0.01))
    return [
      a[0] + x,
      a[1] +
        ((x * bend) / length) * 0.43 +
        Math.abs(x) * 0.094 * sin(4.5 * f + u * 0.76 + phase),
    ]
  }
  const mid = (t, g = 0) => pt(at(t, g))
  const trace = (from, end, steps, fn) =>
    many(
      steps + 1,
      (i) => (i ? 'L' : 'M') + pt(fn(from + ((end - from) * i) / steps)),
    )
  const outline =
    trace(0, 1, 188, (t) => at(t, -1)) +
    trace(1, 0, 188, (t) => at(t, 1)).replace('M', 'L') +
    'Z'
  const id = 'cut' + ++clip
  let body =
    `<clipPath id="${id}">${path(outline, '#fff', 'none')}</clipPath>` +
    path(outline, 'url(#' + colour + ')', dark, 2.6)
  body += `<g clip-path="url(#${id})">`
  const axisLine = trace(1, 0, 42, (t) => at(t, 0))
  body += path(
    trace(0, 1, 86, (t) => at(t, 1)) + axisLine.replace('M', 'L') + 'Z',
    dark,
    'none',
    0,
    0.15,
  )
  for (const s of [-1, 1]) {
    const rails = Math.round(7 + length / 53)
    const start = s > 0 ? 0.089 : 0.066
    for (let j = 0; j < rails; ++j) {
      const a = start + ((0.926 - start) * j) / rails + 0.018 * fn()
      const span = (slim ? 0.263 : 0.21) * (0.52 + 0.48 * sin(PI * a))
      const reach = Math.min(0.99, a + span)
      const midrib = (u, h = 0) =>
        at(
          Math.min(
            0.997,
            Math.max(0.002, a + (reach - a) * (1.43 * u - 0.43 * u * u) + h),
          ),
          s * u,
        )
      for (let z = 0; z < 9; ++z) {
        const u = 0.1 + z * 0.088
        const b = midrib(u)
        const amp = 0.039 + random() * 0.028
        const tip = midrib(u + 0.17, amp)
        const turn = mix(b, tip, 0.41)
        turn[0] -= s * 1.68
        body += shade(q(b, turn, tip), j % 2 ? light : '#d4d884', 0.85, 0.51)
        if (crinkle) {
          body += shade(
            q(midrib(u, 0.012), turn, midrib(u + 0.09, 0.046)),
            dark,
            1.38,
            0.38,
          )
          body += shade(
            q(midrib(u + 0.014, 0.019), turn, midrib(u + 0.14, 0.041)),
            light,
            0.82,
            0.32,
          )
        }
      }
      body += shade(
        trace(0, 1, 12, (u) => midrib(u)),
        dark,
        2.1,
        0.53,
      )
      body += shade(
        trace(0.01, 0.97, 12, (u) => midrib(u, 0.006)),
        light,
        crinkle ? 1.64 : 1.21,
        0.76,
      )
    }
    body += many(Math.round(length * 1.3), (i) => {
      const t = 0.02 + random() * 0.96
      const edge = i % 3 ? 0.76 + random() * 0.21 : random() * 0.8
      const delta = i % 3 ? 0.04 + 0.17 * random() : 0.06 + random() * 0.1
      return shade(
        q(
          at(t, s * edge),
          at(t - 0.005, s * (edge - delta * 0.6)),
          at(t - 0.018, s * (edge - delta)),
        ),
        i % 4 ? sea : light,
        0.79,
        0.48,
      )
    })
    body += shade(
      trace(0.02, 0.985, 130, (t) => at(t, s * 0.99)),
      light,
      1.3,
      0.62,
    )
  }
  body +=
    many(142, () => {
      const p = at(random(), fn() * 1.87)
      return grain(
        ...p,
        0.27 + random() * 0.7,
        random() > 0.55 ? dark : light,
        0.49,
      )
    }) + '</g>'
  const midBand = (u) =>
    many(29, (i) => {
      const t = (u > 0 ? i : 28 - i) / 29
      const p = axis(t)
      return (
        (i === 0 && u > 0 ? 'M' : 'L') +
        pt([p[0] + u * neck * (1 - 0.978 * pow(t, 0.66)), p[1]])
      )
    })
  const sh = midBand(1) + 'L' + mid(0.988) + midBand(-1) + 'Z'
  body += path(sh, '#d6d891', dark, 0.65, 0.91)
  body += shade(axisLine, '#fff4ca', 1, 0.77)
  if (petiole > 0)
    body += stalk(
      [0, -2],
      [bend * -0.12, petiole * 0.52],
      [bend * -0.18, petiole],
      neck * 0.9,
      neck * 1.55,
      crinkle ? 'white' : 'stem',
    )
  return body
}
function head(x, y, lean, s = 1) {
  let buds = ''
  for (const h of [-2, -1, 0, 1, 2]) {
    for (let i = 0; i < 8 - Math.abs(h); ++i) {
      const w = 8 - Math.abs(h)
      const bx = (i - (w - 1) / 2) * 6.6 + random() * 3.7
      const by = h * 6.9 + bx * bx * 0.016 + random() * 6
      const bud =
        path('M-3 4Q-7-5 0-6C5-6 6 1 4 4Q0 9-3 4Z', 'url(#bud)', dark, 1.05) +
        shade('M-2 -3Q-4 2 0 5', light, 1.14) +
        shade('M2 -3Q1 2 2 5', dark, 0.83, 0.8)
      buds += group(
        bud,
        bx,
        by,
        bx * 1.32 + random() * 33,
        0.77 + random() * 0.47,
        0.75 + random() * 0.49,
      )
    }
  }
  const branch = many(6, (i) => {
    const bx = (i - 2.5) * 7
    return stalk([bx, 1], [bx * 0.44, 36], [0, 55], 1.4, 2.34)
  })
  return group(branch + buds, x, y, lean, s)
}

function hanakkori() {
  const lam = (x, y, a, len, w, curve, col = 'jade') =>
    group(blade(len, w, curve, 'slim', col), x, y, a)
  return (
    lam(420, 587, 42, 302, 59, 34) +
    lam(393, 460, -42, 298, 56, -16, 'viridian') +
    lam(435, 305, 40, 195, 38, 29, 'leaf') +
    lam(433, 350, -29, 201, 42, -21) +
    stalk([420, 145], [461, 457], [376, 748], 10, 27) +
    stalk([406, 242], [419, 294], [431, 308], 4, 6) +
    stalk([282, 276], [321, 386], [419, 485], 6.5, 10) +
    stalk([539, 305], [530, 396], [414, 519], 5, 10) +
    stalk([354, 189], [366, 233], [428, 306], 5, 7) +
    stalk([483, 183], [503, 223], [432, 307], 6, 8) +
    lam(392, 681, -46, 321, 66, -27, 'jade') +
    lam(432, 442, 23, 197, 36, 9, 'sage') +
    head(245, 236, -37, 1.22) +
    head(556, 261, 21, 1.03) +
    head(331, 144, -22, 1.09) +
    head(492, 134, 7, 1.19) +
    head(406, 97, -8, 1.29) +
    head(379, 153, -20, 1.21) +
    head(449, 163, 22, 1.22) +
    head(419, 198, 9, 1.09) +
    lam(402, 644, 75, 249, 62, -34, 'leaf') +
    lam(411, 554, -22, 211, 50, -52, 'leaf') +
    path('M349 744Q377 752 404 745Q380 759 349 744Z', '#d5d291', dark, 1.2)
  )
}

function yukina() {
  const leaf = (a, l, w, b, s, rx, ry, col) =>
    group(blade(l, w, b, 'curled', col, s, 10), rx, ry, a)
  return (
    leaf(-68, 299, 85, -38, 72, 341, 452, 'viridian') +
    leaf(-33, 349, 103, -32, 90, 369, 445, 'jade') +
    leaf(2, 343, 99, -20, 103, 398, 385, 'viridian') +
    leaf(38, 328, 113, 43, 82, 457, 422, 'leaf') +
    leaf(78, 289, 81, 11, 65, 480, 503, 'viridian') +
    leaf(-19, 258, 81, -31, 54, 392, 451, 'leaf') +
    leaf(20, 244, 87, 16, 71, 429, 457, 'jade') +
    leaf(-96, 211, 79, -20, 67, 366, 486, 'leaf') +
    leaf(102, 207, 76, 28, 81, 474, 514, 'jade') +
    leaf(-49, 196, 94, -6, 44, 376, 477, 'viridian') +
    leaf(50, 157, 61, -8, 43, 432, 499, 'sage') +
    leaf(-2, 139, 64, 5, 38, 404, 475, 'leaf') +
    leaf(155, 168, 79, 14, 51, 431, 535, 'leaf') +
    leaf(-136, 183, 77, -5, 53, 370, 521, 'jade') +
    leaf(194, 110, 54, 8, 32, 396, 534, 'sage') +
    leaf(-64, 89, 44, -7, 0, 398, 511, 'jade') +
    leaf(52, 85, 42, 3, 0, 406, 504, 'leaf') +
    leaf(218, 64, 35, -4, 0, 401, 490, 'leaf') +
    leaf(123, 72, 35, -3, 0, 401, 501, 'jade') +
    leaf(5, 65, 32, 11, 0, 395, 506, 'sage') +
    leaf(175, 30, 18, -6, 0, 404, 488, 'sage') +
    leaf(-51, 29, 18, 3, 0, 412, 491, 'leaf')
  )
}
function mizukakena() {
  // Side elevation of a raised planting bed. Water moves along either edge.
  const leaf = (a, l, w, b, s, col) => {
    const rad = (a * PI) / 180
    return group(
      blade(l, w, b, 'broad', col, s, 7),
      408 + 0.18 * b * cos(rad) + s * sin(rad),
      538 + 0.18 * b * sin(rad) - s * cos(rad),
      a,
    )
  }
  const bed =
    path(
      'M141 657Q173 636 193 578Q212 528 241 528Q388 521 557 529Q595 531 614 591Q633 648 662 657Z',
      '#d2b786',
      '#88734e',
      1.6,
    ) +
    many(1144, (i) => {
      const y = random() * 116
      const x = 229 - y * 0.43 + random() * (338 + y * 0.82)
      return grain(
        x,
        535 + y,
        0.44 + random() * 1.7,
        i % 4 ? '#806038' : '#f8e5a7',
        0.51,
      )
    }) +
    many(19, (i) => {
      const d = (i - 9) / 9
      const x = 410 + d * 57
      const y = 591 + (1 - Math.abs(d)) * 36 + random() * 21
      return shade(
        `M410 496Q409 568 ${n(x)} ${n(y)}`,
        i % 2 ? '#775831' : '#fcf2ce',
        1.4,
        0.7,
      )
    }) +
    many(2, (j) =>
      group(
        path('M11 611H181Q164 644 143 657H11Z', '#adccc4', '#597e72') +
          many(22, (i) => {
            const x = random() * 97 + 13,
              y = random() * 36 + 616
            return shade(
              q([x, y], [x + 11, y - 3], [x + 22, y]),
              i % 3 ? '#3e6057' : light,
              0.7,
              0.8,
            )
          }),
        j ? 800 : 0,
        0,
        0,
        j ? -1 : 1,
        1,
      ),
    )
  return (
    leaf(-17, 288, 61, 21, 161, 'jade') +
    leaf(18, 318, 70, 15, 153, 'leaf') +
    leaf(-46, 226, 62, -28, 177, 'leaf') +
    leaf(43, 222, 55, 45, 197, 'jade') +
    leaf(-7, 228, 68, -16, 159, 'leaf') +
    leaf(28, 197, 57, 23, 169, 'sage') +
    leaf(-53, 147, 46, -15, 138, 'sage') +
    leaf(63, 159, 50, 11, 123, 'leaf') +
    leaf(4, 168, 52, -9, 103, 'jade') +
    bed
  )
}

for (const [id, fn] of [
  ['vhana', hanakkori],
  ['vsnow', yukina],
  ['vmizu', mizukakena],
]) {
  clip = 0
  seed = id.length + 91
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440" viewBox="-24 -24 848 848">
 <defs>${paint}</defs>
 <rect x="-24" y="-24" width="848" height="848" fill="#f6f2e4"/>
 <g stroke-linejoin="round" stroke-linecap="round">${fn()}</g></svg>`
  await sharp(Buffer.from(svg))
    .resize(900)
    .webp({ quality: 88, effort: 6 })
    .toFile(join(dest, id + '.webp'))
}
