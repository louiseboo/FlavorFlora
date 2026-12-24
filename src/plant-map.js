import growth from './folios/growth.json'
import { sequences } from './seed-stories'
import { esc, icon } from './ui'
import { picture, studyLabel, volume } from './folios'
import { printAttrs } from './print'

export const taking = {
  underground: '根与地下茎',
  stem: '茎与芽',
  leaves: '叶',
  blossoms: '花',
  rind: '果实与皮',
  grain: '籽与仁',
  bark: '树皮与树液',
}
export const partName = (id) => (Object.hasOwn(taking, id) ? taking[id] : '')
export const belongs = (p, id) => !id || (!studyLabel(p.sci) && growth[p.key]?.[1].includes(id))
export const pathsFor = (key) => growth[key]?.[0] || []
export const curated = (key) => Object.hasOwn(sequences, key)
export const warned = (key) => Boolean(growth[key]?.[3])
export const organism = (key) => growth[key]?.[2]
export const pathName = (key) => {
  const type = organism(key)
  if (pathsFor(key).every(([stage]) => ['other', 'plate', 'diagram'].includes(stage))) return '图版对照'
  if (!type) return '原料与制品'
  if (type === 2) return '菌藻形态'
  return pathsFor(key)[0]?.[0] === 'seed' ? '从籽看起' : '生长与取用'
}
export const pageTitles = {
  seed: '籽与核',
  sprout: '芽与幼苗',
  plant: '原株',
  leaf: '茎叶',
  flower: '花与花序',
  fruit: '果实',
  origin: '繁殖材料',
  spore: '孢子',
  source: '来源',
  harvest: '取用部位',
  fresh: '鲜品',
  dry: '干品',
  whole: '整粒',
  prep: '加工',
  cut: '切面',
  powder: '研磨',
  use: '应用',
  plate: '参考图版',
  other: '对照图版',
  diagram: '形态示意',
}
export const isGrowing = (stage) =>
  ['seed', 'origin', 'spore', 'sprout', 'plant', 'leaf', 'flower', 'fruit', 'source'].includes(stage)
export function steps(key) {
  return pathsFor(key).map(([stage, id]) => {
    const details = sequences[key]?.find((row) => row[0] === stage)
    return {
      stage,
      id,
      title: details?.[2] || pageTitles[stage],
      note: details?.[3],
      growing: isGrowing(stage),
    }
  })
}
export function addressFor(key, stage = '') {
  return '#plant/' + key + (stage ? '/' + stage : '')
}
export function trailLink(key, preview = false) {
  const list = pathsFor(key)
  if (list.length < 2) return ''
  const id = list[0][1]
  const first = sequences[key]?.[0]?.[2]
  const title = first ? '从' + first + '看起' : pathName(key)
  const thumb = preview
    ? `<img alt="" loading="lazy" width="39" height="33" src="${picture(id)}" ${printAttrs(id)}>`
    : ''
  const count = `${list.length} 幅`
  return `<a class="trailLink" href="${addressFor(key)}" data-act="plant:${key}" aria-label="${esc(volume.get(key).name)}，${title}，${count}">${thumb}<span>${title}</span><small>${count}</small>${icon('MoveRight', 18)}</a>`
}
