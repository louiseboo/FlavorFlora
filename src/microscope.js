import fields from './folios/micro-fields.json'

// Shared experimental plates have a subject-specific opening frame. The
// mixed powder is a blind-test figure, separate from the single ingredients.
const spices = new Set(['o6e44607caa1ea', 'oad31a5fb01b1b', 'o579364b66a581', 'o90bbd4c0bda26', 'o10643d65609c1'])
// Processing and source species are kept in the photograph caption.
// Isolated lily starch is distinct from whole powdered scales.
const powderFigures = new Set(['jmedmaripow', 'jmedrosefreeze', 'jmedhuoxflower', 'jmedguarsem', 'jmedmilkdry', 'jmedspudmicro', 'jmedspudsems', 'jmedfivestarch', 'jmedhoney', 'jmedginkad', 'jmedginkeg', 'jmedtealeaf', 'jmedtremella', 'jmedmorel', 'jmedstrawberry', 'jmedricestarch', 'jmedriceinside', 'jmedoatfraction', 'jmedricebran', 'w2552efc67a671'])
const kitchenSections = new Set([
  'jmedlumiapeel', 'jmedlumiacell', 'jmedstigseed',
  'jmedoldgram', 'jmedyellowcut', 'jmedlupcoats',
  'jmedrennetsem', 'jmedpralineme', 'jmedpralinetime', 'jmedbluegel',
  'jmedcocoapolar', 'jmedchocflour',
  'jmedfrysurface', 'jmedpastasem', 'jmedicein', 'jmedicecool',
  'jmedice3d', 'jmedcocoabutter', 'jmedchocolatect', 'jmedgumgel'
])
const blend = 'o93dea1fc14111'
export const historical = id => /^y190[24]p\d+$/.test(id)
export function microscopeRoles(id) {
  if (id.startsWith('q')) return {p:'微末',m:'微剖',b:'微剖',d:''}[id.at(-2)] || ''
  // Only the milled fractions are powders. The other panels show intact
  // leaves, stems or cut surfaces, even when the methods mention grinding.
  if (powderFigures.has(id) || /^jmedpurslane[c-g]$/.test(id)) return '微末'
  if (kitchenSections.has(id) || ['jmedrinda','jmedrindb','jmedricemicroa','jmedricemicrob','jmedmuffinsem','jmedhawthorn','jmedbransem','jmedbranwet','jmedoatcut'].includes(id) || id === 'jmednuts' || id === 'o869ac44db979d') return '微剖'
  if (id === 'ob50f613c0bff2') return '微剖'
  if (id === 'oc048f24a6a10d') return '微末'
  if (historical(id)) return '微谱'
  if (spices.has(id)) return '微单'
  if (id === blend) return '微混'
  return id.startsWith('km') || Object.hasOwn(fields, id) ? '微' : ''
}

export function microscopeFocus(id, subject) {
  return fields[id]?.[subject] || undefined
}

const sections = {
  micro: ['全部显微图', '从一粒种子的纹路，到一小撮粉里的细胞。点图查看部位与出处。放大倍数各不相同，大小请看原图比例尺。'],
  powderphoto: ['粉末实拍', '留意油滴、导管、淀粉粒和喷雾干燥后的小球。选「研究图版」中的外观或切面，回看研磨前的样子。药材样本供形态对照。'],
  tissue: ['组织切片', '对照种皮、叶脉或果皮的横切面。比例尺随图版变化，着色来自制片和观察方法。'],
  spicescope: ['香辛料', '同一项研究里的 14 种香辛料。打开姜黄，点「局部对照」，看看研磨后淀粉粒变成了什么样。'],
  blend: ['混合粉', '同一张混合粉显微照片，七处入口。试着找出芫荽的波纹纤维和绿豆蔻的石细胞。图中线索来自盲测观察，不能单凭形状鉴定配方。'],
  powders: ['1902 与 1904 图谱', '施奈德在 1902 年画下了粉末里的细胞。两年后，格里尼什和科林又出版了《植物粉末解剖图谱》。选一页，点「局部对照」并排看两处。图绘比例和当年的用名各有不同，历史用途不代表今天的食用许可。'],
}

export const isMicroscope = look => Object.hasOwn(sections, look)

export function microscopeIntro(look) {
  const links = Object.entries(sections).map(([key, [title]]) =>
    `<button data-act="switchLens:${key}" aria-pressed="${look === key}">${title}</button>`)
  return `<nav class="microGuide" aria-label="显微观察">
    <div>${links.join('')}</div>
    <p>${sections[look][1]}</p>
  </nav>`
}
