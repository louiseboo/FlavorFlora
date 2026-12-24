// Image roles describe what a plate shows. The parts list describes what the
// source text records as being used. They are intentionally independent.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { sequences } from '../src/seed-stories.js'

const load = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const rows = load('src/folios/index.json')
const dossiers = load('public/data/dossiers.json')
const credits = load('public/data/plateCredits.json')
const context = load('src/folios/cover-context.json')
const partSets = {
  underground:
    '根 根部 根茎 根皮 成熟根 根块 块茎 块根 球茎 鳞茎 地下茎 地下块茎 地下根茎 肉质根 贮藏根 根状茎 鳞片 膨大根',
  stem: '芽 芽苗 幼芽 新芽 嫩芽 芽尖 茎 嫩茎 花薹 嫩梢 嫩枝 叶柄 茎叶 叶鞘 叶基 茎汁 嫩荚茎 嫩笋 笋 茎髓',
  leaves: '叶 叶片 鲜叶 嫩叶 叶柄 叶鞘 茎叶 叶芽 干叶 叶基 嫩茎叶',
  blossoms: '花 花瓣 花蕾 花序 花萼 花苞 花冠 花序汁 未开花蕾 柱头 雌蕊 雄蕊 花粉',
  rind: '果实 果肉 果皮 果浆 果汁 果干 果 瘦果 果荚 荚果 果瓤 嫩荚 豆荚 熟果 青果 鲜果 外果皮 果托 花托 嫩果 成熟荚果 成熟果实 成熟果 假果 果序 果壳 果肉和果皮 聚花果 粉质果肉',
  grain:
    '种子 种仁 核仁 种皮 颖果 谷粒 籽粒 籽 坚果 果仁 果内种子 嫩籽 种胚 种子油 种仁油 果仁油 核桃仁 种脂 成熟种子 麸皮 籽仁 假种皮 子叶 种实 籽油 胚 地下豆粒',
  bark: '树皮 树液 皮 茎皮 内皮 木材 枝皮 心材 树胶 树脂 树干 枝条',
}
const partsByName = new Map()
for (const [id, list] of Object.entries(partSets))
  for (const word of list.split(' ')) {
    if (!partsByName.has(word)) partsByName.set(word, [])
    partsByName.get(word).push(id)
  }
// Reviewed additions for concise records that only had a prose "part" field.
const more = {
  underground:
    'C11 C16 C149 C177 C268 M100 G34 G146 K234 K407 R145 R146 R155 R168 R169 S46 S48 S58 S179 T10 T62 T95 B1919',
  stem: 'C5 C12 C154 C170 C213 C215 C219 C233 M94 M95 G121 K228 R76 R77 R85 R103 R170 R171 R173 S109 S110 S169 S172 T64 T69 T73 T77 T127',
  leaves:
    'C5 C12 C14 C32 C48 C170 C179 C199 C213 C215 C292 C295 C324 G121 X16 X41 X51 X129 X159 X171 N3 R75 R77 R78 R95 R108 S38 S168 S169 S170 S171 T73 T75 T127 T128',
  blossoms: 'C35 C47 C134 C145 C182 C183 C188 C223 C256 M73 G144 X159 R118 R179',
  rind: 'C36 C52 C55 C197 C79 C199 C216 C229 C231 C287 M53 K197 S2 K141 K158 K203 K204 K349 K350 K356 R118 R119 R124 R125 R196 R197 R204 R208 R214 R215 S9 S13 S17 S19 S20 S22 S23 T4 T5 T6 T7 T72 T85 T89 B1470 B1686 B1888',
  grain:
    'C151 M62 M34 K141 X208 R52 R241 S13 S60 S67 S68 S69 S71 S75 S76 S77 S78 S79 S80 S105 S107 S112 S113 S114 S115 S175 S178 T4 T55 T56 T96 T99 T128 T133 T142 T145 B79 B214 B357 B1194 B1195 B1196 B1202 B1214 B1217 B1256 B1265',
  bark: 'C25 C200 C212 C219 C300 K266 X232 X233 X234 S159',
}
const extra = Object.fromEntries(Object.entries(more).map(([id, keys]) => [id, new Set(keys.split(' '))]))
const growth = [
  ['seed', '籽核'],
  ['sprout', '芽'],
  ['plant', '株田'],
  ['leaf', '叶'],
  ['flower', '花穗'],
  ['fruit', '果壳'],
]
const later = [
  ['harvest', '部'],
  ['fresh', '鲜'],
  ['dry', '干'],
  ['powder', '粉'],
  ['prep', '制'],
  ['use', '用'],
]
const isStudy =
  /标本|种检|种实检测|切面显微|透照|X 射线|四唑|染色|显微|断层|历史图|对比图|示意图|原图标作|历史绘/
