import relationships from './folios/materials.txt?raw'
import {volume, picture} from './folios'
import {btn,esc,icon} from './ui'

// A spice blend can include roots from one plant and fruit from another.
// Keep each photo, credit, common name and measurement on its own source plate.
const lines=relationships.trim().split('\n').filter(line=>line&&!line.startsWith('#'))
export const ingredients=new Map()
for(const line of lines){
 const [key,text,tokens]=line.split('|')
 const items=tokens.split(' ').map(token=>{
  const [,target,role,title]=token.match(/^([A-Z]\d+)(.)(.*)$/)
  const p=volume.get(target)
  if(!p||target===key)throw Error('请核对原料图版 '+token)
  return {p,role,name:title||p.name}
 })
 if(!volume.has(key)||ingredients.has(key)||!text||!items.length)throw Error('原料索引不完整 '+key)
 ingredients.set(key,{text,items})
}

export function materials(key,book){
 const group=ingredients.get(key)
 if(!group)return ''
 const heading=['L1','L6','L11','L15'].includes(key)?'同名与异名对照':'原料与制品对照'
 const choices=group.items.map(({p,role,name})=>{
  const photos=book[p.key].photos
  const slide=photos.findIndex(([,kind])=>kind===role)
  if(slide<0)throw Error('原料图版缺少指定部位 '+p.key+role)
  const [id,,caption]=photos[slide]
  return btn('material:'+p.key+':'+slide,
   `<img src="${picture(id)}" loading="lazy" alt=""><span>${esc(name)}${icon('ArrowRight',14)}</span>`,
   'materialEntry','查看'+name+' · '+caption)
 }).join('')
 return `<section class="essay pantryIndex">
   <h3>${heading}</h3><p>${esc(group.text)}</p>
   <div class="pantryItems">${choices}</div>
   ${btn('pantrySheet:'+key,'按形态看相关图版'+icon('ArrowRight',14),'openSources')}
 </section>`
}
