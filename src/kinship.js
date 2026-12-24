import nameNotes from './folios/names.txt?raw'
import notes from './folios/kinship.txt?raw'
import { volume, picture } from './folios'
import { esc, btn, icon } from './ui'

// Exact matches of the scientific name printed on a plate, including cases
// where that taxon is only an example for a product with several origins.
// Neither vernacular names nor shared ingredients imply taxonomic identity.
const byName = new Map()
for (const p of volume.values()) {
  if (!p.sci) continue
  if (!byName.has(p.sci)) byName.set(p.sci, [])
  byName.get(p.sci).push(p)
}
const families = new Map()
for (const line of notes.trim().split('\n')) {
  if (!line || line.startsWith('#')) continue
  const [key, title, note] = line.split('|')
  const name = volume.get(key)?.sci
  if (!name || families.has(name) || !title || !note || byName.get(name).length < 2)
    throw new Error('核对来源对照 ' + key)
  families.set(name, { key, title, note, subjects: byName.get(name) })
}
export const originText=p=>families.get(p.sci)
export function peerPlates(p) {
  return families.get(p.sci)?.subjects.filter(other => other !== p) || []
}
export function sameOrigin(p, book) {
  const family = families.get(p.sci)
  if (!family) return ''
  const items = peerPlates(p).map(other => {
    const part = book[other.key].part
    return btn('folio:' + other.key, `<img loading="lazy" alt="" width="74" height="68" src="${picture(other.cover)}">
       <span><b>${esc(other.name)}</b><small>${esc(part)}</small></span>${icon('ArrowRight',16)}`,
      'originPlate')
  })
  const rest = items.length > 3 ? `<details><summary>另看 ${items.length-3} 张图版</summary>${items.slice(3).join('')}</details>` : ''
  return `<section class="essay originGroup">
    <div class="originLine"><span>同源食材</span> <em lang="la">${esc(p.sci)}</em></div>
    <h3>${esc(family.title)}</h3><p>${esc(family.note)}</p>
    <div class="originList">${items.slice(0,3).join('')}${rest}</div>
    <p class="originNote">按图版列举的学名关联。品种、取材部位和适用范围请逐项核对。</p>
  </section>`
}

// An English trade name may point to several species or parts.
// These groups are editorial comparisons. They never join source records.
export const nameNotesByKey=new Map()
for(const line of nameNotes.trim().split('\n')){
  const [keys,name,title,body]=line.split('|')
  const topics=keys.split(' ').map(key=>volume.get(key))
  if(!name||!title||!body||topics.length<2||topics.some(p=>!p))throw new Error('核对同名对照 '+keys)
  for(const p of topics){
    if(nameNotesByKey.has(p.key))throw new Error('重复的辨名注 '+p.key)
    nameNotesByKey.set(p.key,{name,title,body,topics})
  }
}
export function nameContrast(p,book){
  const note=nameNotesByKey.get(p.key)
  if(!note)return ''
  const peers=note.topics.filter(t=>t!==p).map(t=>btn('folio:'+t.key,`<img loading="lazy" alt="" width="74" height="68" src="${picture(t.cover)}">
    <span><b>${esc(t.name)}</b><small>${t.sci?'<i lang="la">'+esc(t.sci)+'</i> · ':''}${esc(book[t.key].part)}</small></span>${icon('ArrowRight',16)}`,'originPlate'))
  return `<section class="essay originGroup nameContrast">
    <div class="originLine"><span>辨名</span> <span>${esc(note.name)}</span></div>
    <h3>${esc(note.title)}</h3><p>${esc(note.body)}</p>
    <div class="originList">${peers.join('')}</div>
  </section>`
}