const unclear =
  /近缘|近似种|未定种|替代图|示例品种|品种未定|示例原料|另一种植物|混合样本|非本种|仅示意|配图示例|代示|只作参照/
const alert =
  /辨认|识别|辨识|有毒|毒性|致敏|不可食用|不食用|非食用|安全研究|工业用|实验配方|研究样品|历史资料/
export function makeIndex() {
  const result = {}
  const keys = new Set(rows.map((row) => row[0]))
  for (const list of Object.values(extra)) for (const key of list) assert.ok(keys.has(key), key)
  for (const [key, , , sci, , , cover, , groups, legacy, medicine, parts] of rows) {
    const entry = dossiers[key]
    const fungus =
      groups.includes('菌藻') || parts.some((t) => ['菌体', '制曲菌种', '子实体', '藻体'].includes(t))
    const plant = Boolean(sci) && !fungus && !parts.includes('混合物')
    const concern = Boolean(entry.risk || entry.caution || alert.test(entry.part))
    const selected = sequences[key]
    const used = new Set()
    const stages = []
    function put(stage, id) {
      assert.ok(!used.has(id) && credits[id] && entry.photos.some((row) => row[0] === id), key + '/' + id)
      assert.ok(!stages.some(([s]) => s === stage), key + '/' + stage)
      stages.push([stage, id])
      used.add(id)
    }
    if (selected) {
      for (const [stage, id] of selected) put(stage, id)
    } else {
      const options = plant
        ? growth
        : fungus
          ? [
              ['spore', '孢'],
              ['source', '源株'],
            ]
          : [['source', '源']]
      const excluded = (photo) =>
        photo[0].startsWith('v') || unclear.test(photo[2]) || context[key]?.[0] === photo[0]
      const rank = ([id, role, caption], roles) =>
        (roles.includes(role) ? 0 : 10) +
        (isStudy.test(caption) ? 3 : 0) +
        (id.startsWith('h') ? 2 : 0) +
        (id.startsWith('q') ? 3 : 0)
      const choose = (phase, roles) => {
        const matches = entry.photos
          .filter(([id, role, caption, other = ''], i) => {
            if (used.has(id) || excluded(entry.photos[i])) return false
            if (phase === 'seed' && /果肉粉|种子油|种仁粉|皮粉|籽粉|榨油|成分图|压榨/.test(caption))
              return false
            return [...roles].some((r) => role === r || (other.includes(r) && !'粉制用'.includes(role)))
          })
          .sort((a, b) => rank(a, roles) - rank(b, roles))
        if (matches.length) put(phase, matches[0][0])
      }
      for (const [phase, roles] of options) choose(phase, roles)
      // Do not displace the only fresh/dry photo with a generic "part" label.
      for (const [phase, roles] of later.slice(1)) choose(phase, roles)
      const at = stages.findIndex(([phase]) => later.some(([id]) => id === phase))
      const before = stages.length
      choose(...later[0])
      if (at >= 0 && stages.length > before) stages.splice(at, 0, stages.pop())
      // A reference drawing or second photograph can still be compared without
      // inventing a life stage, especially for composite and fermented foods.
      if (stages.length < 2) choose('plate', '图')
      if (!stages.length) put('plate', cover)
      if (stages.length === 1) {
        const other = entry.photos.filter((row) => !used.has(row[0]))
        const next = other.find((row) => !excluded(row)) || other[0]
        if (next) put(next[0].startsWith('v') ? 'diagram' : 'other', next[0])
      }
    }
    const partIds = new Set()
    if (
      plant &&
      (!concern || ((legacy || medicine != null) && !entry.caution && !alert.test(entry.part)))
    ) {
      for (const term of parts) for (const id of partsByName.get(term) || []) partIds.add(id)
      for (const [id, keys] of Object.entries(extra)) if (keys.has(key)) partIds.add(id)
    }
    result[key] = [stages, [...partIds], plant ? 1 : fungus ? 2 : 0, Number(concern)]
  }
  return result
}
const file = 'src/folios/growth.json'
const output = JSON.stringify(makeIndex()) + '\n'
if (process.argv.includes('--check'))
  assert.equal(
    fs.readFileSync(file, 'utf8') === output,
    true,
    'Regenerate with node scripts/plant-index.mjs',
  )
else fs.writeFileSync(file, output)
