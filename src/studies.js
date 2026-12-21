import studyReferences from './folios/study-refs.json'
import focus from './folios/study-focus.txt?raw'
import rows from './folios/studies.txt?raw'
import {esc} from './ui'
import {specimenDrawing} from './specimen-drawing'

const byIngredient=new Map()
const selectedParts=new Map(focus.trim().split('\n')
  .filter(line=>line&&!line.startsWith('#')).map(line=>line.split(' ')))
// For these uncommon plants the fruit/seed comparison is supported at
// genus level only. Keep this visible even in the small thumbnail strip.
const genusComparisons=new Set(['C50','C198','C208','C272','C286','C307','C324'])
const captions={籽:'籽实',鲜:'鲜品',干:'干品',粉:'粉末',制:'加工',果:'果实',叶:'叶片',花:'花',部:'取材部位',源:'原料',芽:'幼芽',壳:'外壳',株:'原株',核:'果核',孢:'孢子'}
const propagation={接:'芽接',丛:'分蘖苗',篾:'侧芽',扦:'插枝',蔓:'茎段',肥:'插枝',压:'压条',茎:'根茎芽',插:'根插',胎:'胎生苗'}
for(const row of rows.trim().split('\n')){
  if(!row||row.startsWith('#'))continue
  const [id,...parts]=row.trim().split('|')
  if(!/^[A-Z]\d+$/.test(id)||byIngredient.has(id))throw Error('图版代号重复或缺失 '+id)
  byIngredient.set(id,parts.map(line=>{
    const [code,...text]=line.split(' ')
    const [role,shape,skin,inside]=code
    if(!captions[role]||!shape||!skin||text.length===0)throw Error('形态资料缺失 '+id)
    const name=(role==='芽'&&propagation[shape])||captions[role]
    const relative=genusComparisons.has(id)&&'籽核'.includes(role)
    const also=!relative&&selectedParts.get(id)?.includes(role)?'部':''
    return {role,also,name:relative?'同属对照':name,relative,shape,skin,inside,caption:text.join(' ')}
  }))
}
const studyKey=p=>p.medIndex!=null?'M'+p.medIndex:p.key
export const illustrations=p=>byIngredient.get(studyKey(p))||[]
export const references=p=>studyReferences[studyKey(p)]||[]
export function drawStudy(item,prefix,small=false) {
  const title=esc(item.name+'形态示意 · '+item.caption)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" ${small?'aria-hidden="true"':'role="img" aria-label="'+title+'"'}>${specimenDrawing(item,prefix,small)}</svg>`
}
