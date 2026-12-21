import coordinates from './folios/proteins.json'
import { btn, esc, link } from './ui'
import './proteins.css'

const proteins = {
  C158: [
    '新奇果蛋白',
    'Neoculin',
    '2D04',
    'X 射线晶体结构',
    '一绿一棕是两条不同的链。有两对形成二硫键的氨基酸分别落在两条链上，将它们连接在一起。',
  ],
  K356: [
    '神秘果蛋白',
    'Miraculin',
    'AF-P13087-F1',
    'AlphaFold 预测模型',
    '按 UniProt P13087 取第 30 至 220 位，显示成熟蛋白的一条链。模型预测这条链可能如何折叠，未显示糖链与另一亚基。',
  ],
  B108: [
    '索马甜 Ⅱ',
    'Thaumatin II',
    '3AOK',
    'X 射线晶体结构',
    '整幅图只有一条链，折回了许多次。八对形成二硫键的氨基酸，把分隔很远的片段拉到一起。',
  ],
  B109: [
    '莫奈林',
    'Monellin',
    '4MON',
    'X 射线晶体结构',
    '天然莫奈林的两条链贴合在一起，看起来像一个紧密的整体。转到背面，顺着颜色找一找两条链各自的去向。',
  ],
  B110: [
    '甜味蛋白',
    'Brazzein',
    '1BRZ',
    '核磁共振结构',
    '这里画出论文收录的第一种构象。只有一条短链，链内有四对形成二硫键的氨基酸。',
  ],
}
const rotations = {
  C158: [-120, -60],
  K356: [34, 23],
  B108: [120, -10],
  B109: [105, -70],
  B110: [-14, 17],
}

function angle(axis, label, value, limit) {
  return `<label><span>${label}</span>
    <input data-axis="${axis}" type="range" aria-label="${label}角度" min="-${limit}" max="${limit}"
      value="${value}" aria-valuetext="${value} 度">
    <span aria-hidden="true">${value}°</span></label>`
}

export function proteinPanel(key) {
  const shape = coordinates[key]
  if (!shape) return ''
  const [name, en, code, method, description] = proteins[key]
  const model = key === 'K356'
  const [yaw, pitch] = rotations[key]
  const bridgeText = shape.bridges.length ? ' 金线标示以二硫键相连的残基。' : ''
  const legend = shape.chains.length === 2 ? '绿、棕两条链' : '单链视图'
  const citation = model
    ? link(
        'https://alphafold.ebi.ac.uk/entry/P13087',
        'AlphaFold DB · AF-P13087-F1 v6',
      ) +
      ' · ' +
      link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')
    : link('https://www.rcsb.org/structure/' + code, 'PDB · ' + code)
  return `<details class="further foldout" data-macromolecule="${key}">
    <summary>转动蛋白质模型 · ${name} ${esc(en)}</summary>
    <figure class="chainPlate">
      <div class="chainLabel"><b>${method}</b><span>${legend}</span></div>
      <canvas width="840" height="588" role="img" aria-label="${esc(en)} 的蛋白质骨架，${method}，${legend}。${bridgeText}"></canvas>
      <figcaption>${description}</figcaption>
      <div class="foldAngles">${angle('yaw', '转向', yaw, 180)}${angle('pitch', '俯仰', pitch, 90)}</div>
      <div class="chainSources">${btn('resetFold', '回到原位', 'textbutton')}<span>${citation}</span></div>
    </figure>
    <p>按原始坐标中的 α 碳位置绘制骨架，未补画缺失的片段。${bridgeText}</p>
  </details>`
}

// Project C-alpha positions orthographically. Keep a single scale at all
// angles and paint from back to front, including inter-chain bridges.
function projection(shape, yaw, pitch) {
  const a = (yaw * Math.PI) / 180,
    b = (pitch * Math.PI) / 180
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b)
  const axes = [[], [], []]
  for (const chain of shape.chains) chain.forEach((v, i) => axes[i % 3].push(v))
  const mid = axes.map((axis) => (Math.min(...axis) + Math.max(...axis)) / 2)
  const points = axes[0].map((_, i) => {
    const [x, y, z] = axes.map((axis, j) => axis[i] - mid[j])
    const z1 = z * ca - x * sa
    return [x * ca + z * sa, y * cb - z1 * sb, z1 * cb + y * sb]
  })
  const scale = 276 / Math.max(...points.map((point) => Math.hypot(...point)))
  return points.map(([x, y, z]) => [
    420 + scale * x,
    294 - scale * y,
    scale * z,
  ])
}

