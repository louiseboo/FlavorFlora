import {powderStudy} from './powder'
import { surveyChart } from './sodium-range'
import { waterLine } from './moisture'
import { isExtract, gumNote, sampleState } from './sample-basis'
import {blendSheet,blendJump} from './blends'
import sampleCaptions from './folios/sample-captions.json'
import {historical,microscopeRoles} from './microscope'
import {sampleNote,sampleReviews} from './origin-checks'
import {researchPlates} from './research-plates'
import {portionGuide} from './portion-guide'
import {sampleChemistry} from './sample-chemistry'
import {proteinPanel} from './proteins'
import {sectionButton,sectionChapter} from './sections'
import {nutletJump,nutletEntry} from './nutlets'
import {seedDimensions,lotSiblings} from './seed-size'
import {stopsFor} from './sights'
import {formSheet,linkedPlates} from './form-sheet'
import {detailImage,detailKeys,detailFor,hasDetail} from './closeups'
import {compareMeasurements,usWords,sampleTerms} from './readings'
import {sameOrigin,peerPlates,nameContrast,nameNotesByKey} from './kinship'
import {materials} from './materials'
import {sourceLayers, sourcePlates} from './source-plates'
import aromaIndex from './folios/related-aromas.json'
import retiredImages from './folios/retired-images.json'
import {herbarium,specimenModel} from './herbarium'
import {volume,picture,sourcePhoto,sourceUid,mainlandLinks,seedWarning,studyLabel} from './folios'
import {byId,herbs,norm} from './data'
import {icon,btn,link,esc} from './ui'
import {seedPanel} from './biology'
import {allMolecules} from './molecule'
import {folioStructures,plantAssays} from './chemistry'
import {shareLink} from './edition'
import {comparisonDeck,choosePair,comparePage,observationLink} from './shape-room'
import {illustrations,drawStudy} from './studies'

