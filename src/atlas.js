import { basisNote } from './sample-basis'
import { waterLine } from './moisture'
import {sampleChemistry} from './sample-chemistry'
import {sameTitle,usWords,referenceNumber} from './readings'
import {aromaticTerms,aromaticThumb,aromaticDetail} from './aromatics'
import {guideThumb, guideImages} from './fieldguide'
import {servingPanel,helpingThumb} from './portion'
import {switchDiagram, recordStructureThumb, appendixDetail, substanceTerms, plantTerms, plantAssays} from './chemistry'
import {relatedNames, botanicalNote, aquaticNote, fieldTerms} from './identities'
import {studyLabel,sourceUid,fromSource,sourcePhoto,thumbHtml,regionalMatches,picture} from './folios'
import {ready as hasFolios,folioHtml} from './reader'
import {guidePlate,extraTitles,extraCounts,hints,descriptions,extraMeta,extraFacets,extraMatch,extraRank,extraDetail} from './catalogs'
import {topicLinks} from './topics'
import {medHeader,medFacts,medSearchNote} from './medicine'
import {seedPanel,observed} from './biology'
import {kitchen,kitchenTopics,noteHtml,kitchenMatch} from './additives'
import {globe,rangeMap} from './earth'
import {fieldNotes,plates,byId,herbs,norm,unique,amount,foodGroups,classNames,labels,url,docUrl,foodUrl,offUrl} from './data'
import {btn,icon,link,select,esc,topHero,empty,$,image,read,save} from './ui'
import {close} from './content'
export const tabs={crops:'作物用途',world:'食用植物',local:'中文成分',food:'美国成分',sea:'水产名录',forms:'食物分类',additives:'辅料索引',med:'药食同源',...extraTitles}
export const counts={crops:2813,world:26622,local:2213,food:7793,sea:2129,forms:20149,additives:727,med:herbs.length,...extraCounts}
export const catalogTotal=Object.values(counts).reduce((a,b)=>a+b,0)
export const nutrientTotal=counts.local+counts.food+counts.composition
const seaCats={V:'脊椎动物',I:'无脊椎动物','I(C)':'甲壳类'}
const special={'♦':'有指定名称','†':'有禁用名称','IA':'涉及进口警示'}
const localUrl='https://data.gov.tw/dataset/8543'
const seaUrl='https://hfpappexternal.fda.gov/scripts/fdcc/index.cfm'
const desc={...descriptions,crops:'SAGHAS × GVS · 按学名合并作物清单，含调味植物与全球蔬菜。只记录文献用途，不说明部位、处理或安全性。',sea:'FDA Seafood List · 美国水产商品名称索引。含命名限制和进口警示。中文俗名仅供定位，不表示允许进口、销售或食用。',forms:'FoodOn · 浏览食物原料、制品、部位与加工形态的英文分类关系。分类也包括中间产物与非人用条目，不表示可直接食用。',local:'台湾食品营养成分资料集 · 每 100 克可食部分。支持简体、原始品名、俗名和英文检索。与美国数据的样本及测定口径可能不同。',world:'WCFP 2026 · 记录有食用历史的分类单元，不能据此采食。可按地图切换原生和引入分布。存疑及已消失记录只在详情里显示。',food:'USDA SR Legacy · 同一食材的不同加工形态分别收录。中文名和形态为编辑标注。可查英文原名、原表学名、FDC 记录编号或 NDB 食品编号。',additives:'可搜中文、英文或 E 编码。原理笔记按食品科学主题分组，功能标签取自 Open Food Facts，含历史记录与类别编码。编号不代表当地准用。',med:'依据公告名目检索，形态分组为编辑观察。点选年份可只看该批。'}
const foodKeys={'饼干':'cookies','纤维':'fiber','肉桂粉':'cinnamon','禽肉':'poultry','鸭肉':'duck','芝麻油':'sesame oil','麻油':'sesame oil','番茄酱':'tomato sauce','花生酱':'peanut butter','蛋白质':'protein','香菇':'shiitake','香草精':'vanilla extract','面包粉':'bread flour','紫薯':'sweet potato','杏鲍菇':'king oyster mushroom','红酒':'wine','辣椒酱':'chili sauce','味噌':'miso','芥末酱':'mustard','面':'noodle','蛋清':'egg white','蛋白':'protein','西红柿':'tomato','土豆':'potato','三文鱼片':'salmon','花椒粉':'sichuan pepper','豆干':'tofu','黑豆':'black beans','孜然':'cumin','豆奶':'soymilk','蛋白粉':'protein powder','乳清蛋白':'whey protein','牛腱':'beef','菠菜叶':'spinach','鸡腿':'chicken thigh','烘焙粉':'baking powder','苏打粉':'baking soda','小苏打':'baking soda','酱':'sauce','可乐':'cola','啤酒':'beer','牛排':'steak','培根':'bacon','火腿':'ham','净水':'water','鸡翅':'chicken wing','酸乳':'yogurt','柠檬汁':'lemon juice','蒜':'garlic','贝类':'mollusks','布丁':'pudding','燕麦片':'oats','肉桂棒':'cinnamon','榴莲':'durian','奇异果':'kiwifruit','椰子':'coconut','洋葱':'onion','红糖':'brown sugar','花生油':'peanut oil','食盐':'salt','棉花糖':'marshmallow','酥油':'ghee','炼乳':'condensed','鸡汤':'chicken broth','红茶':'black tea','绿茶':'green tea','茶叶':'tea','虾仁':'shrimp','牡蛎':'oyster','扇贝':'scallop','章鱼':'octopus','鱿鱼':'squid','墨鱼':'cuttlefish','燕窝':'bird nest','金针菇':'enoki','地瓜':'sweet potato','明胶':'gelatin','乳清':'whey','果酱':'jam','木薯':'cassava','芝麻':'sesame','饮料':'beverages','酱油':'soy sauce','葵花籽':'sunflower','花菜':'cauliflower','西蓝花':'broccoli','西兰花':'broccoli','山葵':'wasabi','辣根':'horseradish','鲜奶':'milk','牛奶':'milk','豆乳':'soy milk','面筋':'gluten','酵母':'yeast','烘焙':'baked','冰淇淋':'ice cream','乳酪':'cheese','麦芽':'malt','果糖':'fructose','棕榈油':'palm oil','白砂糖':'sugar','香辛料':'spices','调料':'seasoning','香草':'herb','鳕鱼':'cod','金枪鱼':'tuna','鸡胸肉':'chicken breast','猪肉':'pork','猪':'pork','牛肉':'beef','羊肉':'lamb','鱼':'fish','虾':'shrimp','海鲜':'shellfish','蟹':'crab','鸡':'chicken','鸡蛋':'egg','鸭':'duck','火鸡':'turkey','肉':'meat','鹅':'goose','蛋':'egg','蛋黄':'yolk','奶':'milk','酸奶':'yogurt','奶酪':'cheese','芝士':'cheese','黄油':'butter','奶油':'cream','盐':'salt','糖':'sugar','醋':'vinegar','米':'rice','米饭':'rice','水稻':'rice','大米':'rice','茶':'tea','油':'oil','橄榄油':'olive oil','面包':'bread','奶粉':'milk','豆腐':'tofu','豆浆':'soy milk','面粉':'flour','面条':'noodles','蘑菇':'mushroom','菌菇':'mushrooms','咖喱':'curry','胡椒':'pepper','可可':'cocoa','巧克力':'chocolate','咖啡':'coffee','三文鱼':'salmon','大豆':'soybean','辣椒':'pepper','柑橘':'citrus','橙子':'orange','橙':'orange','香蕉':'banana','梨':'pear','杏仁':'almond','核桃':'walnut','坚果':'nuts','树莓':'raspberries','西瓜':'watermelon','奶茶':'tea','龙虾':'lobster','意面':'pasta','贝':'mollusks','蛤蜊':'clam','鲑鱼':'salmon','蛇':'snake','水':'water','豆':'bean','碳水':'carbohydrate','黑芝麻':'sesame','莲藕':'lotus','萝卜':'radish','花椰菜':'cauliflower','蓝莓':'blueberries','蔬菜':'vegetables','水果':'fruit','果汁':'juice','豆类':'legumes','奶制品':'dairy','海带':'kelp','南瓜':'pumpkin','白菜':'cabbage','小白菜':'pak-choi','红枣':'jujube','绿豆':'mung','玉米':'corn','燕麦':'oat','茴香':'fennel','红豆':'adzuki','牛油果':'avocados','鳄梨':'avocados','豌豆':'peas','黑胡椒':'pepper, black','白蘑菇':'mushrooms, white','平菇':'oyster mushroom','鸡肉':'chicken','茄子':'eggplant','菠萝':'pineapple','菠萝蜜':'jackfruit','芒果':'mangos','哈密瓜':'melon','生菜':'lettuce','小葱':'onions, spring','大葱':'onions, spring','绿豆蔻':'cardamom','香草荚':'vanilla','肉桂':'cinnamon','肉豆蔻':'nutmeg','丁香':'cloves','红薯':'sweet potato'}
const form={caudex:'具膨大茎基',chamaephyte:'地上芽植物',epiphytic:'附生',helophyte:'沼生植物',hydroannual:'一年生水生植物',hydrogeophyte:'水生地下芽植物',hydroperennial:'多年生水生植物',hydrosubshrub:'水生亚灌木',lithophyte:'岩生植物',lithophytic:'岩生',monocarpic:'一生只结实一次',semisucculent:'半肉质',sometimes:'有时为',herbaceous:'草本','annual':'一年生','perennial':'多年生','tree':'乔木','shrub':'灌木','subshrub':'亚灌木','climber':'攀援植物','liana':'木质藤本','herb':'草本','biennial':'二年生','tuberous':'块茎型','geophyte':'地下芽植物','bulbous':'鳞茎型','rhizomatous':'根茎型','climbing':'攀援','scrambling':'蔓生','algae':'藻类','bamboo':'竹类','succulent':'多肉','epiphyte':'附生植物','aquatic':'水生','or':'或'}
const habit=s=>s?.replace(/[a-z]+/g,x=>form[x]||x)||'未记录'
const funcs=s=>s?s.split(/, */).map(k=>classNames[k]||k).join('、'):'功能未列明'
const cropCats={调味:'调味用途',蔬菜:'蔬菜用途',种子:'种子用途',水果:'水果',坚果:'坚果',谷物:'谷物',淀粉:'淀粉来源',干豆:'干豆',饮料:'饮料',油料:'油料',制糖:'制糖',辅料:'辅料'}
const cropTags=r=>unique(r[4].map(t=>t==='GVS'?'蔬菜':t))
const localQueries={'香菜':'芫荽','西兰花':'青花菜','西蓝花':'青花菜','西红柿':'番茄','土豆':'马铃薯','红薯':'甘薯','牛油果':'酪梨','猕猴桃':'奇异果','小葱':'葱','大葱':'葱','凤梨':'菠萝','青柠':'莱姆','花生米':'花生','巴旦木':'扁桃','生菜':'莴苣','甜椒':'甜椒','香菇':'香菇','上海青':'青江菜','小白菜':'白菜','奇亚籽':'奇亚','西芹':'芹菜','西葫芦':'栉瓜','洋芋':'马铃薯','三文鱼':'鲑','金枪鱼':'鲔','青鱼':'青鱼'}
const varieties={'甜菊':'Stevia rebaudiana','紫苏叶':'Perilla frutescens','小葱':'Allium fistulosum','沙姜粉':'Kaempferia galanga','春笋':'Phyllostachys edulis','冬笋':'Phyllostachys edulis','水萝卜':'Raphanus raphanistrum','生菜球':'Lactuca sativa','青枣':'Ziziphus mauritiana','阿萨伊莓':'Euterpe oleracea','巴西莓':'Euterpe oleracea','沙果':'Malus asiatica','花红':'Malus asiatica','刺梨':'Rosa roxburghii','蛇果':'Malus domestica','油桃':'Prunus persica','桃驳李':'Prunus persica','黑小麦':'Triticum aestivum','芡实':'Euryale ferox','藕粉':'Nelumbo nucifera','阳光玫瑰':'Vitis vinifera','粉葛':'Pueraria montana','西蓝花':'Brassica oleracea','花椰菜':'Brassica oleracea','菜花':'Brassica oleracea','抱子甘蓝':'Brassica oleracea','球芽甘蓝':'Brassica oleracea','蒜苗':'Allium sativum','蒜薹':'Allium sativum','蒜苔':'Allium sativum','芫荽籽':'Coriandrum sativum','香菜籽':'Coriandrum sativum','酱油':'Glycine max','咖喱叶':'Bergera koenigii','夏威夷果':'Macadamia integrifolia','胡椒粉':'Piper nigrum','藤椒':'Zanthoxylum armatum','绿茶':'Camellia sinensis','红茶':'Camellia sinensis','乌龙茶':'Camellia sinensis','抹茶':'Camellia sinensis','草果':'Lanxangia tsao-ko','豆蔻':'Elettaria cardamomum','黄芥末':'Sinapis alba','肉桂':'Cinnamomum aromaticum','小苏打':'E500II','碳酸氢钠':'E500II','谷氨酸钠':'E621','瓜尔胶':'E412','可可粉':'cocoa powder','青柠':'Citrus × aurantiifolia','西兰花':'Brassica oleracea','花菜':'Brassica oleracea','大白菜':'Brassica rapa','西葫芦':'Cucurbita pepo','南姜':'Alpinia galanga','芥末':'Brassica juncea','青芥辣':'Eutrema japonicum','牛油果':'Persea americana','山葵':'Eutrema japonicum','百香果':'Passiflora edulis','腰果':'Anacardium occidentale','菠萝':'Ananas comosus','菠萝蜜':'Artocarpus heterophyllus','香蜂草':'Melissa officinalis','鼠尾草籽':'Salvia hispanica','奇亚籽':'Salvia hispanica','蝶豆花':'Clitoria ternatea','洛神花':'Hibiscus sabdariffa','紫包菜':'Brassica oleracea','白胡椒':'Piper nigrum','玫瑰茄':'Hibiscus sabdariffa','玉桂':'Cinnamomum aromaticum','红椒粉':'Capsicum annuum','肉蔻':'Myristica fragrans','红花椒':'Zanthoxylum bungeanum'}
const aliases=new Map()
for(const [name,source] of Object.entries(varieties))aliases.set(source,(aliases.get(source)||'')+' '+name)
const container={med:{rows:herbs}}
export const diagramChange=select=>switchDiagram(select,container)
// Use source identifiers, never the position in the current search or filter.
const keyFor=(t,r)=>t+'|'+(t==='med'?r.name:t==='sea'?r[5]:r[0])
const marks=new Set()
export const markCount=()=>marks.size
export function readMarks(){
 marks.clear()
 const stored=read('bookmarks',[])
 if(Array.isArray(stored))for(const k of stored)if(typeof k==='string'&&Object.hasOwn(tabs,k.split('|')[0]))marks.add(k)
}
readMarks()
function markControl(tab,row){
 const on=marks.has(keyFor(tab,row))
 return '<button data-act="mark" aria-pressed="'+on+'" class="mark pill '+(on?'on':'')+'">'+icon('Bookmark',16)+(on?'已收藏':'收藏此条')+'</button>'
}
export function toggleMark(tab,id){
 const row=container[tab].rows[id],k=keyFor(tab,row)
 if(marks.has(k))marks.delete(k);else marks.add(k)
 const stored=save('bookmarks',[...marks])
 const button=$('#dialog .mark')
 button.outerHTML=markControl(tab,row)
 $('#dialog .mark').focus({preventScroll:true})
 if(!stored)$('#dialog .mark').insertAdjacentHTML('afterend','<small>仅本页有效</small>')
}
export async function showMarks(){
 const target=$('#savedRecords')
 if(!target)return
 const bag=[...marks].reverse()
 const kinds=unique(bag.map(key=>key.split('|')[0]))
 try{
  await Promise.all(kinds.map(t=>data(t)))
  if(target!==$('#savedRecords'))return
  const results=bag.map(key=>{
   const t=key.split('|')[0],d=container[t]
   if(!d.markIndex)d.markIndex=new Map(d.rows.map((r,i)=>[keyFor(t,r),i]))
   const id=d.markIndex.get(key)
   return id===undefined?'':inlineRecord(d,t,id)
  })
  target.innerHTML=results.join('')+(results.includes('')?'<p>有收藏在这个版本中找不到原记录。</p>':'')
 }catch(e){target.innerHTML=btn('fetchMarks','重新加载名录收藏','pill')}
}
const inflight={}
const matches=new Map(plates.map(p=>[p.taxon,p]))
const common=p=>p?[p.name,p.alias,p.en,p.family,p.sci].join(' '):''
const txt=(s,t)=>[s,t].filter(Boolean).join(' · ')
const lookup=(name)=>container.wikilinks?.[name]||[]
const assetKey=sc=>lookup(sc)[4]||lookup(sc)[0]
const bio=sc=>container.biology?.plants?.[sc]
const risky=(sc,flag)=>Boolean(flag||bio(sc)?.[4])
const translateFamily=f=>container.botNames?.[f]||''
function fieldHtml(sc){
 const note=fieldNotes.get(sc)
 if(!note)return ''
 const {label,names,other,aroma,biology,href}=note
 const origin=href.includes('spice-pages')?'Gernot Katzer · 香辛料专页':href.includes('ncsu.edu')?'北卡州立大学 · 植物档案':href.includes('duke.edu')?'杜克大学植物园 · 十字花科':href.includes('njucm.edu')?'南京中医药大学 · 掌叶覆盆子':'Wikipedia · 延伸阅读'
 return '<div class="fieldNote"><small>'+icon('Wind',18)+' 风味笔记</small><h3>'+esc(label)+'</h3><p>'+esc(aroma)+'</p><p>'+esc(biology)+'</p>'+(other.length?'<p class="also">相关名称与栽培类型　'+esc(other.join(' '))+'</p>':'')+link(href,origin)+'</div>'
}
function itemImage(sc,p){
 const q=assetKey(sc)
 const supplement=container['fieldMedia']
 const other=supplement?.plant[sc]||supplement?.seed[sc]?.[0]
 if(!container.credits?.[q]&&other)return thumbHtml(other)
 const additional=guideThumb(container,sc)
 if(additional)return additional
 return container.credits?.[q]?'<img alt="" class="botany" loading="lazy" src="'+url('botany/'+q+'.webp')+'">':p?image(p):''
}
function speciesLinks(sc){
 const [q,file,zh,en]=lookup(sc)
 const id=assetKey(sc)
 const media=container['fieldMedia']
 const extras=guideImages(container,sc)+[media?.plant[sc]?[media.plant[sc],'植物资料']:null,media?.seed[sc],...(media?.harvest?.[sc]||[]).map(([id,caption])=>[id,caption,true])].filter(Boolean).map(([key,kind,sample])=>{
  const [title,by,license,terms,source]=container['plateCredits'][key]
  const label=esc(sample||kind==='植物资料'?kind:kind+' · 种检样本')
  return `<figure><img loading="lazy" src="${picture(key)}" alt="${esc(sc)} · ${label}"><figcaption><strong>${label}</strong> · ${link(source,title)} · ${esc(by)} · ${link(terms,license)} · 缩放转 WebP</figcaption></figure>`
 }).join('')
 if(!id&&!extras)return ''
 const meta=container.credits[id]
 return '<div class="speciesLinks">'+extras+(meta?'<figure><img alt="'+esc(sc)+' 的资料配图" src="'+url('botany/'+id+'.webp')+'"><figcaption>'+link(meta[4],meta[0])+' · '+esc(meta[1]||'Commons')+' · '+link(meta[3],meta[2])+' · 缩放转 WebP</figcaption></figure>':'')+(zh||en?'<p>Wikidata 名称　'+esc(txt(zh,en))+'</p>':'')+(q?link('https://www.wikidata.org/wiki/'+q,'Wikidata · '+q):'')+(file?link('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file),'查看 Commons 资料图'):'')+'<p>按学名匹配的参考资料，图中可能是非食用部位。</p></div>'
}
const searchKey=(tab,text)=>tab==='additives'?norm(text).replace(/[()]/g,''):['food','forms'].includes(tab)?String(text??'').toLowerCase().normalize('NFKC').replace(/foodon[:_ ]?/g,'foodon').replace(/[·'’]/g,'').replace(/[-_ ]+/g,' ').trim():norm(text)
const build=(tab,d)=>{
 const field=['world','crops','sea'].includes(tab)
 if(field){
  d.relatedNames=relatedNames(d,tab,container)
  d.bySpecies=d.relatedNames.byName
 }
 if(tab==='crops')d.families=unique(d.rows.map(r=>r[1]).filter(Boolean)).sort().map(x=>[x,txt(translateFamily(x),x)])
 if(tab==='additives')d.byCode=new Map(d.rows.map((r,i)=>[r[0],i]))
 if(tab==='forms'){
  d.byCode=new Map(d.rows.map((r,i)=>[r[0],i]))
  d.children=new Map()
  for(const [i,r]of d.rows.entries())for(const k of r[2]){
   if(!d.children.has(k))d.children.set(k,[])
   d.children.get(k).push(i)
  }
 }
 if(tab==='world'){
  
  d.families=unique(d.rows.map(r=>r[2]).filter(Boolean)).sort().map(x=>[x,txt(d.names[x],x)])
 }
 if(extraTitles[tab]){
  d.meta=d.rows.map(r=>extraMeta(tab,r,d))
  if(tab==='composition')d.meta.forEach((m,i)=>{
   const words=usWords(d.rows[i][0])
   if(words.length)m.search+='¦'+words.join('¦')
  })
  d.idx=d.meta.map((x,i)=>searchKey(tab,x.search+(tab==='gb'?'¦'+substanceTerms(container.substances,d.rows[i][0])+'¦'+aromaticTerms(container.aromatics,d.rows[i][0]):'')))
  return d
 }
 d.idx=d.rows.map(r=>searchKey(tab,tab==='crops'?[r[0],r[1],translateFamily(r[1]),r[2],r[3],r[6],r[7],bio(r[0])?.[3]?.join(' '),habit(bio(r[0])?.[0]),aliases.get(r[0]),fieldNotes.get(r[0])?.names,fieldNotes.get(r[0])?.aroma,common(matches.get(r[0])),...lookup(r[0]).slice(2),...cropTags(r)].join('¦'):tab==='world'?[r[1],aliases.get(r[1]),fieldNotes.get(r[1])?.names,fieldNotes.get(r[1])?.aroma,...lookup(r[1]).slice(2),r[2],r[3],r[12],r[13],d.names[r[2]],d.names[r[1].split(' ')[0]],habit(r[4]),common(matches.get(r[1]))].join('¦'):tab==='food'?[r[1],...usWords(r[0]),...foodLabel(r)].join('¦'):tab==='local'?r.slice(0,7).join('¦'):tab==='sea'?r.join('¦'):tab==='forms'?'foodon'+r[0]+'¦'+r[1]:tab==='additives'?kitchenMatch(r[0])+'¦'+(aliases.get(r[0])||'')+'¦'+r.slice(0,4).join('¦')+'¦'+funcs(r[3]):[r.name,r.year,r.aliases,r.part,r.from,r.latin,r.kind,r.family,r.example,'药食同源','食药同源','食药物质',r.year==='2019'?'仅作香辛料和调味品':''].join('¦')))
 if(tab==='additives')d.idx=d.idx.map((text,i)=>text+'¦'+searchKey(tab,substanceTerms(container.substances,d.rows[i][0])))
 if(field){
  const pos=tab==='sea'?2:tab==='world'?1:0
  d.idx=d.idx.map((text,i)=>text+'¦'+searchKey(tab,fieldTerms(container,d.rows[i][pos],tab==='sea')+(tab==='sea'?'':'¦'+plantTerms(container.phytochem,d.rows[i][pos]))))
 }
 return d
}
build('med',container.med)
export async function data(tab){
 if(container[tab])return container[tab]
 if(!inflight[tab])inflight[tab]=(async()=>{
  if(tab==='food')await Promise.all(['measures','helpings','foodLabels'].map(data))
  if(tab==='gb')await Promise.all(['substances','aromatics'].map(data))
  if(tab==='additives')await data('substances')
  if(['world','crops'].includes(tab))await Promise.all(['phytochem','constituents','wikilinks','credits','botNames','seedlinks','biology','fieldMedia','plateCredits','otherNames','nomenclature','portraits'].map(data))
  if(tab==='sea')await Promise.all(['otherNames','aquatic','portraits','plateCredits'].map(data))
  if(tab==='world')await data('earth')
  const path='data/'+tab+'.json'
  let j
  if(globalThis.FLORA?.[path]){
   const src=url(path)
   const binary=atob(src.slice(src.indexOf(',')+1))
   const bytes=new Uint8Array(binary.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
   const body=new Blob([bytes]).stream()
   j=await new Response(src.startsWith('data:application/gzip')?body.pipeThrough(new DecompressionStream('gzip')):body).json()
  }else{
   const res=await fetch('./'+path)
   if(!res.ok)throw Error(res.status)
   j=await res.json()
  }
  if(!tabs[tab])return container[tab]=j
  if(tab==='codex'){
   const add=await data('cxa')
   j={rows:j.rows.concat(add.rows),groups:j.groups.concat(add.groups),references:add.references}
  }
  return container[tab]=build(tab,Array.isArray(j)?{rows:j}:j)
 })().finally(()=>delete inflight[tab])
 return inflight[tab]
}
export const atlas={tab:'crops',query:'',cat:'',reg:'',notes:false,geo:false,area:'',occ:0,limit:36}
export function setTab(tab,q='',cat=''){
 if(!Object.hasOwn(tabs,tab))tab='crops'
 Object.assign(atlas,{tab,query:q,cat,reg:'',notes:false,geo:false,area:'',occ:0,limit:36})
}
export const recordName=(tab,i)=>(tab==='composition'?container[tab]?.rows[i]?.[1]:container[tab]?.meta?.[i]?.title)||''
export function atlasScreen(){
 const {tab,query}=atlas
 const placeholder={...hints,crops:'如 孜然、豆科、Ocimum、Caraway',world:'中文名、英文名、科属或学名，如 伞形科',sea:'试试 大西洋鲑、Salmo salar',forms:'中英文关键词或 FoodOn 编号，如 孜然、coriander',local:'搜中文名、样品编号、俗名，如 芫荽',food:'中英文名、形态或 FDC 编号，如 香菜干叶、170921',additives:'试试 果胶、E440、增稠剂',med:'如 姜黄、枸杞子、2024、根茎'}
 const picker='<div class="tabs" role="group" aria-label="按资料来源查名录">'+Object.entries(tabs).map(([t,n])=>'<button data-act="tab:'+t+'" aria-pressed="'+(t===tab)+'" class="'+(t===tab?'on':'')+'">'+n+' <small>'+amount(counts[t])+'</small></button>').join('')+'</div>'
 return '<div class="wrap inner catalogPage">'+(tab==='med'?topHero(byId(48),'Chinese Food & Medicine','中国食药物质目录','按国家正式文件核对 '+herbs.length+' 项，保留公告中的名称与限定。'):topHero(byId(3),'The World Pantry','全球名录',amount(catalogTotal)+' 条记录 · 同一食材可有多个来源、形态及样品。'))+
 topicLinks(tab==='med'?'med':'')+
 (tab==='med'?'<details class="medSwitch"><summary>切换资料库 · 原料公告、添加剂国标等</summary>'+picker+'</details>':picker)+
 '<div class="catalog"><div class="catalogSearch">'+icon('Search')+'<input id="lookup" aria-label="检索'+tabs[tab]+'" type="search" autocomplete="off" value="'+esc(query)+'" placeholder="'+placeholder[tab]+'"></div><div id="facets"></div></div>'+(tab==='med'?'':'<p class="meta">'+desc[tab]+'</p>')+'<div id="geomount">'+(tab==='med'?medHeader(atlas.cat):'')+'</div><div id="records"><p class="loading">正在整理 '+tabs[tab]+' …</p></div></div>'
}
const shortFact=(label,val)=>'<div><dt>'+label+'</dt><dd'+(label==='文件学名简写'?' class="scientific"':'')+'>'+esc(val==null||val===''?'未记录':val)+'</dd></div>'
function recordBtn(i,title,line,key,im='',risk=false,scientificName=''){
 const sciClass=value=>scientificName && value===scientificName?' class="scientific"':''
 return '<button class="record" data-act="record:'+i+'">'+im+'<span><small>'+esc(key)+'</small><strong'+sciClass(title)+'>'+esc(title)+'</strong><span'+sciClass(line)+'>'+esc(line)+'</span>'+(risk?'<em class="caution">另有毒物用途记录</em>':'')+'</span>'+icon('ChevronRight',17)+'</button>'
}
function fieldTag(sc,name){
 const n=fieldNotes.get(sc)
 return n?(n.label!==name?n.label+' · ':'')+'风味笔记 · ':''
}
const foodLabel=r=>container.foodLabels?.[r[0]]||[]
function renderRow(d,t,i){
 const r=d.rows[i],p=fromSource(t,r)
 let out=recordBody(d,t,i)
 if(p){
  const study=studyLabel(p.sci)
  if(study)out=out.replace('<small>','<small>'+esc(study)+' · ')
  const img=thumbHtml(sourcePhoto(t,r,p))
  out=out.includes('<img')?out.replace(/<img\b[^>]*>/,img):out.replace('><span>','>'+img+'<span>')
  if((t==='food'&&!foodLabel(r)[0])||t==='forms'||(t==='sea'&&r[6]!==p.name))out=out.replace('<small>','<small>'+esc(p.name)+' · ')
 }
 return out
}
function recordBody(d,t,i){
 const r=d.rows[i]
 if(d.meta){
  const m=d.meta[i]
  const aroma=t==='gb'&&container.aromatics?.entries[r[0]]
  const note=aroma?[m.key,aroma.kind].join(' · '):m.key
  const im=aroma?aromaticThumb(container.aromatics,r[0]):t==='gb'?recordStructureThumb(container.substances,r[0]):''
  return recordBtn(i,m.title,m.line,note,im,false,t==='guide'?r[4]:'')
 }
 if(t==='crops'){
  const p=matches.get(r[0]),title=r[2]||fieldNotes.get(r[0])?.label||lookup(r[0])[2]||p?.name||r[6]||r[3]||lookup(r[0])[3]||r[0]
  return recordBtn(i,title,title===r[0]?r[1]:r[0],fieldTag(r[0],title)+(cropTags(r).slice(0,3).join(' · ')||'作物记录'),itemImage(r[0],p),risky(r[0],r[8]),r[0])
 }
 if(t==='world'){
  const p=matches.get(r[1])
  return recordBtn(i,r[12]||fieldNotes.get(r[1])?.label||lookup(r[1])[2]||p?.name||r[13]||lookup(r[1])[3]||r[1],r[12]||p||r[13]||lookup(r[1])[2]||lookup(r[1])[3]?r[1]:habit(r[4]),fieldTag(r[1],r[12])+txt(d.names[r[2]],r[2]),itemImage(r[1],p),risky(r[1],r[9]),r[1])
 }
 if(t==='local')return recordBtn(i,r[1],r[4]||r[0],r[2])
 if(t==='sea')return recordBtn(i,r[6]||r[4]||r[2],r[2],txt(seaCats[r[0]],special[r[1]]),guideThumb(container,r[2]),false,r[2])
 if(t==='forms')return recordBtn(i,r[1],r[2].length+' 个上级 · '+(d.children.get(r[0])?.length||0)+' 个下级','FOODON:'+r[0])
 if(t==='food'){
  const [label,state]=foodLabel(r),energy=r[3]==null?'能量暂无数据':r[3]+' kcal / 100 g'
  const title=label&&state&&!label.includes(state)?label+' · '+state:label||r[1]
  return recordBtn(i,title,label?r[1]+' · '+energy:energy,foodGroups[r[2]]+' · FDC '+r[0],helpingThumb(container.helpings,r[0]))
 }
 if(t==='additives'){
  const note=kitchen.get(r[0])
  const thumb=recordStructureThumb(container.substances,r[0])
  return note?recordBtn(i,note.name,note.question,r[0]+' · '+note.topic+' · 原理笔记',note.plate?image(note.plate):thumb):recordBtn(i,r[1]||r[2],r[1]?r[2]:funcs(r[3]),r[0],thumb)
 }
 return recordBtn(i,r.name,r.part?r.part+' · '+(r.year==='2019'?'仅作香辛料和调味品':r.from):r.plate?'关联图鉴 · '+r.plate.name:r.example||'文件名目与观察笔记',r.year+' 年 · '+r.kind,'')
}
export const inlineRecord=(d,tab,i)=>renderRow(d,tab,i).replace('data-act="record:', 'data-act="quick:'+tab+':').replace('<small>', '<small>'+tabs[tab]+' · ')
const foodTerm=q=>{const p=plates.find(x=>[x.name,...x.alias.split(' ')].includes(q));return Object.hasOwn(foodKeys,q)?foodKeys[q]:foodKeys[p?.name]||p?.en||q}
const quickPriority=['crops','med','additives','local','sea','world','food','forms','guide','cn','codex','composition','gb','notices']
export const collate=(tab,d,query,cat='',reg='',onlyNotes=false,occ=0)=>{
 const user=query.trim()
 const isUS=tab==='food'||tab==='composition'
 const ndb=isUS&&/^ndb(?:\s*(?:no\.?|number))?[\s:#：-]*0*(\d{1,6})$/i.exec(user.normalize('NFKC'))
 const fdc=isUS&&/^(?:fdc(?:\s*id)?[\s:#：-]*)?(\d{6,7})$/i.exec(user.normalize('NFKC'))
 const term=fdc?fdc[1]:tab==='forms'?foodTerm(user):tab==='local'&&Object.hasOwn(localQueries,user)&&!d.idx.some(s=>s.includes(norm(user)))?localQueries[user]:user
 const q=searchKey(tab,term),hits=[],regional=regionalMatches(tab,user)
 const code=tab==='gb'&&/^([ns])(\d{1,4})$/i.exec(q)
 const exact=code&&code[1].toUpperCase()+code[2].padStart(code[1].toUpperCase()==='N'?3:4,'0')
 const translation=['food','composition','codex'].includes(tab)?foodTerm(user):''
 const alt=translation&&translation!==user?searchKey(tab,translation):''
 for(let i=0;i<d.rows.length;i++){
  const r=d.rows[i]
  if(d.meta){
   const {cat:group,reg:source}=d.meta[i]
    if(ndb||fdc){
    if((!cat||cat===group)&&(!reg||reg===source)&&(ndb?referenceNumber(r[0])===ndb[1]:r[0]==='F'+fdc[1]))hits.push(i)
     continue
    }
   if((!cat||cat===group)&&(!reg||reg===source)&&(exact?r[0]===exact:extraMatch(d,i,q,alt)||regional?.has(fromSource(tab,r)?.key)))hits.push(i)
   continue
  }
  if(onlyNotes&&!(tab==='additives'?kitchen.has(r[0]):fieldNotes.has(r[tab==='crops'?0:1])))continue
  if(cat!==''&&(tab==='crops'?!cropTags(r).some(t=>t.split('·')[0]===cat):tab==='world'||tab==='local'?r[2]!==cat:tab==='sea'?r[0]!==cat:tab==='food'?r[2]!==+cat:tab==='med'?r.year!==cat:!r[3].split(/, */).includes(cat)))continue
  if(reg!==''&&(tab==='additives'?kitchen.get(r[0])?.topic!==reg:tab==='crops'?r[1]!==reg:tab==='med'?r.kind!==reg:!r[8][occ].some(x=>d.areas[x][1]===+reg)))continue
  if(ndb){
   if(referenceNumber(r[0])===ndb[1])hits.push(i)
  }else if(fdc){
   if(String(r[0])===fdc[1])hits.push(i)
  }else if(!q||d.idx[i].includes(q)||(tab==='food'&&alt&&d.idx[i].includes(alt))||regional?.has(fromSource(tab,r)?.key))hits.push(i)
 }
 if(q||tab==='crops'||tab==='additives'){
  const rank=i=>{
   if(d.meta)return extraRank(d,i,q)
   const r=d.rows[i],isBot=tab==='crops'||tab==='world'
   const sci=isBot?r[tab==='crops'?0:1]:null,linked=isBot?matches.get(sci):null
   if(tab==='food'){
    const [name,state]=foodLabel(r)
    if(name===q||fdc)return -2
    if(name?.includes(q))return -1
    if(state&&searchKey('food',state).includes(q))return 1
   }
   if(tab==='additives'){
    const n=kitchen.get(r[0])
    if(!q)return n?.order??999
    if(searchKey(tab,r[0])===q||n?.aliases.some(a=>searchKey(tab,a)===q))return -2
    if(n&&searchKey(tab,r[0]).startsWith(q))return -1
    if(n&&n.aliases.some(a=>searchKey(tab,a).includes(q)))return 1
    if(n)return 4
   }
   if(!q)return fieldNotes.has(sci)&&container.credits?.[assetKey(sci)]?0:linked?1:container.credits?.[assetKey(sci)]?3:4
   const primary=isBot?[sci,...(fieldNotes.get(sci)?.names.split(' ')||[]),...lookup(sci).slice(2),linked?.name,tab==='crops'?r[2]:r[12],tab==='crops'?r[3]:r[13]]:tab==='med'?[r.name]:tab==='sea'?[r[2],r[4],r[6],fromSource(tab,r)?.name]:tab==='additives'?[r[0],r[1],r[2]]:[r[1],r[0]]
   if(primary.some(n=>n&&searchKey(tab,n)===q))return 0
   if(sci&&varieties[user]===sci||['food','forms'].includes(tab)&&searchKey(tab,r[1])===q+' food product')return 1
   if(linked)return 2
   if(primary.some(n=>n&&searchKey(tab,n).startsWith(q)))return 3
   return 5
  }
  const order=new Map(hits.map(i=>[i,rank(i)]))
  hits.sort((a,b)=>order.get(a)-order.get(b))
 }
 return {term,hits}
}
export async function quickResults(query,withCards,hasProfiles=false){
 const el=$('#quick')
 if(!el||!norm(query))return
 const results=await Promise.all(quickPriority.map(async tab=>{
  try{
   const d=await data(tab)
   if(el!==$('#quick'))return null
   const {hits}=collate(tab,d,query)
   return hits.length?{d,tab,hits}:null
  }catch{return {failed:true}}
 }))
 if(el!==$('#quick'))return
 const valid=results.filter(t=>t&&!t.failed)
 const issues=results.some(t=>t?.failed)?'<small>部分名录未载入，可到全球名录重试。</small>':''
 if(!valid.length){el.innerHTML=medSearchNote(query,true)+issues+(withCards||hasProfiles?'':empty('暂时没找到相关记录','试试学名、英文或更短的名称。',btn('reset','查看全部','pill')));return}
 const chips=valid.map(({tab,hits})=>btn('extend:'+tab,tabs[tab]+' <b>'+amount(hits.length)+'</b> '+icon('ChevronRight',14),'pill')).join('')
 const preview=valid.filter(({tab})=>!(tab==='world'&&valid[0].tab==='crops'&&valid.length>2)).slice(0,3).map(({tab,d,hits})=>inlineRecord(d,tab,hits[0])).join('')
 el.innerHTML=medSearchNote(query,true)+'<div class="quickHead"><strong>'+icon('Globe2',17)+' 全球名录</strong>'+chips+'</div>'+issues+(withCards?'':'<div class="records quickRecords">'+preview+'</div>')
}
export async function atlasResults(facets=false){
 const {tab,query,cat,reg,limit,notes,area,occ,geo}=atlas,el=$('#records')
 if(!el)return
 try{
 const d=await data(tab)
 if(el!==$('#records')||tab!==atlas.tab)return
 if(facets)$('#facets').innerHTML=d.meta?extraFacets(tab,d,cat,reg):tab==='crops'?select('cat','各类用途',Object.entries(cropCats),cat)+select('reg','全部科',d.families,reg):tab==='world'?select('cat','所有科',d.families,cat)+select('reg',occ===1?'引入地区':'原生地区',d.regions.map((x,i)=>[i,x]).sort((a,b)=>a[1].localeCompare(b[1],'zh')),reg):tab==='local'?select('cat','全部样品类',unique(d.rows.map(r=>r[2])),cat):tab==='sea'?select('cat','全部水产类',Object.entries(seaCats),cat):tab==='forms'?btn('formRoot',icon('Shapes',17)+' 从总类浏览','pill'):tab==='food'?select('cat','所有食品类',foodGroups.map((x,i)=>[i,x]),cat):tab==='med'?select('cat','全部年份',unique(herbs.map(h=>h.year)),cat)+select('reg','所有形态',unique(herbs.map(h=>h.kind)),reg):select('reg','全部笔记主题',kitchenTopics,reg)+select('cat','全部功能标签',Object.entries(classNames),cat)
 if(query!==atlas.query||cat!==atlas.cat||reg!==atlas.reg||limit!==atlas.limit||notes!==atlas.notes||area!==atlas.area||occ!==atlas.occ||geo!==atlas.geo)return
 const {hits:all,term}=collate(tab,d,query,cat,reg,notes,occ)
 if(tab==='med')for(const el of document.querySelectorAll('.lawYears button'))el.setAttribute('aria-pressed',el.dataset.act==='batch:'+cat)
 if(tab==='world')$('#geomount').innerHTML=globe(d,container.earth,atlas,all)
 const visible=tab==='med'?herbs.length:limit
 const hits=area===''?all:all.filter(idx=>d.rows[idx][8][occ].includes(+area))
 const reset=cat||reg!==''||area!==''||occ||query||notes?btn('resetAtlas','重置条件','textbutton'):''
 el.innerHTML=(tab==='med'?medSearchNote(query):'')+'<div class="resultsHeading"><span role="status">'+(term!==query?'同时按 “'+esc(term)+'” 检索 · ':'')+'找到 <b>'+amount(hits.length)+'</b> 条</span><div class="actions">'+(['crops','world','additives'].includes(tab)?'<button class="pill noteFilter '+(notes?'on':'')+'" aria-pressed="'+notes+'" data-act="onlyNotes">'+(tab==='additives'?icon('BookOpen',15)+' 原理笔记':icon('Wind',15)+' 风味笔记')+'</button>':'')+reset+'</div>'+'</div>'+(hits.length?'<div class="records">'+hits.slice(0,visible).map(i=>renderRow(d,tab,i)).join('')+'</div>'+(hits.length>visible?btn('moreAtlas','再看 '+Math.min(36,hits.length-limit)+' 条 '+icon('ChevronDown',16),'pill more'):''):empty('这个条件下还没找到','可以换用英文、学名或更短的关键词。',btn('resetAtlas','查看全部','pill')))
 }catch(err){console.error(err);if($('#records')===el)el.innerHTML=empty('名录暂时没有加载成功','请检查文件是否齐全，或稍后再试。',btn('retryAtlas','重新加载','pill'))}
}
export async function taxonIndex(p){const d=await data('world');return d.rows.findIndex(r=>r[1]===p.taxon)}
export function attachedFolio(tab,i){return fromSource(tab,container[tab]?.rows[i])}
export function recordPath({type,tab,id}){
 if(type!=='record')return ''
 const row=container[tab]?.rows[id]
 if(!row)return ''
 return '/'+tab+'/'+encodeURIComponent(sourceUid(tab,row))
}
export async function recordByUid(tab,uid){
 const d=await data(tab)
 if(!d.sourceIndex)d.sourceIndex=new Map(d.rows.map((r,i)=>[sourceUid(tab,r),i]))
 const id=d.sourceIndex.get(uid)
 if(id===undefined)throw Error('未找到原始记录')
 return {type:'record',tab,id}
}
export function recordHtml(tab,i,back=false,slide){
 const d=container[tab],r=d.rows[i]
 let title,sub,content,plate
 if(extraTitles[tab]){
  ;({title,sub,content,plate}=extraDetail(tab,i,d,shortFact))
 }else if(tab==='world'){
  const [id,sci,family,order,life,author,lsid,refs,areas,toxic,cult,status,cn,en]=r
  plate=matches.get(sci)
  title=cn||fieldNotes.get(sci)?.label||lookup(sci)[2]||plate?.name||en||lookup(sci)[3]||sci;sub=sci+' '+author
  const areaText=areas.map((set,idx)=>{
   let names=unique(set.map(a=>d.regions[d.areas[a][1]]))
   return names.length?'<details><summary>'+['原生','引入','存疑','当地已消失'][idx]+' · '+names.length+' 个地区</summary><p>'+names.map(esc).join('、')+'</p><p class="meta">'+set.map(a=>esc(container.earth.polygons[a][1])+'（'+esc(d.areas[a][0])+'）').join(' · ')+'</p></details>':''
  }).join('')
  content=(plate&&plate.sci!==sci?'<p>详卡沿用 '+esc(plate.sci)+'。本页按 WCFP 的分类口径显示'+(plate.id===34?'较广的物种（栽培萝卜所在的物种层级，并非特指野生型）':'对应分类名称')+'。</p>':'')+'<div class="warning">'+(risky(sci,toxic)?'该物种另有毒物用途记录，未指明部位。':'')+'食用文献可能仅涉及特定部位、加工方法或特定地区。请勿据此采集或试吃。</div>'+
   fieldHtml(sci)+speciesLinks(sci)+seedPanel(sci,container.seedlinks[sci])+'<dl>'+shortFact('英文俗名',en)+shortFact('生活型',habit(life))+shortFact('目',txt(d.names[order],order))+shortFact('科',txt(d.names[family],family))+shortFact('属',txt(d.names[sci.split(' ')[0]],sci.split(' ')[0]))+shortFact('WCFP ID',String(id))+(status?shortFact('红色名录代码（数据快照）',status):'')+(cult?shortFact('GRIN 栽培记录','有'):'' )+'</dl>'+
   botanicalNote(container,d,tab,sci)+observed(sci,container.biology)+btn('family:'+family,'逛逛同科植物 '+icon('ArrowRight',15),'pill')+'<h3>地理分布</h3>'+rangeMap(d,container.earth,areas)+(areaText||'<p>此版本没有分布记录。</p>')+'<h3>食用记录文献</h3><div class="refs" role="region" aria-label="食用记录文献" tabindex="0">'+esc(refs.map(k=>d.refs[k]).join('; ')||'见原数据')+'</div><div class="sources">'+link(docUrl,'WCFP 2026 v3 · CC BY 4.0')+(lsid?link('https://www.ipni.org/n/'+encodeURIComponent(lsid),'IPNI 名称索引'):'')+link('https://powo.science.kew.org/results?q='+encodeURIComponent(sci),'Kew · 植物学检索')+link('https://www.inaturalist.org/taxa/search?q='+encodeURIComponent(sci),'iNaturalist · 观察图像')+'</div>'
 }else if(tab==='crops'){
  const [sc,family,cn,en,uses,id,eng,others,risk]=r
  plate=matches.get(sc);title=cn||fieldNotes.get(sc)?.label||lookup(sc)[2]||plate?.name||eng||en||sc;sub=sc
  content='<div class="warning">'+(risky(sc,risk)?'该物种另有毒物用途记录，未指明部位。':'')+'用途仅为文献记录，可能涉及特定部位或工业处理。不可用于指导采食。</div>'+fieldHtml(sc)+speciesLinks(sc)+seedPanel(sc,container.seedlinks[sc])+'<dl>'+(bio(sc)?.[0]?shortFact('生活型',habit(bio(sc)[0])):'')+shortFact('科',txt(translateFamily(family),family))+shortFact('英文名',unique([en,eng,others].filter(Boolean)).join(' · '))+'</dl>'+observed(sc,container.biology)+'<h3>作物用途</h3>'+(id!=null?'<p>SAGHAS #'+id+' · '+(uses.filter(t=>t!=='GVS').join('、')||'本索引未细分')+'</p>'+link('https://doi.org/10.23708/LK5VUI','Davy 等，2026 · SAGHAS'):'')+
   botanicalNote(container,d,tab,sc)+(uses.includes('GVS')?'<p>列入全球蔬菜物种数据集。</p>'+link('https://doi.org/10.6084/m9.figshare.30556073.v1','van Zonneveld 等 · GVS'):'')+
   '<p class="meta">CC BY 4.0 · 字段节选并翻译，调味包括香气与其他调味用途，未指定用量。</p><div class="actions">'+(risk!=null?btn('cropWorld:'+i,'查分布与文献 '+icon('ArrowRight',16),'pill'):'')+btn('cropFamily:'+family,'同科作物','pill')+'</div>'
 }else if(tab==='sea'){
  title=r[6]||r[4]||r[2];sub=r[2]+' · '+seaCats[r[0]]
  const images=guideImages(container,r[2])
  content='<div class="warning">'+(r[1]?esc(special[r[1]])+'（'+r[1]+'），请查看原始条目。':'')+'这里汇集 FDA 名称与分类资料，不能判断物种食用安全、准入或保护状态。</div>'+(images?'<div class="speciesLinks">'+images+'</div>':'')+'<dl>'+shortFact('英文市场名字段',r[3])+shortFact('英文俗名字段',r[4])+'</dl>'+aquaticNote(container,d,r[2])+link(seaUrl+r[5],'FDA · 核对名称限制与原始条目')+link('https://www.gbif.org/species/search?q='+encodeURIComponent(r[2]),'GBIF · 分类与观察记录')
 }else if(tab==='local'){
  title=r[1];sub=r[6]+' · '+r[0]+' · '+r[2]
  content='<p>'+esc(r[4])+'</p>'+(r[3]?'<p>俗名　'+esc(r[3])+'</p>':'')+'<p>'+esc(r[5])+'</p><p>'+basisNote(r[0])+'缺失保留为 —。</p>'+waterLine(tab,r[0])+'<dl class="nutri">'+labels.map((s,j)=>shortFact(({1:'粗蛋白 g',2:'粗脂肪 g'})[j]||s,r[j+7]??'—')).join('')+'</dl>'+link(localUrl,'食品营养成分资料集 · 原始数据')
 }else if(tab==='forms'){
  title=r[1];sub='FOODON:'+r[0]
  const relations=(name,ids)=>ids.length?'<h3>'+name+' · '+ids.length+'</h3><div class="relations">'+ids.map(j=>btn('record:'+j,esc(d.rows[j][1])+icon('ChevronRight',15))).join('')+'</div>':''
  const heading=fromSource(tab,r)?'<dl>'+shortFact('分类原名',title)+shortFact('标识符','FOODON:'+r[0])+'</dl>':''
  content=heading+relations('上级分类',r[2].map(k=>d.byCode.get(k)))+relations('下级分类',d.children.get(r[0])||[])+'<p>FoodOn 2026-09-20，提取食物材料分支中显式的直接上下级关系。分类记录不代表可食性。</p>'+link('https://www.ebi.ac.uk/ols4/ontologies/foodon/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FFOODON_'+r[0],'FoodOn 术语与关系')
 }else if(tab==='food'){
  title=r[1];sub=foodGroups[r[2]]+' · USDA SR Legacy · FDC '+r[0]
  content='<p>'+basisNote(r[0])+'缺失值保留为空缺。请留意原记录中的生熟状态和加工方式。</p>'+waterLine(tab,r[0])+'<dl class="nutri">'+labels.map((s,j)=>shortFact(s,r[j+3]==null?'—':String(r[j+3]))).join('')+'</dl>'+link(foodUrl+'food-details/'+r[0]+'/nutrients','USDA 原始营养记录')
 }else if(tab==='additives'){
  const note=kitchen.get(r[0])
  const chinese=note?.name||r[1]
  title=txt(r[0],chinese||r[2]);sub=chinese?r[2]:''
  plate=note?.plate||plates.find(p=>p.alias.split(' ').includes(r[0]))
  content=noteHtml(r[0],d.byCode)+'<h3>来源库功能分类</h3><p>'+esc(funcs(r[3]))+'</p><div class="warning">名称、原料和功能需要结合细分编码核对。分类标签由 Open Food Facts 提供，可能不全或存在偏差。请勿据此判断法规许可或使用剂量。</div>'+link('https://www.fao.org/food/food-safety-quality/scientific-advice/jecfa/jecfa-additives/en/','FAO / JECFA · 添加剂规格检索')+link(offUrl,'Open Food Facts · ODbL 1.0')+(r[4]?link('https://www.wikidata.org/wiki/'+r[4],'Wikidata · '+r[4]):'')+link('https://www.fao.org/gsfaonline/','Codex GSFA 参考库')
 }else{
  title=r.name;sub=r.year+' 年文件 · 中国食药物质';plate=r.plate
  const extraSources={
   '木瓜':['https://kexie.thnet.gov.cn/kexie/kpzs/202408/f66fb366036a49e49778ca06a2d57526.shtml','广州市天河区科协 · 两种木瓜'],
   '黄芥子':['https://www.dayi.org.cn/cmedical/301424','中国医药信息查询平台 · 芥子辨名'],
   '藿香':['https://anan.gov.cn/anan/yydg/202208/8acf4a3461154cb495794b8187c17fee.shtml','安安网 · 区分两种藿香'],
   '覆盆子':['https://zwy.njucm.edu.cn/2019/0507/c5052a72639/pagem.htm','南京中医药大学 · 掌叶覆盆子'],
   '杏仁（甜、苦）':['https://www.cfs.gov.hk/english/multimedia/multimedia_avr/files/fs13.pdf','香港食物安全中心 · 天然毒素'],
   '蜂蜜':['https://www.cdc.gov/botulism/prevention/','CDC · 蜂蜜与婴儿食用安全']
  }
  const extra=['橘皮','桔红','化橘红'].includes(r.name)?['https://www.anan.gov.cn/anan/mrkpnew/202406/62109012ccf6444493f6cbc74a17449a.shtml','药品监管科普 · 柑橘类原料']:extraSources[r.name]
  content=medFacts(r,shortFact)
  content+='<div class="observed"><h3>'+icon('Sprout',18)+' 生物观察 · '+r.kind+'</h3><p>'+esc(r.nature)+'</p>'+(r.example?'<p class="example">相关生物举例　<em>'+esc(r.example)+'</em></p>':'')+'<p class="meta">观察笔记用于认识原料，示例和分组不代替文件中的基原、品种与部位要求。</p>'+(r.example?'<div class="actions">'+(!['动物来源','藻菌'].includes(r.kind)?btn('medPlant:'+i,'查相关植物 '+icon('ArrowRight',15),'pill'):'')+link('https://www.gbif.org/species/search?q='+encodeURIComponent(r.example),'GBIF · 物种检索')+'</div>':'')+(extra?link(...extra):'')+'</div>'
 }
 const topic=fromSource(tab,r)
 if(tab==='gb')content=aromaticDetail(container.aromatics,r[0])+content
 if(tab==='gb'||tab==='additives')content+=appendixDetail(container.substances,r[0])
 if(tab==='world'||tab==='crops'){
  const sci=tab==='world'?r[1]:r[0]
  if(topic?.sci!==sci||!hasFolios())content+=plantAssays(container.phytochem,container.constituents,sci)
 }
 content=sameTitle(tab,r)+content
 const quantity=servingPanel(tab,r,container,Boolean(topic&&hasFolios()))
 if(topic&&hasFolios())return folioHtml(topic,{close,back,slide,record:{tab,row:r,title,sub,quantity,body:content,source:tabs[tab],mark:markControl(tab,r)}})
 if(['food','composition','local'].includes(tab))content+=sampleChemistry([[tab,sourceUid(tab,r),title,sub]],tab,sourceUid(tab,r))
 if(quantity)content=quantity+content
 return '<section class="sheet">'+close+(back?btn('back',icon('ArrowLeft',16)+' 返回上一条','textbutton'):'')+'<div class="sheetLabel"><small>'+tabs[tab]+'</small>'+markControl(tab,r)+'</div><h2 id="dialogTitle">'+esc(title)+'</h2><i>'+esc(sub)+'</i>'+(plate?btn('item:'+plate.id,image(plate)+' 关联详卡 · '+plate.name+icon('ChevronRight',16),'recordLink'):'')+content+'</section>'
}

export const formRoot=()=>container.forms.byCode.get('00002403')

export function regionFor(i){return container.world.areas[i][1]}
export async function cropWorld(i){const w=await data('world');return [w.bySpecies.get(container.crops.rows[i][0]),container.crops.rows[i][0]]}

export const relatedCommodity=i=>relatedSpecies(container.codex.rows[i][3])
export const relatedHerb=i=>relatedSpecies(herbs[i].example)
export async function relatedGuide(i){
 const row=(await data('guide')).rows[i]
 return relatedSpecies(guidePlate(row)?.taxon||row[4])
}
async function relatedSpecies(term){
 for(const tab of ['world','crops']){
  const d=await data(tab),index=d.bySpecies.get(term)
  if(index!=null)return {type:'record',tab,id:index}
 }
 return null
}
