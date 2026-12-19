// Two ink studies in the margins of the title page. Reuse the outlines within each SVG.
const study = (side, lines) => `<svg class="engraving ${side}" aria-hidden="true" focusable="false"
  viewBox="0 0 412 326" fill="none" stroke="currentColor" stroke-width="1.2"
  stroke-linejoin="round" stroke-linecap="round">${lines}</svg>`

const leaves = study(
  'bough',
  `
  <defs>
    <g id="blade">
      <path d="M0 0C8-14 15-23 40-26C75-30 100-6 126-3C98 2 76 21 47 20C27 19 10 15 0 0Z"/>
      <path d="M-18 2Q31-9 70-5T126-3" />
      <path stroke-width=".8" d="M7-2Q21-6 30-21M16-3Q32-8 40-24M29-5Q45-9 54-24M42-5Q56-9 67-22M56-5Q70-7 78-18M70-5Q84-6 89-13M83-4Q94-5 99-9M8-2Q24 2 28 16M17-3Q35 1 40 18M30-5Q50 4 53 18M44-5Q59-1 67 16M58-5Q74-1 79 12M71-5Q88-1 91 7M86-4Q98-2 101 3"/>
    </g>
    <g id="drupe">
      <path d="M-8-1C-8-12 7-11 8-1C10 10-7 11-8-1Z"/>
      <path d="M-5 2Q-4 5 0 5M-1-7l2 2 2-2"/>
    </g>
  </defs>
  <path d="M-8 347C58 287 87 218 141 160C189 109 215 95 257 72M-4 347C59 290 90 220 143 161C189 111 218 95 257 73"/>
  <path d="M48 277Q82 249 128 247M82 232Q96 199 84 170M141 162Q176 139 219 151M174 128Q185 90 181 62M211 101Q238 93 260 106"/>
  <use href="#blade" transform="translate(127 247) rotate(9) scale(1.18 1.3)"/>
  <use href="#blade" transform="translate(82 169) rotate(-109) scale(1.27 1.3)"/>
  <use href="#blade" transform="translate(221 151) rotate(16) scale(1.05 1.08)"/>
  <use href="#blade" transform="translate(182 62) rotate(-83) scale(.78 .86)"/>
  <use href="#blade" transform="translate(261 105) rotate(2) scale(.88 .8)"/>
  <use href="#blade" transform="translate(259 72) rotate(-23) scale(.96 .9)"/>
  <use href="#blade" transform="translate(32 248) rotate(-129) scale(.84 1.1)"/>
  <path d="M38 290Q47 268 33 249M104 203Q123 199 167 189M151 193Q178 198 196 213M147 194Q145 179 151 167M164 197Q157 209 145 213M183 204l7-11M119 198l8 15"/>
  <use href="#drupe" x="170" y="185"/><use href="#drupe" x="152" y="165"/>
  <use href="#drupe" x="141" y="217"/><use href="#drupe" x="192" y="186"/>
  <use href="#drupe" x="203" y="217"/><use href="#drupe" x="124" y="220"/>
  <path d="M64 265Q111 277 155 330M65 264Q113 277 159 330M94 263Q106 248 103 234"/>
`,
)

// Compound umbels have two nested fans of pedicels. Each ray ends in a small fruit.
const umbel = (n, angle, radius, scale, name) =>
  Array.from({ length: n }, (_, i) => {
    const turn = angle * (i / (n - 1) - 0.5)
    const reach = radius * (1 - 0.055 * Math.cos(i * 4) - 0.2 * ((2 * i) / (n - 1) - 1) ** 2)
    return `<g transform="rotate(${turn.toFixed(1)})"><path d="M0 0 Q-2 -${(reach * 0.42).toFixed(1)} 0 -${reach.toFixed(1)}"/>
    <use href="#${name}" transform="translate(0 -${reach.toFixed(1)}) scale(${scale})"/></g>`
  }).join('')

const sprig = study(
  'umbels',
  `
  <defs>
    <g id="fruit">
      <path d="M0 0C-5-3-5-12-1-12C3-12 5-4 0 0ZM0 0Q-2-7-1-12M-3-13l2 1 2-2"/>
    </g>
    <g id="head">${umbel(7, 147, 18, 0.78, 'fruit')}</g>
    <g id="canopy">${umbel(11, 145, 100, 1, 'head')}</g>
    <g id="fineLeaf">
      <path d="M6 9Q-1-6-40-50M-1-3Q-14-6-35-20M-14-20Q-18-37-26-57M-20-25Q-46-34-55-42M-32-41L-39-64M-23-50L-22-72M-21-42L-35-54M-30-29L-54-37M-42-34L-66-35M-24-14L-46-18M-13-9L-35-10M-6-9L-9-36M-9-27L-16-41M-37-49L-58-63M-19-23L-33-39M-41-50L-49-68"/>
    </g>
  </defs>
  <path d="M342 358Q268 232 216 103M345 358Q272 232 218 103M308 292Q277 253 137 217M304 289Q278 253 137 218M267 217Q262 160 332 75M266 217Q259 157 331 75"/>
  <use href="#canopy" transform="translate(217 104) rotate(-13) scale(1 .84)"/>
  <use href="#canopy" transform="translate(136 217) rotate(-54) scale(.8 .67)"/>
  <use href="#canopy" transform="translate(331 76) rotate(35) scale(.68 .66)"/>
  <path d="M316 305Q340 218 415 190M316 303Q337 217 415 189M322 282Q340 267 388 265M336 254Q343 211 343 211M302 290Q245 281 171 285M267 216Q284 187 295 184"/>
  <use href="#fineLeaf" transform="translate(223 285) rotate(-46)"/>
  <use href="#fineLeaf" transform="translate(192 287) rotate(-64)"/>
  <use href="#fineLeaf" transform="translate(254 286) rotate(-19) scale(.72)"/>
  <use href="#fineLeaf" transform="translate(334 232) rotate(38) scale(.9)"/>
  <use href="#fineLeaf" transform="translate(363 266) rotate(136)"/>
  <use href="#fineLeaf" transform="translate(389 202) rotate(78)"/>
  <use href="#fineLeaf" transform="translate(296 184) rotate(103) scale(.7)"/>
`,
)

export const engraving = leaves + sprig
