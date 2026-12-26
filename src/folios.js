import { printAttrs, frontPlates } from './print'
import {picturePath} from './picture-path.js'
import {partMatch, partTerms} from './part-names'
import {originGuide} from './origin-checks'
import {auditOverview} from './readings'
import {illustrations} from './studies'
import list from './folios/index.json'
import searchIndex from './folios/search.json'
import mainland from './folios/mainland.json'
import previous from './folios/previous.json'
import coverContext from './folios/cover-context.json'
import concordance from './folios/lookup.json'
import {byId,herbs,medOffset,norm,url} from './data'
import {esc,btn,icon} from './ui'

const {bySource,thumbnail,common,spices} = concordance
// Only fully mapped catalogues can validate old bookmarks before the data loads.
const fullyIndexed = new Set(['med','guide','food','local','composition'])
export function hasCatalogueKey(mark){
 const split=mark.indexOf('|')
 const tab=mark.slice(0,split)
 return split>0&&(!fullyIndexed.has(tab)||Object.hasOwn(bySource[tab],mark.slice(split+1)))
}
// Mainland composition entries are links only. Do not treat a classification
// name as a nutrient sample, or fetch the linked tables in the offline edition.
const usTopics=new Set(Object.values(bySource.food))
for(const [id,key] of Object.entries(bySource.composition))if(id.startsWith('F'))usTopics.add(key)
const shared=new Map(Object.entries(common))
const sampleNames=new Map()
for(const [key,items] of Object.entries(mainland)){
 sampleNames.set(key,items.map(([,name])=>name))
 if(usTopics.has(key))shared.set(key,[true,true,common[key]?.[2]??false])
}
export const mainlandLinks=key=>Object.hasOwn(mainland,key)?mainland[key]:[]
// Folio keys survive reordering. Classic plate numbers also remain the saved keys.
export const folios=list.map(([key,name,en,sci,family,alias,cover,count,groups,legacy,originalMed,parts,notes],offset)=>{
 const plate=legacy&&byId(legacy)
 const medIndex=originalMed==null?null:medOffset(originalMed)
 return {...plate,key,id:legacy||key,number:offset+1,name,en,sci,alias,family,cover,count,legacy,medIndex,originalMed,
   med:herbs[medIndex]?.name,group:groups[0],groups,parts,notes}
})
// Original catalogue fields stay searchable. Identification records have an
// explicit warning on every route and are left out of the random picker.
const seedWarnings = new Map([
 ['Alocasia cucullata','尖尾芋有毒，不可食用，避免接触汁液。误食后请立即就医。'],
 ['Alocasia macrorrhizos','海芋全株有毒，勿食，避免接触汁液。误食可能导致口咽肿胀和呼吸困难，请立即就医。'],
 ['Arum italicum','全株有毒，尤其注意鲜红果实。勿采食、尝味或触碰汁液，误食应立即就医。'],
 ['Arum maculatum','全株有毒，切勿采食。误食可能导致舌和咽喉肿胀，应立即就医。'],
 ['Agave lechuguilla','仅供植物辨识和地方名查考。不可食用、榨汁或以家畜资料推算人体安全量。'],
 ['Cardiospermum halicacabum','根、叶和种子有中毒风险。仅供辨识，请勿采食、榨油或尝味。'],
 ['Catha edulis','恰特草在中国属于受管制的精神药品。请勿购买、携带入境或食用。'],
 ['Citrullus colocynthis','药西瓜有毒，摄入可能引起严重胃肠道损伤。仅供辨识，切勿采尝、榨油或自行用药。'],
 ['Cucurbita foetidissima','野葫芦有中毒风险。请勿采食或榨油，不要通过尝味判断安全性。'],
 ['Echium plantagineum','植株含有毒性风险成分，请勿采食或自行榨油。海外成品规格不可作为中国准入依据。'],
 ['Furcraea foetida','万年麻只供辨认。请勿取汁、品尝或模仿龙舌兰加工方法。'],
 ['Senna occidentalis','全株有毒，尤以种子为甚。不可食用、泡饮或代替咖啡和决明子。若误食请立即就医。'],
 ['Simmondsia chinensis','霍霍巴种子、护肤用油和工业用蜡不能当作食用坚果或烹调油，不要口服。'],
 ['Strychnos cocculoides','马钱属有剧毒近缘种，本种的种子和树皮也有毒性报告。这里只介绍地方饮食史，切勿凭图采食、打汁或尝味。'],
 ['Triadica sebifera','乌桕有毒，种子和乳汁均须避开，不可采食或自行榨油。误食请及时就医。'],
 ['Caulophyllum thalictroides','根和种子有毒，切勿采食、煎服或泡饮。误食应及时就医。'],
 ['Euphorbia lagascae','全株不作食品。乳汁有毒、可刺激皮肤，勿采食或折枝接触汁液，种子和工业用油不可入口。'],
 ['Piper methysticum','有严重肝损伤和药物相互作用的风险。这里仅记录地方文化，切勿自行制作、尝饮或服用提取物。'],
 ['Lathyrus odoratus','观赏香豌豆的种子有毒。请勿采食，也请与食用豌豆分开放置。'],
 ['Ricinus communis','蓖麻子有毒，切勿采食或尝味。请勿让孩子捡拾、把玩种子。'],
 ['Joannesia princeps','种子有误食中毒记录。请勿采食、榨油或尝味。'],
 ['Lecythis minor','种子可富集硒，已有食后不适报告。仅供辨识，请勿采食或尝味。'],
])
export const seedWarning = sci => seedWarnings.get(sci)
// A crop-use index can list a forage, a wild relative or a research
// ingredient. Keep those records searchable and out of the random tasting pool.
const cropStudies = new Set([
 'Abelmoschus crinitus', 'Acorus gramineus', 'Actinoscirpus grossus', 'Adenophora pereskiifolia',
 'Allium canadense', 'Amorphophallus albus', 'Amorphophallus krausei', 'Amorphophallus muelleri',
 'Amorphophallus paeoniifolius', 'Amorphophallus yuloensis', 'Aponogeton distachyos', 'Arenga engleri',
 'Asparagus racemosus', 'Bistorta officinalis', 'Bolbostemma paniculatum', 'Bomarea edulis',
 'Bunium bulbocastanum', 'Butomus umbellatus', 'Canna glauca', 'Ceiba aesculifolia',
 'Coccinia abyssinica', 'Coleus barbatus', 'Commelina benghalensis', 'Cordyline fruticosa',
 'Cordyline pumilio', 'Corypha utan',
 'Arachis glabrata', 'Arachis pintoi', 'Dipogon lignosus', 'Lathyrus cicera',
 'Canavalia brasiliensis', 'Mucuna pruriens', 'Teramnus labialis',
 'Leucaena collinsii', 'Leucaena pallida', 'Leucaena trichandra',
 'Lupinus atlanticus', 'Vicia articulata', 'Vigna glabrescens', 'Vigna stipulacea',
 'Blighia sapida', 'Canavalia cathartica', 'Crambe hispanica', 'Dioon edule', 'Echinochloa crus-pavonis', 'Entada phaseoloides',
 'Gossypium herbaceum', 'Leersia hexandra', 'Leucaena pulverulenta', 'Pachira aquatica', 'Pachira glabra',
 'Sterculia foetida', 'Trichilia dregeana',
 'Archidendron bigeminum', 'Canavalia africana', 'Canavalia plagiosperma', 'Ceratozamia mexicana', 'Erisma japura', 'Leucaena confertiflora', 'Leucaena esculenta', 'Leucaena lanceolata', 'Lupinus tauris', 'Neltuma juliflora', 'Omphalea diandra',
 'Parkia nitida', 'Phaseolus polystachios', 'Phaseolus ritensis', 'Polygala butyracea', 'Theobroma microcarpum', 'Vicia graminea',
 'Abutilon theophrasti', 'Acalypha siamensis', 'Afraegle paniculata', 'Afrocarpus falcatus', 'Agave fourcroydes', 'Agave mapisaga', 'Agave vivipara', 'Astrocaryum standleyanum', 'Bauhinia purpurea', 'Camellia reticulata', 'Capraria biflora', 'Cuphea lanceolata', 'Helianthus maximiliani', 'Hesperis matronalis', 'Mentha × dalmatica', 'Opuntia maxima', 'Senna auriculata', 'Viburnum opulus', 'Attalea funifera', 'Chloranthus officinalis', 'Citrus × insitorum', 'Leptobalanus sclerophyllus', 'Mentha × carinthiaca', 'Physaria fendleri'
])
export function studyLabel(sci) {
 if (seedWarning(sci)) return '辨识档案 · 勿食'
 if (sci === 'Vicia ervilia') return '实验样品'
 return cropStudies.has(sci) ? '作物观察' : ''
}
export const canExplore = p => !studyLabel(p.sci)
export const volume=new Map(folios.map(p=>[p.key,p]))
const numbered=new Map(folios.map(p=>[p.id,p]))
export const savedPlate=id=>numbered.get(id)
export const folioFromPlate=id=>numbered.get(id)?.key
export const spiceCount=spices.length
const catalogSpices=new Set(spices)
export const otherSpiceCount=folios.filter(p=>!catalogSpices.has(p.key)&&p.groups.some(g=>g==='香辛料'||g==='香草')).length
export const citationCount=folios.reduce((total,p)=>total+p.count,0)
export const drawingCount=folios.reduce((total,p)=>total+illustrations(p).length,0)
export const nutrientTopics=new Set(['local','composition','food'].flatMap(t=>Object.values(bySource[t]))).size
export const sourceCount=Object.values(bySource).reduce((n,v)=>n+Object.keys(v).length,0)
export const matchesRecord=(key,tab,uid)=>volume.has(key)&&Object.hasOwn(bySource,tab)&&bySource[tab][uid]===key
// Only redirect previously published deep links when the original source
// identifier was deliberately reassigned to a more specific topic.
export function revisedTopic(key,tab,uid){
 const proposed=previous[key]?.[tab]?.[uid]
 return typeof proposed==='string'&&matchesRecord(proposed,tab,uid)?proposed:null
}
export function searchFields(p){
 const [names,chemical,aroma,part,compounds]=searchIndex.topics[p.key]
 return [names,...partTerms(p.key),...(sampleNames.get(p.key)||[]),part,aroma,chemical,...compounds.flatMap(k=>[k,searchIndex.compounds[k]])]
}
export const sourceUid=(tab,row)=>String(tab==='med'?row.name:row[0])
export function fromSource(tab,row){
 if(!row)return
 return volume.get(bySource[tab]?.[sourceUid(tab,row)])
}
export {picturePath}
export const picture=id=>url(picturePath(id))
export const sourcePhoto=(tab,row,p=fromSource(tab,row))=>p&&(thumbnail[tab]?.[sourceUid(tab,row)]||p.cover)
export const thumbHtml=id=>id?'<img loading="lazy" class="recordPhoto" alt="" src="'+picture(id)+'">':''
export const shelfPanel=p=>p.legacy?{type:'item',id:p.id}:{type:'folio',id:p.key}
export const plateLink=p=>{
 const entry=numbered.get(p.id)
 if(!entry)return ''
 return btn('folio:'+entry.key,'<span>形态图版与各地叫法</span><span>'+(entry.count+illustrations(entry).length)+' 幅 '+icon('ArrowRight',16)+'</span>','allViews')
}
export const sharedKey='中美对照'
export const markets=['中美都有记录','中国大陆与美国','台湾地区与美国','三地都有记录','大陆和美国都有成分表']
export function overlap(key,which=''){
 const record=shared.get(key)
 if(!record)return false
 if(which===markets[4])return sampleNames.has(key)
 const [,cn,tw]=record
 return which===markets[1]?cn:which===markets[2]?tw:which===markets[3]?cn&&tw:true
}
export const overlapCounts=markets.map(m=>folios.filter(p=>overlap(p.key,m)).length)
export function overlapInfo(which,names=false,canSwitch=true,query=''){
 return `<section class="regionIntro"><div><h3>同一种食材，各地叫什么？</h3><p>对照美国农业部的样本，看中国大陆和台湾地区怎样称呼同一种食材。同一图鉴主题只计一次，鲜干、生熟与不同部位分列。大陆记录含国标分类名和中国疾控中心的成分表链接，选择「大陆和美国都有成分表」可排除只有分类名的条目。</p>${canSwitch?`<button type="button" class="nameSwitch" data-act="regionNames" aria-pressed="${!!names}">地区名称表 ${icon(names?'Check':'ArrowRight',16)}</button>`:''}</div><div class="regionButtons">${markets.map((m,i)=>`<button class="cat" data-act="market:${i}" aria-pressed="${m===(which||markets[0])}">${m} <b>${overlapCounts[i]}</b></button>`).join('')}</div>${originGuide(volume,query)}${auditOverview()}</section>`
}
// Limit the alternate lookup to names. Matching e.g. "garlic" inside a recipe must
// not turn the recipe into a garlic specimen.
const nameIndex=new Map()
for(const p of folios){
 for(const name of [p.name,p.en,p.sci,...p.alias.split(' '),...(sampleNames.get(p.key)||[])]){
  if(!name||(!/[\u3400-\u9fff]/.test(name)&&name!==p.en&&name!==p.sci))continue
  const q=norm(name)
  if(!nameIndex.has(q))nameIndex.set(q,new Set())
  nameIndex.get(q).add(p.key)
 }
}
export function regionalMatches(tab,term){
 if(!['food','local','cn','composition','forms'].includes(tab))return
 return nameIndex.get(norm(term))
}
export function sampleCard(p,lazy,query){
 const match=partMatch(p.key,query)
 if(!match || norm(p.name)===norm(query))return ''
 const id=match.images[0]
 const region=match.source?.startsWith('food/')?'美国成分表':match.source?.startsWith('local/')?'台湾地区成分表':'形态对照'
 const action=match.source?'openSample:'+p.key+':'+match.source.replace('/',':'):'openPart:'+p.key+':'+id
 return `<button type="button" class="opencard expandedCard" data-act="${action}">
   <span class="art"><img ${lazy?'loading="lazy"':''} alt="" ${printAttrs(id)} src="${picture(id)}"></span>
   <span class="cardId"><span>${String(p.number).padStart(2,'0')}</span>${region}</span>
   <span class="cardtext"><strong>${esc(match.title)}</strong><span class="en" lang="en">${esc(match.original || p.en || p.sci)}</span></span>
   <span class="tags"><span>${esc(p.name)} · 同一详卡</span></span>
 </button>`
}
export function cardBody(p,lazy,medicine=false){
 const med=medicine&&p.med
 const attr=med?'quick:med:'+p.medIndex:'folio:'+p.key
 const title=med||p.name
 // A sauce may be illustrated with a raw ingredient or a related dish.
 // Keep the qualifier next to the image and tied to that particular photo.
 const context=frontPlates[p.key]||coverContext[p.key]
 const photo=frontPlates[p.key]?.[0]||p.cover
 const caption=context?.[0]===photo?`<span class="coverContext">${esc(context[1])}</span>`:''
 const species=p.en||p.sci
 const sub=studyLabel(p.sci)||p.family||p.groups.find(n=>n!=='药食同源')||p.group
 const labels=p.notes.length?p.notes:p.parts.slice(0,3)
 const line=labels.length?labels:[(p.count+illustrations(p).length)+' 幅图版']
 return `<button type="button" class="opencard expandedCard" data-act="${attr}" ${photo!==p.cover?`data-image-key="${photo}"`:''} title="查看${esc(title)}">
   <span class="art"><img ${lazy?'loading="lazy"':''} alt="" ${printAttrs(photo)} src="${picture(photo)}">${caption}</span>
   <span class="cardId"><span>${String(p.number).padStart(2,'0')}</span>${esc(sub)}</span>
   <span class="cardtext"><strong>${esc(title)}</strong>${p.en&&p.sci?`<i class="localLatin" lang="la">${esc(p.sci)}</i>`:""}${species?`<span class="en" lang="${p.en?'en':'la'}">${esc(species)}</span>`:''}</span>
   <span class="tags">${line.map(n=>'<span>'+esc(n)+'</span>').join('')}</span>
 </button>`
}