const colors = [
  [12, 67, 53],
  [142, 56, 34],
  [169, 111, 16],
]

// Cubic interpolation passes through each measured alpha-carbon position.
// No segments are drawn across chains or missing stretches of the backbone.
function paths(points, shape) {
  const list = []
  function add(i, j, strand, path) {
    const depth = (points[i][2] + points[j][2]) / 2
    const width = strand === 2 ? 9 : points.length > 150 ? 13 : 17
    // Draw the paper edge a little further back. This separates crossings
    // while keeping consecutive sections of the same strand continuous.
    list.push({ path, depth: depth - 70, color: '#faf8ef', width: width + 3 })
    const fade = Math.max(0, Math.min(0.58, 0.22 - depth / 635))
    const tone = colors[strand].map((v) => Math.round(v + (243 - v) * fade))
    const color = 'rgb(' + tone.join(',') + ')'
    list.push({ path, depth, color, width })
  }
  let start = 0
  for (const [strand, chain] of shape.chains.entries()) {
    const end = start + chain.length / 3
    for (let i = start; i < end - 1; i++) {
      const prev = points[Math.max(i - 1, start)]
      const next = points[Math.min(i + 2, end - 1)]
      const [x, y] = points[i]
      const [u, v] = points[i + 1]
      const path = new Path2D()
      path.moveTo(x, y)
      path.bezierCurveTo(
        x + (u - prev[0]) / 6,
        y + (v - prev[1]) / 6,
        u - (next[0] - x) / 6,
        v - (next[1] - y) / 6,
        u,
        v,
      )
      add(i, i + 1, strand, path)
    }
    start = end
  }
  for (const [i, j] of shape.bridges) {
    const path = new Path2D()
    path.moveTo(points[i][0], points[i][1])
    path.lineTo(points[j][0], points[j][1])
    add(i, j, 2, path)
  }
  return list.sort((a, b) => a.depth - b.depth)
}

function draw(canvas, shape, yaw, pitch) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const points = projection(shape, yaw, pitch)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.lineCap = 'round'
  for (const { path, color, width } of paths(points, shape)) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(path)
  }
}

// The slider remains fully keyboard operable. Horizontal drags on the model
// are optional and do not consume vertical touch scrolling in the article.
export function spinFrom(event) {
  const canvas = event.target.closest('.chainPlate canvas')
  if (!canvas || !event.isPrimary || event.button !== 0) return
  const panel = canvas.closest('[data-macromolecule]')
  const input = panel.querySelector('[data-axis="yaw"]')
  const baseline = Number(input.value)
  const start = event.clientX
  const width = canvas.getBoundingClientRect().width
  const id = event.pointerId
  canvas.setPointerCapture(id)
  function spin(e) {
    if (e.pointerId !== id) return
    const yaw = baseline + Math.round((270 * (e.clientX - start)) / width)
    const next = ((((yaw + 180) % 360) + 360) % 360) - 180
    if (next !== Number(input.value)) {
      input.value = next
      updateProtein(panel)
    }
  }
  function end(e) {
    if (e.pointerId !== id) return
    canvas.removeEventListener('pointermove', spin)
    canvas.removeEventListener('lostpointercapture', end)
  }
  canvas.addEventListener('pointermove', spin)
  canvas.addEventListener('lostpointercapture', end)
}

export function updateProtein(panel, reset = false) {
  const key = panel.dataset.macromolecule
  const shape = coordinates[key]
  if (!shape) return
  const angles = Array.from(
    panel.querySelectorAll('input[data-axis]'),
    (el, i) => {
      if (reset) el.value = rotations[key][i]
      el.setAttribute('aria-valuetext', el.value + ' 度')
      el.nextElementSibling.textContent = el.value + '°'
      return Number(el.value)
    },
  )
  draw(panel.querySelector('canvas'), shape, ...angles)
}