let book,registry,chemistry,constituents
export const ready=()=>!!book
export const samplesOf=key=>book?.[key]?.samples
export const galleryOf=key=>book?.[key]?.photos
export async function loadFolios(load){
 if(book)return
 const loaded=await Promise.all(['dossiers','plateCredits','phytochem','constituents'].map(load))
 ;[book,registry,chemistry,constituents]=loaded
}
const fmt=n=>String(n).padStart(2,'0')
export const labels={剖:'组织切片',末:'粉末显微',微:'显微镜',谱:'粉末图谱',单:'单品显微',混:'混合粉',细:'局部放大',层:'CT 断层',部:'取用部位',株:'原株',花:'花与花序',叶:'茎叶',穗:'穗',籽:'种子与果',果:'果实',鲜:'鲜品',干:'干品',粉:'粉与碎粒',制:'加工',用:'应用',源:'原料',图:'图版',芽:'芽苗',核:'果核',孢:'孢子',田:'生境',壳:'果皮与壳'}
const origin={world:'物种与分布',crops:'作物用途',guide:'厨房笔记',codex:'国际分类',sea:'水产名录',gb:'食品添加剂国标',notices:'原料公告',forms:'食物分类',additives:'辅料索引'}
const sources={cn:'中国大陆 · 分类名称',local:'台湾地区 · 食品成分',food:'美国 · USDA 历史库',us:'美国 · USDA 基础库',jp:'日本 · 食品成分'}
const regions=['cn','local','food','us','jp']
const region=([t,u])=>t==='composition'?u[0]==='F'?'us':'jp':t
const caution={
 whelk:'部分峨螺的唾液腺含有四甲基铵，普通烹煮不能去毒，还可能进入肉和汤汁。请勿自行采集、处理或试吃。',
 mudSnail:'部分海域的泥螺曾检出麻痹性贝类毒素。请关注产地风险通告，不采食来源不明的螺类，也不要生食。食用后若出现口唇麻木等不适，应尽快就医并告知饮食史。',
 snail:'生食或食用未熟的螺肉有感染寄生虫的风险。成分表的「生」指检测时的样品状态。',
 husk:'中国大陆公告的使用范围不包括婴幼儿食品。子壳吸水后会膨胀，勿直接干吞，应按产品标示配足量水。吞咽困难或对车前子过敏者勿食。',
 sting:'这种鱼的硬棘可能造成毒刺伤。请勿徒手接触或自行处理，样本仅供识别和资料对照。',
 ciguatera:'部分热带海域的这类鱼有雪卡毒素中毒记录。外观、气味和肉质无法辨毒，高温烹煮也不能可靠破坏毒素。请勿自行采食。',
 oilfish:'这种鱼的脂质含有难以消化的蜡酯，食用后可能排油、腹泻。请勿当作鳕鱼食用。这里只记录物种、样本与风险。',
 finRecord:'本页保留美国旧样本作饮食史资料，原表没有说明鲨鱼物种和来源。请关注鲨鱼保育，仿翅示例与原样品分开阅读。',
 fishArchive:'原始鱼类资料注明有毒性。这里只记录名称、形态和样本数据，请勿据此采捕、食用或试味。',
 puffer:'河鲀有致命中毒风险，普通烹调不能可靠去毒。请勿自行鉴别、加工或试吃。成分表收录样本不代表中国大陆允许经营。',
 apricotDrink:'未处理的苦杏仁有中毒风险。请勿凭图采食、试尝或自制饮料。食品标签上的原料名称和来源请分开核对。',
 soymeal:'食用大豆粕和饲用原料应分开。成分表里的生样只作数据对照，不表示可以直接食用。',
 locust:'洋槐花来自刺槐。食药目录里的槐花和槐米另有图版。刺槐的叶、树皮和种子有毒性风险，请勿据图采食。',
 energy:'能量饮料可能含较多咖啡因，不适合儿童和青少年。一罐的摄入量还取决于容量。',
 alcohol:'仅作食品文化和原表样本对照。儿童青少年、孕妇和乳母不应饮酒。',
 mercury:'美国 FDA 与 EPA 的鱼类消费建议将此类鱼列入高汞组，建议备孕、孕期及哺乳期人群和儿童避免食用。见下方资料。',
 botanical:'仅供核对植物基原和历史资料，请勿据图采集、试吃或添加。',
 protected:'蒙古口蘑列入中国国家二级重点保护野生植物名录。请勿采挖。市售白蘑菇的名称见下方对照。',
 poison:'有毒性风险。成分表保留原始样本名称，仅供辨名，请勿据图采集、加工或试吃。',
 tigerFrog:'虎纹蛙是中国国家二级重点保护野生动物。勿捕捉或食用野生个体。其他地区的成分表不能作为来源、许可或食用合规的凭证。',
 wildgame:'仅收录各地原始名称。中国大陆《野生动物保护法》第三十一条禁止食用陆生野生动物。',
 bracken:'蕨菜含原蕨苷，存在潜在致癌风险。请查阅食物安全中心的风险说明，勿凭图采食。',
 hijiki:'羊栖菜可能含有较高水平的无机砷。香港食物安全中心建议避免食用，详见下方资料。',
 forbidden:'中国大陆禁止采集、收购、加工、销售和出口发菜。仅作历史名录与生态资料对照。',
 conflict:'这条记录的中英文或俗名指向不同原料。保留原始名称与测定值，图版用于辨名，不把数据归到任何一种植物。',
 names:'这个名称可能指不同原料。请结合品种、产地和部位核对。',
 class:'这是一个商品类别或通名。配图仅示例，不能单凭名称认定具体物种。',
 archive:'仅作境外名录与植物学对照，请勿据此采食或添加。',
 animalArchive:'仅供核对动物名称与原始资料。历史记录不代表当地现行许可，请勿据此猎捕或食用野生动物。',
 babyFood:'美国历史产品样本。细泥型和带颗粒型描述原表质地，不代表适用月龄。图版只作原料和同类制品对照，不能据此选择产品或安排喂养。',
 babyJuice:'美国历史产品样本，仅供核对原表。美国疾控中心提醒，未满一岁的婴儿不应饮用果汁或蔬菜汁。图版展示同类制品。',
 babyCereal:'美国历史产品样本，不能用来调配或安排喂养。美国疾控中心提醒，未满一岁不要喂蜂蜜或把牛奶当饮品。图版展示原料和同类制品。',
 rehydration:'历史成分样本，不能据此自行配制、选用或确定补液量。照片仅作包装对照，具体请咨询医务人员。',
 infant:'仅供阅读成分表，不用于选择产品、调配或确定喂养量。请留意原表中的样品状态和计量单位。',
 supplement:'仅作历史样本和配料对照，不作为疾病饮食、产品选择或用量建议。'
}
// Only name a medium when the catalogue, the credit or the caption identifies it.
// A digitised herbarium sheet and a photo of a standing plant serve different purposes.
export function medium(id,caption=''){
 const [title,,,,url]=registry[id]
 const context=caption+' '+title
 if(id.startsWith('tw'))return '药材对照图'
 if(id.startsWith('q'))return {m:'组织切面显微图',p:'粉末显微图',d:'干样图版',b:'标本与组织显微图'}[id.at(-2)]
 if(historical(id))return '显微图绘 · ' + id.slice(1,5)
 if(title.includes('Icones Plantarum Asiaticarum'))return '历史图绘'
 if(title.startsWith('CT · '))return 'X 射线断层'
 if(id.startsWith('kg'))return '种实萌发图'
 if(id.startsWith('kt'))return '四唑染色图'
 if(id.startsWith('ks'))return '单粒种实图'
 if(id.startsWith('km'))return '种实显微图'
 if(id.startsWith('kx'))return '种实 X 光图'
 if(title.startsWith('DR · '))return 'X 射线透照'
 if(id.startsWith('v'))return '形态示意'
 if(id.startsWith('s'))return '种检样本'
 if(/HMS Challenger \(1880\)| · 1867 · 1992-0035/.test(title))return '历史图绘'
 if(id.startsWith('jmed'))return microscopeRoles(id)?'论文显微图':'论文图'
 if(id.startsWith('o')&&microscopeRoles(id))return '论文显微图'
 if(id.startsWith('o'))return '论文图'
 if(id.startsWith('h')||/馆藏标本|腊叶标本|标本馆藏|植物标本|[Hh]erbarium .*sheet/.test(context))return '馆藏标本'
 if(/植物名实图考|历史图像|早期图版|[Kk]öhler|EB1911 Fruit|Pomological Watercolor|illustration|botanical plate|[Ff]lora von [Dd]eutschland/.test(context))return '历史图绘'
 if(/结构式|分子结构|结构对照|结构示例|示意结构|分子模型|chemical structure|skeletal formula/i.test(context))return '结构图'
 if(/示意图|绘制|线描|插图|植物图版|绘图/.test(caption))return '图绘'
 if(id.startsWith('i')||url.includes('inaturalist.org/photos/'))return '观察实拍'
 if(id.startsWith('g'))return '观察记录'
 if(/^[dz]/.test(id))return '样品实拍'
 if(/显微|电镜/.test(caption))return '显微图'
 if(/^[pwb]/.test(id)&&/对照|未定种|示例/.test(caption))return '对照图'
 return '资料图'
}
export function creditLine(id){
 const [title,author,license,licenseUrl,source]=registry[id]
 return `<span class="proofLine">${link(source,title)} · ${esc(author)} · ${link(licenseUrl,license)} · ${id.startsWith('tw')?link('https://www.mohw.gov.tw/www/cp-81-155-1.html','原机构开放声明')+' · 原图转 WebP，保留图内刻度。仅比对形态，不作食用或加工指引。':id.startsWith('q')?link('https://www.nricm.edu.tw/p/412-1000-340.php?Lang=zh-tw','原机构开放声明')+' · 原页转 WebP，保留比例尺与水印。局部为站内放大。':title.startsWith('CT · ')?'选层、调整灰阶、转 WebP':title.includes('HMS Challenger (1880)')?'旋转至正向、缩放转 WebP':'缩放转 WebP'}</span>`
}
function step(key,pos,dir,zoom=false){
 const n=book[key].photos.length
 if(n===1)return ''
 const target=(pos+dir+n)%n
 return btn((zoom?'expandView:':'view:')+key+':'+target,icon(dir===1?'ChevronRight':'ChevronLeft',19),'viewArrow',dir===1?'下一幅':'上一幅')
}
export function enlarge(key,pos){
 const p=volume.get(key),photos=book[key].photos
 const i=(pos+photos.length)%photos.length
 const [id,,caption]=photos[i]
 return `<div class="zoomview">${step(key,i,-1,true)}${detailImage(id,picture(id),caption)}${step(key,i,1,true)}</div>
 ${detailKeys(id,key)}<div class="enlargedFooter"><strong id="zoomTitle">${esc(p.name)} · ${medium(id,caption)} · ${esc(caption)}</strong> <span class="plateNumber">${i+1} / ${photos.length}</span>${seedDimensions(id)}${creditLine(id)}</div>`
}
export function createStudy(key,start=0){
 const d=book[key]
 const deck=comparisonDeck(key,d.photos,labels,medium)
 const selected=choosePair(deck,start)
 if(selected)return {deck,selected,p:volume.get(key),focus:1,solo:null,part:d.part}
}
export function studyPage(state){
 return comparePage(state,creditLine)
}
// Stable credit IDs survive changes in the number or order of plates.
export function findImage(key,id){
 // Two archives may distribute the same photograph. Only follow a previous
 // identifier when its replacement is actually present in this folio.
 const target=Object.hasOwn(retiredImages,id)?retiredImages[id]:id
 const index=book?.[key]?.photos.findIndex(v=>v[0]===target)
 return index>=0?index:undefined
}
export function formsPage(sheet){
 const {state,current,chosen,expanded,sourceStage,sourceOpen}=sheet
 const key=state.p.key
 sheet.sources??=sourceLayers(key,book,medium)
 const related=chosen?'':sourcePlates(key,sheet.sources,sourceStage,sourceOpen)
 return formSheet(state,book[key].literature,current,chosen,expanded,related)
}
function plateIndex(key,pos,photos,studies) {
 const groups=new Map()
 photos.forEach(([id,role,text,also=''],i)=>{
  const name=labels[role]
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(`<option value="${i}"${i===pos?' selected':''}>${fmt(i+1)}　${hasDetail(id)?"可看局部 · ":""}${[...also].map(code=>labels[code]+' · ').join('')}${medium(id,text)} · ${esc(text)}</option>`)
 })
 const items=[...groups].map(([kind,options])=>`<optgroup label="${esc(kind)}">${options.join('')}</optgroup>`).join('')
 const extra=studies.length?`<optgroup label="形态示意">${studies.map((s,i)=>`<option value="${photos.length+i}">${s.name} · ${esc(s.caption)}</option>`).join('')}</optgroup>`:''
 return `<label class="plateDirectory"><select aria-label="按形态选图，${photos.length} 幅资料图${studies.length?"、"+studies.length+" 幅示意图":""}" data-plate-list="${key}" data-start="${pos}">${items}${extra}</select>
  <span>按形态选图 ${icon('ChevronDown',15)}</span></label>`
}
function stageLinks(key,photos,pos){
 const stops=stopsFor(photos)
 if(stops.length<2)return ''
 return `<div class="stageLinks" role="group" aria-label="跳转到代表图">${stops.map(({slide,role,name})=>{
  const panel=detailFor(photos[slide][0],role,key)
  const label=name+(name===labels[role]?'':'（'+labels[role]+'）')+' · '+photos[slide][2]
  return `<button type="button" data-act="stage:${key}:${slide}"${panel?` data-panel="${panel}"`:''} aria-label="${esc(label)}" aria-pressed="${pos===slide}">${name}</button>`
 }).join('')}</div>`
}
export function viewer(key,pos,reference=-1){
 const pictures=book[key].photos
 const [id,type,caption]=pictures[pos]
 const n=pictures.length
 const drawings=illustrations(volume.get(key))
 const extra=drawings.length?`<div class="fieldSketches"><span>形态示意</span><div>${drawings.map((item,j)=>btn('compareViews:'+key+':'+pos+':'+(n+j),drawStudy(item,'hint'+j,true)+'<span>'+item.name+'</span>','studyHint','对照'+item.name+'示意图 · '+item.caption)).join('')}</div></div>`:''
 const pair=n+drawings.length>1?btn('compareViews:'+key+':'+pos,'形态对照'+icon('ArrowRight',15),'pickStudy'):''
 const description=`${labels[type]} · ${caption}`
 const changed=reference>=0&&reference!==pos
 const reset=changed?btn('view:'+key+':'+reference,'回到本条配图','returnSample','当前为对照图，回到本条配图'):''
 return `<div class="viewPage" data-image="${esc(id)}" data-initial="${reference}">
    <div class="plateTools">${plateIndex(key,pos,pictures,drawings)}${btn('formSheet:'+key,'形态图册','sheetOpen','形态图册 · '+volume.get(key).name+'，共 '+(n+drawings.length)+' 幅')}${pair}</div>
    ${btn('expandView:'+key+':'+pos,`${detailImage(id,picture(id),caption)}<span>${icon('ZoomIn',16)}</span><i class="medium">${medium(id,caption)}</i>`,'viewZoom',medium(id,caption)+' · 放大查看'+caption)}
    <div class="viewCap">${step(key,pos,-1)}<span aria-live="polite"><small>${fmt(pos+1)} / ${fmt(n)}</small>${esc(description)}${seedDimensions(id)}${reset}${lotSiblings(id,findImage)}</span>${step(key,pos,1)}</div>
    ${detailKeys(id,key)}
    ${pictures[pos][1]==='层'?btn('showScan','翻看 CT 断层'+icon('ArrowRight',15),'paperJump sliceJump'):''}
    ${stageLinks(key,pictures,pos)}
    ${researchPlates(key,pictures,pos)}
    ${n>1?`<div class="proofStrip" role="group" aria-label="选择形态图">${pictures.map(([path,kind,name],i)=>`<button aria-pressed="${pos===i}" aria-label="${hasDetail(path)?'细看':''}${labels[kind]||'观察'} · ${medium(path,name)} · ${esc(name)}" data-act="view:${key}:${i}"><img loading="${i<7||i===pos?'eager':'lazy'}" src="${picture(path)}" alt="">${hasDetail(path)?'<i class="detailHint" aria-hidden="true">细看</i>':''}<span>${labels[kind]||'观察'}</span></button>`).join('')}</div>`:''}
    ${observationLink(key,pictures)}
    ${specimenModel(key)}
    ${extra}
    ${linkedPlates(key,book[key].literature)}
    <div class="viewTools"><details class="viewSource"><summary>图像来源与许可</summary>${creditLine(id)}</details></div>
 </div>`
}
function nutrition(row){
 const [t,,,,,kcal]=row
 if(t==='cn')return ''
 return `<span class="sampleValue">${kcal==null?'能量未列':esc(kcal)+' kcal'}</span>`
}
export function sourceAt(key,kind,i){
 return book[key]?.[kind==='sample'?'samples':'references']?.[i]
}
function specimens(p){
 const rows=herbarium(p.key)
 if(!rows.length)return ''
 const items=rows.map(({code,name,part,sci,sub,place,url,label,catalogOnly})=>{
  return `<li>
   <div><span>${label}</span> ${link(url,name+' · '+code)}</div>
   ${catalogOnly?'<p>馆方列有编号，暂未见在线标本图。</p>':''}
   <em lang="la">${esc(sci)}${sub?' · '+esc(sub):''}</em>
   <p>${part?esc(part)+'　/　':''}${esc(place)}</p>
  </li>`
 }).join('')
 return `<details class="further hkSpecimens"><summary>香港数码中药标本馆 · ${rows.length} 份标本</summary>
   <p>点编号前往馆方页面。下列名称、部位和采集地沿用馆方记录，不同于食品标准的分类。</p>
   ${p.key==='C76'?'<p>馆方采用《中国植物志》英文版中肉桂的用名。此处只核对肉桂树皮与原植物，同名拉丁组合在不同分类系统里的指向有差异。</p>':''}
   ${p.key==='B475'?'<p>这里对照的是毛叶地瓜儿苗变种的地上部。地笋取自地下根茎。</p>':''}
   <ul>${items}</ul>
   <small>资料与知识产权归香港特别行政区政府卫生署所有。${link('https://data.gov.hk/en-data/dataset/hk-dh-dh_gcmti-cmro-collection-for-digital-herbarium-for-cm-cht','资料集')}　${link('https://data.gov.hk/sc/terms-and-conditions','使用条款')}</small>
 </details>`
}
function naturalMaterials(key){
 const references=aromaIndex[key]
 if(!references)return ''
 const rows=references.map(([n,code,title,kind])=>btn('quick:gb:'+n,
   `<span><small>${code}　/　${kind}</small>${esc(title)}</span>${icon('ArrowRight',16)}`,'sameTaxon')).join('')
 return `<details class="further aromaLinks"><summary>相关天然香料 · ${references.length} 条</summary>
   <p>按 GB 2760—2024 表 B.2 查阅原料与名称线索。图中示例不代表食品准入、制品规格或营养值。</p>${rows}</details>`
}
function variants(p,d){
 const notes=d.variants||[]
 if(!notes.length)return ''
 return `<details class="further"><summary>厨房里的不同形态 · ${notes.length}</summary>${notes.map(([n,pt,line])=>`<div class="formNote"><b>${esc(n)}</b> · ${esc(pt)}<p>${esc(line)}</p></div>`).join('')}</details>`
}
export const componentNotes=sc=>plantAssays(chemistry,constituents,sc)
function moleculeLinks(key){
 const found=new Set((constituents.entries[key]||[]).map(name=>constituents.names[name]))
 const ms=allMolecules.filter(m=>found.has(m.cid))
 if(!ms.length)return ''
 return '<div class="chemLinks">'+ms.map(m=>btn('mol:'+m.cid,m.name+icon('ArrowRight',14),'pill','查看'+m.name+'的结构式与风味')).join('')+'</div>'
}
const para=(title,content)=>content?`<div class="essay"><h3>${title}</h3><p>${esc(content)}</p></div>`:''
function waterNames(p,d,tab){
 if(!d.seaNames)return ''
 const [zh,english,variants]=d.seaNames
 const pos=d.references.findIndex(([source])=>source==='sea')
 const nameRow=(label,value)=>value?`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`:''
 const inspect=tab==='sea'?'jump:sourceDetails':'refer:'+p.key+':'+pos
 return `<section class="marketNames"><h3>同一学名，各地叫法</h3>
  <dl>${nameRow('中文名录',zh)}${nameRow('美国 FDA 俗名',english)}
   ${nameRow('台湾地区',variants.join('、'))}</dl>
  <p>这里按学名对照。俗名可能指向多种水产，食材图版可含相关商品示例。</p>
  ${btn(inspect,'看水产名录与名称限制 '+icon('ArrowRight',15),'textbutton')}</section>`
}
function mainlandSources(key){
 const entries=mainlandLinks(key)
 if(!entries.length)return ''
 return `<div class="sampleGroup mainlandSources">
   <h4>中国大陆 · 食物成分表 <span>${entries.length}</span></h4>
   <p>中国疾控中心营养与健康所 · 联网查看原表</p>
   <div>${entries.map(([id,name])=>link('https://nlc.chinanutri.cn/fq/foodinfo/'+id+'.html',name)).join('')}</div>
 </div>`
}
// Keep the source row indices stable while the reader narrows a large archive.
function sampleFinder(size){
 if(size<8)return ''
 return `<div class="sampleFilter">
  <label for="sampleFind">在样本中查找</label><span role="status" aria-atomic="true">共 ${size} 条</span>
  <div>${icon('Search',17)}<input id="sampleFind" data-sample-find type="search" autocomplete="off" enterkeyhint="search" placeholder="地区、部位、形态或编号" aria-controls="regionList"></div>
 </div>`
}
const sampleIndexes=new WeakMap()
function indexSamples(section){
 return [...section.querySelectorAll('.sampleGroup')].map(group=>{
  const details=group.querySelector('details')
  const count=group.querySelector('h4 span')
  const area=group.querySelector('h4').firstChild.textContent
  const items=[...group.querySelectorAll('.folioSample, a.out')].map(item=>{
   const text=item.querySelector('.sampleText')
   const id=text?.dataset.uid||item.href?.match(/(\d+)\.html$/)?.[1]||''
   const code=/^F?\d+$/.test(id)&&area.includes('USDA')?usWords(id).join(' '):id
   return {item,key:norm([area,text?.textContent||item.textContent,code,id].join(' '))}
  })
  return {group,details,count,items}
 })
}
export function samplePosition(dialog){
 const input=dialog.querySelector('[data-sample-find]')
 const reviews=[...dialog.querySelectorAll('[data-review][open]')].map(el=>el.dataset.review)
 if(!input)return reviews.length?{reviews}:undefined
 const groups=[...dialog.querySelectorAll('#regionList .sampleGroup')]
 const index=sampleIndexes.get(dialog.querySelector('#regionList'))
 return {
  reviews,query:input.value,
  expanded:groups.map((group,i)=>group.hasAttribute('data-filtering')?
   !!index?.[i].expanded:!!group.querySelector('details[open]'))
 }
}
export function restoreSamples(dialog,previous){
 if(!previous)return
 if(previous.reviews?.length)dialog.querySelectorAll('[data-review]').forEach(el=>{
  el.open=previous.reviews.includes(el.dataset.review)
 })
 const input=dialog.querySelector('[data-sample-find]')
 if(!input||!previous.expanded)return
 dialog.querySelectorAll('#regionList .sampleGroup').forEach((group,i)=>{
  const list=group.querySelector('details')
  if(list)list.open=previous.expanded[i]
 })
 if(previous.query){
  input.value=previous.query
  filterSamples(input)
 }
}
export function filterSamples(input){
 const field=input.closest('.sampleFilter'),section=field.nextElementSibling
 if(!sampleIndexes.has(section))sampleIndexes.set(section,indexSamples(section))
 const groups=sampleIndexes.get(section)
 const words=sampleTerms(input.value.trim()).split(/\s+/).map(norm).filter(Boolean)
 const filtering=words.length>0
 let matches=0,total=0
 for(const entry of groups){
  const {group,items,count,details}=entry
  let shown=0
  for(const {item,key} of items){
   item.hidden=!words.every(word=>key.includes(word))
   if(!item.hidden)shown++
  }
  if(details){
   if(filtering&&!group.hasAttribute('data-filtering'))entry.expanded=details.open
   if(filtering||group.hasAttribute('data-filtering'))details.open=filtering||entry.expanded
  }
  group.toggleAttribute('data-filtering',filtering)
  group.hidden=!shown
  count.textContent=String(shown)
  matches+=shown
  total+=items.length
 }
 field.querySelector('[role=status]').textContent=filtering?matches?`${matches} / ${total} 条`:'没有匹配的样本':`共 ${total} 条`
}
function sampleGroup(p,d,tab,uid){
 const china=mainlandSources(p.key)
 const samples=d.samples||[]
 if(!samples.length&&!china)return ''
 const output=regions.map(g=>{
  const rows=samples.map((r,i)=>{
   if(g!==region(r))return ''
   const [t,u,zh,original,form]=r
   const active=tab===t&&u===uid
   const text=`<span class="sampleText" data-uid="${esc(u)}"><b>${esc(zh||original)}</b>${zh&&original?'<span>'+esc(original)+'</span>':''}${form?'<span>'+esc(form)+'</span>':''}</span>${nutrition(r)}`
   return active?`<div class="folioSample currentSource" aria-current="true">${text}<small>本条</small></div>`:btn('sample:'+p.key+':'+i,text+icon('ChevronRight',15),'folioSample')
  }).filter(Boolean)
  if(!rows.length)return ''
  const more=rows.length>4?`<details${rows.slice(3).some(s=>s.includes('aria-current="true"'))?' open':''}><summary>另看 ${rows.length-3} 条记录</summary>${rows.slice(3).join('')}</details>`:''
  return `<div class="sampleGroup"><h4>${sources[g]} <span>${rows.length}</span></h4>${rows.slice(0,more?3:4).join('')}${more}</div>`
 }).join('')
 return `<section class="folioSamples" tabindex="-1" id="regional"><h3>各地叫法与样本</h3><p>同一主题下保留各地的原名、部位和加工方式。${samples.some(([,id])=>isExtract(id))?gumNote+'其余记录按各自注明的称重状态列出。':'能量按每 100 克可食部分列出。'}各库样本与算法有别，请先分清鲜、干、生、熟。</p>${sampleReviews(volume,p.key,samples,tab,uid)}${compareMeasurements(p.key,samples,tab,uid)}${sampleFinder(samples.length+mainlandLinks(p.key).length)}<div id="regionList">${china}${output}</div></section>`
}
function discover(p,d,tab,uid){
 const refs=(d.references||[]).map(([t,u,title],i)=>t==='notices'||(tab===t&&u===uid)?'':btn('refer:'+p.key+':'+i,`<span><small>${origin[t]||'名录'}</small>${esc(title)}</span>${icon('ChevronRight',16)}`,'folioRef')).filter(Boolean)
 const citations=d.literature||[]
 const shown=new Set([...peerPlates(p),...(nameNotesByKey.get(p.key)?.topics||[])])
 const siblings=(d.related||[]).map(key=>volume.get(key)).filter(other=>other&&!shown.has(other))
 return `${siblings.length?`<section class="cousins"><h3>相关食材与制品</h3>${siblings.map(c=>btn('folio:'+c.key,esc(c.name)+icon('ArrowRight',15),'pill')).join('')}</section>`:''}
 ${refs.length?`<details class="further"><summary>对照原始名录 · ${refs.length}</summary>${refs.join('')}</details>`:''}
 ${citations.length?`<details class="further bibliography"><summary>文献与延伸阅读 · ${citations.length}</summary>${citations.map(([label,href])=>link(href,label)).join('')}</details>`:''}`
}
function noticePanel(p,d,tab,uid){
 const notices=(d.references||[]).flatMap(([t,u,title],i)=>{
  if(t!=='notices')return []
  const match=tab===t&&uid===u
  return [btn(match?'jump:sourceDetails':'refer:'+p.key+':'+i,esc(title)+icon(match?'ChevronDown':'ChevronRight',15),'textbutton')]
 })
 if(!notices.length)return ''
 const scope=p.key==='B1589'?'2026 年已更新来源和要求。旧记录仅供回查，不能套用于其他藻类。':p.key==='K117'?'两个名称对应不同的原料，不能互换公告条件。配图仅供比较质地。':'公告只适用于文件所列原料。图片中的其他部位和制品需另行核对。'
 return `<section class="articleLaw noticeLinks"><h3>中国新食品原料 · 公告索引</h3>
  <p>${scope}新食品原料与食药物质分属不同目录。</p>${notices.join('')}</section>`
}
function legal(p,tab){
 const r=herbs[p.medIndex]
 if(!r)return ''
 const same=tab==='med'
 const advice=r.year==='2019'?'仅作为香辛料和调味品使用。':r.year==='2002'?'文件只列名称，图中基原与部位用于观察。':'品种、基原、部位及人群提示以公告为准。'
 const line=`中国食药物质 · ${esc(r.name)} · ${r.year} 年`
 return `<div class="articleLaw">${same?`<b>${line}</b>`:btn('quick:med:'+p.medIndex,line+icon('ChevronRight',15),'textbutton')}<p>${advice}列名不延伸至其他部位、提取物或所有加工形态。</p></div>`
}
export function folioHtml(p,{record,close,back,heart,slide}){
 const d=book[p.key],old=byId(p.legacy)
 const {tab,row,title,sub,body,source,mark}=record||{}
 const uid=row?sourceUid(tab,row):null
 const current=d.samples?.find(([t,u])=>t===tab&&u===uid)
 const firstPhoto=record?sourcePhoto(tab,row,p):p.cover
 const base=Math.max(0,d.photos.findIndex(([id])=>id===firstPhoto))
 const initial=Number.isInteger(slide)&&d.photos[slide]?slide:base
 const name=tab==='food'?current?.[2]||p.name:title||p.name
 const subtitle=tab==='food'?title:tab&&title!==p.name?p.name:p.en
 const hazard=seedWarning(p.sci)
 const study=studyLabel(p.sci)
 const tag=study?[study,source].filter(Boolean).join(' · '):source||p.groups.join(' · ')
 const rowBtn=body?btn('jump:sourceDetails',(tab==='med'||tab==='notices'?'文件与适用范围':tab==='forms'?'上下级分类':tab==='sea'?'水产名录':current&&tab!=='cn'?'完整成分表':'原始条目')+icon('ArrowRight',14),'paperJump'):''
 const localCount=(d.samples?.length||0)+mainlandLinks(p.key).length
 const samplesBtn=localCount?btn('jump:regional','各地对照 '+localCount+icon('ArrowRight',14),'paperJump'):''
 const headlineWarning=study||['Lathyrus sativus','Lupinus luteus','Lupinus mutabilis','Erythrina edulis','Plukenetia volubilis','Prunus mira','Prunus × dasycarpa','Xanthoceras sorbifolium'].includes(p.sci)||['puffer','mudSnail','snail','whelk','husk','sting','ciguatera','oilfish','fishArchive','finRecord','hijiki'].includes(d.caution)
 const naturalHistory=hazard||study==='作物观察'||['puffer','ciguatera','oilfish','fishArchive','finRecord'].includes(d.caution) || (['animalArchive','snail'].includes(d.caution)&&p.parts.includes('原动物'))
 const note=hazard|| (d.caution?(Object.hasOwn(caution,d.caution)?caution[d.caution]:d.caution):d.risk?'该物种另有毒物用途记录。所示部位只作观察，请勿据图采集或试吃。':'')
 return `<article class="folioSpread" data-key="${p.key}">
 ${close}
 <div class="folioTop">
  <div class="folioTrail">${back?btn('back',icon('ArrowLeft',16)+' 返回','textbutton'):''}<span>图版 ${fmt(p.number)}</span><span>${esc(tag)}</span></div>
  <div class="folioActions">${record?mark:heart}${shareLink({...p,id:p.key})}</div>
 </div>
 <div class="folioTitle"><h2 id="dialogTitle">${esc(name)}</h2>${subtitle&&subtitle!==name?`<span>${esc(subtitle)}</span>`:''}
 ${sub?`<small>${esc(sub)}</small>`:''}
 ${headlineWarning?`<p class="folioAlert">${esc(note)}</p>`:''}</div>
 <div class="folioViews">${viewer(p.key,initial,record?base:-1)}</div>
 <div class="folioText">
  <div class="folioSpec">${[p.family,p.sci,d.part].filter(Boolean).map(s=>s===p.sci?`<em lang="la">${esc(s)}</em>`:'<span>'+esc(s)+'</span>').join('')}</div>
  ${current&&tab!=='cn'?`<p class="viewEnergy">${nutrition(current)}${current[5]!=null?(' / 100 g'+(sampleState(uid)?' '+sampleState(uid):'')):''}${current[4]?' · '+esc(current[4]):''}</p>`:''}
  ${current?waterLine(tab,uid):''}
  ${current&&['food','composition','local'].includes(tab)?`<p class="sampleArtNote">${esc(sampleCaptions[tab+'/'+uid]||'图像用于认识食材。营养数值对应原表所列样品。')}</p>`:''}
  ${record?.quantity||''}
  ${sampleNote(tab,uid,volume,p.key)}
  <div class="paperNav">${rowBtn}${samplesBtn}${blendJump(p.key)}${sectionButton(p.key)}${nutletJump(p.key)}${old?btn('item:'+old.id,'互动图鉴 · '+esc(old.name)+icon('ArrowRight',14),'paperJump'):''}</div>
  ${tab==='forms'?'<p class="termContext">按 FoodOn 食物名称查阅图鉴。同一名称可能包含多个品种或做法，配图用于认识原料。</p>':''}
  ${legal(p,tab)}
  ${noticePanel(p,d,tab,uid)}
  ${note&&!headlineWarning?`<p class="folioAlert">${esc(note)}</p>`:''}
  <section class="tasting"><h3>${naturalHistory?'样本观察 · 香气与味道未列':study?'实验配方的香气与味道':'香气与味道'}</h3>
  ${d.aroma?`<div>${d.taste?(naturalHistory?'<b>形</b>':'<b>闻</b>'):''}<p>${esc(d.aroma)}</p></div>`:''}
  ${d.taste?`<div><b>${naturalHistory?'样':'味'}</b><p>${esc(d.taste)}</p></div>`:''}
  </section>
  ${powderStudy(p.key,picture)}
  ${para('风味分子与成分',d.chem)}
  ${moleculeLinks(p.key)}
  ${proteinPanel(p.key)}
  ${folioStructures(constituents,p.key)}
  ${componentNotes(p.sci)}
  ${sampleChemistry(d.samples,tab,uid)}
  ${para('前世今生',d.history)}
  ${para('观察形态',d.shape)}
  ${blendSheet(p.key,current)}
  ${surveyChart(p.key,tab,uid,book)}
  ${portionGuide(p.key,d.samples,tab,uid)}
  ${nutletEntry(p.key)}
  ${sectionChapter(p.key)}
  ${materials(p.key,book)}
  ${naturalMaterials(p.key)}
  ${old?para('生命起点与原料',old.seed)+para('生物形态',old.habit):tab!=='med'&&p.med?para('生物观察',herbs[p.medIndex].nature):''}
  ${tab==='world'||tab==='crops'?'':seedPanel(p.sci)}
  ${specimens(p)}
  ${variants(p,d)}
  ${nameContrast(p,book)}
  ${sameOrigin(p,book)}
  ${body?`<section id="sourceDetails" tabindex="-1" class="sheet folioOriginal"><h3>${esc(source)} · 原始条目</h3>${body}</section>`:''}
  ${waterNames(p,d,tab)}
  ${sampleGroup(p,d,tab,uid)}
  ${discover(p,d,tab,uid)}
  <p class="folioCaveat">图版展示原料与形态实例，非特定批次的检验样品。感官记录受品种和处理影响，不作为采食、用药或食品准入依据。</p>
 </div></article>`
}
