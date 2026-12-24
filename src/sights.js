import {microscopeRoles} from './microscope'
import {hasDetail} from './closeups'

// A single image can show several things. A credit still represents one
// picture, regardless of how many places lead to it. Fourth fields are
// explicit annotations of the picture, never inferred from the plant name.
export const shown = ([id, role, , also = '']) => role + also + microscopeRoles(id) + (hasDetail(id) ? '细' : '')

// Prefer the plate catalogued for this role. Preserve the order within a
// role, in particular for sources such as dried cilantro vs coriander fruit.
export function firstPlate(photos, roles, diagram = false, skip) {
  for (const secondary of [false, true]) {
    for (const role of roles) {
      const slide = photos.findIndex((photo, i) => !skip?.has(i) && photo[0].startsWith('v') === diagram &&
        (secondary ? shown(photo).slice(1).includes(role) : role === photo[1]))
      if (slide >= 0) return { slide, role }
    }
  }
}

const stops = [
  ['籽核', '籽实'], ['孢', '孢子'], ['芽', '芽苗'], ['株', '原株'], ['部', '取材'],
  ['叶', '茎叶'], ['花穗', '花'], ['果壳', '果实'],
  ['鲜', '鲜品'], ['干', '干品'], ['粉', '研磨'], ['制', '加工'], ['微', '显微']
]

// Within a folio the reader can return to one representative picture at
// each stage. Adjacent views use the arrows and the full contact sheet.
export function stopsFor(photos) {
  const links = []
  const represented = new Set()
  for (const [roles, name] of stops) {
    const landing = firstPlate(photos, roles, false, represented)
    if (!landing) continue
    const { slide, role } = landing
    represented.add(slide)
    links.push({ slide, role, name })
  }
  // Reserve the dedicated harvest photo before matching secondary leaf roles.
  const harvest = links.findIndex(item => item.name === '取材')
  if(harvest !== -1){
    const [item]=links.splice(harvest,1)
    const firstUse=links.findIndex(item=>['鲜品','干品','研磨','加工','显微'].includes(item.name))
    links.splice(firstUse<0?links.length:firstUse,0,item)
  }
  return links
}
