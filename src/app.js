import {trail, setPlant, plantShell, plantAddress, plantView, pageHeading} from './growing'
import {options as atlasOptions, referenceBar, takeAddress, readTaking, filterHint} from './atlas-controls'
import {belongs,partName,trailLink,pathsFor} from './plant-map'
import {plantRecords,plateArchive} from './reader'
import {downloadSources} from './credit-list'
import {website} from './edition'
import {changePowder} from './powder'
import {blendMatch,jumpBlend} from './blends'
import './blends.css'
import {isMicroscope,microscopeIntro} from './microscope'
import {originExample,exampleTab,hasOriginCase} from './origin-checks'
import {readChemistry} from './sample-chemistry'
import {regionAddress,readRegions,nameMatch,regionRows} from './regional-names'
import {spinFrom,updateProtein} from './proteins'
import {auditExample,showPair,partner} from './readings'
import {samplesOf,filterSamples,samplePosition,restoreSamples} from './reader'
import './readings.css'
import {observePlates} from './fieldguide'
import {folios, volume, canExplore, savedPlate, shelfPanel, sharedKey, markets, overlap, overlapInfo,matchesRecord,searchFields,revisedTopic} from './folios'
import {folioHtml,ready as foliosReady,loadFolios,viewer,findImage,enlarge,sourceAt,createStudy,studyPage,formsPage} from './reader'
import {balance,balancePage,moveScale,weigh,chooseSample,randomBalance,preset,solve} from './balance'
import {changeSize,hoverPlace,pickRange} from './earth'
import {chemResults,chemState,chemPage,chemMatches,moleculeDetail} from './molecule'
import {tasteWheel,setTaste,wheelMatches,installWheel,updateWheel} from './wheel'
import {wheelTarget} from './wheel-dial'
import {board,sets,plateFromKey,boardItems,table} from './board'
import './style.css'
import './edition.css'
import './pantry.css'
import './folios.css'
import './shape-room.css'
import './fieldguide.css'
import './aromatics.css'
import './lens.css'
import {sectionTeaser,showScan,loadScan,pickSlice,moveSlice,scanPath} from './sections'
import {nutletCatalog,changeNutlet,restoreNutlets,currentNutlets} from './nutlets'
import {seedRuler,measureSeed} from './seed-size'
import {plateChoices,matchingPlate,mediumControl,formCard,plateAddress,readPlateAddress} from './lens'
import './chemistry.css'
import './portion.css'
import './sections.css'
import './closeups.css'
import './form-sheet.css'
import './source-plates.css'
import {setDetail,nextDetail} from './closeups'
import {updatePortion} from './portion'
import {selectInStudy,nextInStudy,pairQuery,readPair} from './shape-room'
import {shelf,setShelf,pantryResults,pantryScreen} from './pantry'
import {topics,topicFor} from './topics'
import {guideNotices} from './catalogs'
import {githubLink,foreword,copyPlate,repository} from './edition'
import {toggleLoupe,closeLoupe} from './plate-loupe'
import {playCover,playPlates,pauseTour,visit,installTour,revealStage} from './promenade'
import {cover,frontMatter,feature,printZoom,movePrint,nextIssue,selectIssue,issueRoute,issueTitle,wordmark} from './journal'
import {plates,byId,unique,norm,herbs,amount} from './data'
import {icon,$,esc,btn,empty,select,rnd,shuffle,toast,read,save} from './ui'
import {cards,close,detail,stage,zoomContent,heart,about} from './content'
import {diagramChange,data as getCatalog,relatedGuide,relatedCommodity,recordName,catalogTotal,tabs,relatedHerb,regionFor,showMarks,toggleMark,markCount,readMarks,quickResults,cropWorld,formRoot,atlas,atlasResults,atlasScreen,setTab,recordHtml,attachedFolio,recordByUid,recordPath,taxonIndex} from './atlas'
import {quiz,game,answer,startQuiz,compare,lab,laboratory} from './play'
import './print.css'
import './growing.css'
import './cover.css'
import './i18n/styles.css'
import './wheel.css'
import './garden.css'
import {namesFor,searchWords,searchKey} from './i18n/catalog'
import {installLanguages, languagePicker, languageQuery, originalAttribute} from './i18n/locale'
import {recoverImages} from './image-recovery'
recoverImages()
document.documentElement.dataset.photos=read('original-photos',false)?'original':'print'
const main=$('main'), dialog=$('#dialog'), zoom=$('#zoom')
const saved=new Set(read('stars',[]).filter(i=>savedPlate(i)))
const savedCount=()=>saved.size+markCount()
const pages={plant:'生长与取用',pantry:'食材总索引',home:'食材图鉴',atlas:'全球名录',lab:'风味实验室',quiz:'猜猜我是谁',saved:'我的收藏',board:'标本桌',wheel:'风味轮',molecules:'风味分子',balance:'种子天平',journal:'柠檬皮'}
const aliases={'香草':'香草香草植物香料','香辛料':'香辛料香料调料调味料','谷豆':'谷豆谷物豆类五谷杂粮','蔬菜':'蔬菜青菜','饮品':'饮料饮品','菌藻':'菌菇藻类蘑菇菌藻'}
const fields=p=>[p.name,p.alias,p.sci,p.taxon,p.en,p.group,aliases[p.group],p.family,...p.parts,...p.notes,p.med,p.med&&'食药同源 药食同源',p.taste,p.chem,p.seed,p.habit,p.kitchen,p.history]
const terms=new Map(folios.map(p=>[p.key,[...fields(p),...p.groups,...searchFields(p),...namesFor(p.name),...searchWords(p)].map(searchKey)]))
const base=()=>({q:'',group:'全部',flavor:'',part:'',family:'',take:'',look:'',art:'any',panel:false,limit:20})
let f=base(),page='home',historyStack=[],active=null,oldFocus=null,zoomState,request=0
const pageHash=()=>location.hash.slice(1).split(/[/?]/)[0]
function address(){
 if(page==='plant')return plantAddress()
 if(page==='home'&&f.look)return plateAddress(f)
 if(page==='home'&&f.group===sharedKey)return regionAddress(f)
 if(page==='home'&&f.take)return takeAddress(f)
 const base=page==='journal'?issueRoute():page==='pantry'&&shelf.topic?'pantry/'+shelf.topic:page==='atlas'&&atlas.tab!=='crops'?'atlas/'+atlas.tab:page
 const q=page==='pantry'?shelf.query:page==='atlas'?atlas.query:''
 return '#'+base+(q?'?'+new URLSearchParams({q}):'')
}
// In WebKit a burst of history writes can exceed the browser's limit. The
// corresponding native fragment navigation still works, including on file:.
// Our caller renders immediately. Do not render twice and lose input focus.
let pendingFragment=''
function writeAddress(hash,replace=false){
 if(location.hash===hash)return
 try{
  if(replace)history.replaceState({},'',hash)
  else history.pushState({},'',hash)
 }catch(error){
  if(error.name!=='SecurityError')throw error
  if(replace)location.replace(hash)
  else location.hash=hash
  pendingFragment=location.href
 }
}
const saveQuery=()=>writeAddress(address(),true)

const brand='<a href="#home" class="brand" data-act="go:home" aria-label="食趣园，回到封面"><span lang="zh-CN" translate="no">食趣园</span></a>'
const inLab=()=>['lab','wheel','molecules'].includes(page)
function nav(){
 const section=inLab()?'lab':['board','plant'].includes(page)?'home':page==='pantry'?'atlas':page
 const compact={home:'图鉴',atlas:'名录',lab:'实验室',balance:'天平',quiz:'竞猜'}
 const sections=['home','atlas','lab','balance','quiz'].map(id=>{
   const cmd=id==='home'?'browse':'go:'+id
   return `<a href="#${id}" data-act="${cmd}" ${section===id?'aria-current="page"':''}><span class="navFull">${pages[id]}</span><span class="navShort">${compact[id]}</span></a>`
 }).join('')
 const runningTitle=page==='home'?'':`<a href="#home" class="masthead" data-act="go:home" aria-label="FlavorFlora 首页">${wordmark}</a>`
 const letterTitle=page==='home'?'<span>写给大人和孩子</span><span>卷首语</span>':'卷首语'
 $('header').innerHTML=`<div class="wrap navbar">
    <div class="identity">${brand}${runningTitle}${btn('letter',letterTitle,'letterLink','卷首语 · 写给大人和孩子')}</div>
    <nav aria-label="主导航">${sections}</nav>
    <div class="navUtility">
      ${btn('find',icon('Search',20),'findNav','搜索食材')}
      ${btn('go:saved',icon('Heart',18)+'<span>我的收藏</span>'+(savedCount()?'<b>'+savedCount()+'</b>':''),'saveNav '+(page==='saved'?'on':''),'我的收藏'+(savedCount()?' '+savedCount():''))}
      ${githubLink()}
      ${languagePicker()}
    </div>
  </div>`
}
$('footer').innerHTML=`<div class="wrap foot">
  <div class="footTitle">${brand}<span lang="en">FlavorFlora</span></div>
  <div class="footLinks">
    ${btn('letter','写在卷首','textbutton')}
    ${btn('go:journal','食材故事','textbutton')}
    <a href="#pantry" data-act="go:pantry" class="textbutton">食材总索引</a>
    ${btn('about','资料来源','textbutton','关于与资料来源')}
    <a href="${repository}/issues/new/choose" class="textbutton" target="_blank" rel="noopener noreferrer">勘误与建议</a>
    ${githubLink()}
  </div>
  ${btn('top',icon('ArrowUp',19),'circle','回到顶部')}
  <div class="footLine"><span>懂得吃，也是一种高级的审美。</span><small>写给大人和孩子的餐桌植物图鉴。仅供科普，请勿据图采食。</small></div>
</div>`
function home(){
 return cover()+`<section class="wrap explore" id="explore" aria-labelledby="catalogTitle">
   <div class="sectionbar">
    <h2 id="catalogTitle" tabindex="-1">食材图鉴 <small>${amount(folios.length)} 张</small></h2>
    <form class="finder" role="search">
      ${icon('Search',20)}
      <input type="search" aria-label="搜索食材" autocomplete="off" id="search" placeholder="搜食材、风味或学名" value="${esc(f.q)}">
      <button class="submit" aria-label="搜索">${icon('ArrowRight',20)}</button>
    </form>
    <div class="tools">
      ${btn('go:board','标本桌','tray')}
      ${btn('random','随机逛逛','random')}
      ${btn('filter','筛选'+icon('SlidersHorizontal',16),'filter '+(f.panel?'on':''))}
    </div>
   </div>
   <div id="options"></div>
   <div id="catalogStatus" class="resultsHeading sr" role="status" aria-atomic="true"></div>
   <div id="list"></div>
   <div id="referenceBar" role="group" aria-label="全球名录"></div>
 </section>`
}
const namesView=()=>f.group===sharedKey&&f.names&&!f.look
function getList(){
 const q=searchKey(f.q)
 const a=folios.filter(p=>
  (f.group==='全部'||(f.group===sharedKey?overlap(p.key,f.market):p.groups.includes(f.group)))&&
  belongs(p,f.take)&&(!f.look||matchingPlate(p,f))&&(!f.flavor||p.notes.includes(f.flavor))&&(!f.family||p.family===f.family)&&(!f.part||p.parts.includes(f.part))&&
  (!q||terms.get(p.key).some(t=>t.includes(q))||(f.look==='blends'&&blendMatch(p.key,q))||(namesView()&&nameMatch(p,samplesOf(p.key),f.q))))
 if(q){
  const rank=p=>p.name===f.q||norm(p.en)===q||norm(p.sci)===q||namesFor(p.name).some(n=>searchKey(n)===q)?-2:p.med===f.q||p.alias.split(' ').some(x=>norm(x)===q)?-1:terms.get(p.key).findIndex(t=>t.includes(q))
  a.sort((a,b)=>rank(a)-rank(b))
 }else if(f.group==='药食同源')a.sort((a,b)=>a.medIndex-b.medIndex)
 return a
}
function filters(){
 const field=(k,items,title)=>select(k,title,unique(folios.flatMap(items)).filter(Boolean).sort((a,b)=>a.localeCompare(b,'zh')),f[k])
 const last=$('.categories')?.scrollLeft||0
 $('#options').innerHTML=atlasOptions(f)+(f.panel?'<div class="filters">'+field('flavor',p=>p.notes,'所有风味')+field('part',p=>p.parts,'细分部位')+field('family',p=>p.family,'所有科属')+btn('reset','清空条件','textbutton')+'</div>':'')
 $('.categories').scrollLeft=last
 const toggle=$('.filter');toggle.setAttribute('aria-expanded',f.panel);toggle.classList.toggle('on',!!(f.panel||f.flavor||f.part||f.family||f.take||f.look))
}
let searchWait
function openForm(p){
 const chosen=p&&matchingPlate(p,f)
 if(!chosen||!foliosReady())return
 const model=f.look==='model',blend=f.look==='blends'
 const scan=f.look==='ct'?'1':undefined
 const slide=chosen.item?0:chosen.slide,panel=chosen.panel
 openPanel(f.group==='药食同源'?{type:'record',tab:'med',id:p.medIndex,slide,scan,panel,model}:{type:'folio',id:p.key,slide,scan,panel,model,blend})
 if(!chosen.item)return
 const study=createStudy(p.key,0)
 selectInStudy(study,1,chosen.slide)
 study.solo=study.focus=1
 zoomState={study,trigger:$('.plateDirectory select',dialog)}
 paintStudy()
}
function homeCards(rows){
 const med=f.group==='药食同源'
 if(!f.look)return cards(rows,saved,med,f.q,true)
 return rows.map((p,i)=>`<article class="card">${heart(p,saved)}${formCard(p,matchingPlate(p,f),i>7,med)}${med?"":trailLink(p.key,true)}</article>`).join('')
}
// Keep navigation to source records available after the plates.
function relatedReading(){
 if(f.look||f.group===sharedKey)return ''
 const topic=topicFor[f.group]
 if(f.group==='药食同源'){
  return '<div class="insights">选录中国食药物质目录中的植物、菌藻及其制品。'+btn('tab:med','核对 '+herbs.length+' 项与公告 '+icon('ArrowRight',16),'textbutton')+'</div>'
 }
 if(!topic)return ''
 const action=(cmd,title)=>btn(cmd,title+' '+icon('ArrowRight',16),'textbutton')
 const spices=topic==='spice'?action('visitBlends','拆开香料包')+action('aromaticIndex','国标天然香料'):''
 return '<div class="insights">'+spices+action('topic:'+topic,'查'+topics[topic]+'原始记录')+'</div>'
}
function list(){
 clearTimeout(searchWait)
 const references=$('#referenceBar')
 if(references.dataset.query!==f.q){
  references.innerHTML=referenceBar(catalogTotal,f.q)
  references.dataset.query=f.q
 }
 if(f.look||namesView()){
  const hash=f.look?plateAddress(f):regionAddress(f)
  if(location.hash!==hash)writeAddress(hash,true)
  if(!foliosReady()){
   const target=$('#list')
   target.innerHTML='<p role="status">正在核对图版…</p>'
   $('.random').disabled=true
   loadFolios(getCatalog).then(()=>{
    if(target.isConnected&&(f.look||namesView()))list()
   },()=>{
    if(target.isConnected&&f.look)target.innerHTML=empty('形态图版加载失败','请检查网络。',btn('retryIndex','重新加载','textbutton'))
   })
   return
  }
 }else if(['plates','regions','parts'].includes(pageHash())||f.group===sharedKey||f.take)writeAddress(address(),true)
 const ps=getList()
 const criteria=[f.q,f.group==='全部'?'':f.group,f.flavor,f.part,partName(f.take),f.family,plateChoices[f.look]?.[0]].filter(Boolean).map(esc)
 const status=$('#catalogStatus')
 const summary=(criteria.join(' · ')||'全部食材')+'，共 <b>'+ps.length+'</b> 张详卡'
 if(status.innerHTML!==summary)status.innerHTML=summary
 const media=f.look?mediumControl(f):''
 const results=media?'<div class="lensHeading">'+media+'</div>':''
 const advisory=f.look==='blends'?'<p class="partHelp">选一份调味料，点开原料图看它来自植物的哪个部位。也可以在搜索框里输入「丁香」或「芫荽籽」，查有哪些配方用到它。每份配料图都标明出处，同名产品用料可能不同。</p>':isMicroscope(f.look)?microscopeIntro(f.look):f.look==='model'?'<p class="partHelp">图中是站内参考图。打开详卡，点「旋转看」前往香港数码中药标本馆，在新窗口拖动、缩放标本。3D 模型需联网加载。</p>':f.look==='detail'?'<p class="partHelp">选图下的小标题放大细节，再点「局部对照」比较两处。切回「全图」查看原来的位置。</p>':f.look==='ct'?'<p class="partHelp">点图打开断层，沿着果实或种子一层层往里看。火麻籽和番茄籽还可以切换三个方向。</p>':f.look==='harvest'?'<p class="partHelp">看一看取的是花、叶、果皮，还是藏在土里的根茎。配图只说明取材部位，食用范围请核对原料名称、基原和地区规定。</p>':''
 const rule=f.look==='seed'?
  (f.art==='study'?'':seedRuler(ps,findImage)+sectionTeaser(ps))+
  (f.art==='source'?'':nutletCatalog(ps)):''
 const expand=!namesView()&&!f.look&&f.q&&norm(f.q)&&!f.part&&!f.take&&!f.family&&!f.flavor
 const comparison=f.group===sharedKey?overlapInfo(f.market,f.names,!f.look,f.q):''
 const exact=ps.some(p=>p.legacy&&fields(byId(p.id)).slice(0,5).map(norm).some(t=>t.includes(norm(f.q))))
 const molecules=expand&&norm(f.q).length>=2?chemMatches(f.q):''
 $('#list').innerHTML=results+filterHint(f)+advisory+rule+(molecules?'<div class="chemLinks">'+molecules+'</div>':'')+(expand?'<section id="quick" aria-live="polite"><p class="meta">正在检索全球名录…</p></section>':'')+comparison+
 (ps.length?(namesView()?'<div class="nameTable"><p class="nameHint">点食材看图版，点各地的名称核对原记录。每列先列三条，搜索命中的样本排在前面。中国疾控中心的成分表需联网查看。</p>'+regionRows(ps.slice(0,f.limit),samplesOf,f.q)+'</div>':'<div class="grid">'+homeCards(ps.slice(0,f.limit))+'</div>')+(ps.length>f.limit?btn('more','加载更多　'+Math.min(ps.length,f.limit)+' / '+ps.length+icon('ChevronDown',17),'pill more'):''):expand||(f.group===sharedKey&&hasOriginCase(f.q))?'':f.look?empty('当前条件下还没有这种图','换个形态，或回到食材默认图版。',btn('clearLook','回到默认图版','textbutton')):empty('详卡里暂时没找到','试试其他名称，或在全球名录里继续找。',btn('reset','回到全部','pill')))+
 relatedReading()
 if(expand)searchWait=setTimeout(()=>quickResults(f.q,exact||!!molecules,!!ps.length),195)
 $('.random').disabled=!ps.some(canExplore)
}
function savedScreen(){
 const ps=[...saved].reverse().map(savedPlate)
 const library=markCount()?'<h2>名录记录 <small>'+markCount()+'</small></h2><div class="records" id="savedRecords"><p class="loading">正在打开收藏…</p></div>':''
 const profiles=ps.length?(markCount()?'<h2>食材详卡 <small>'+ps.length+'</small></h2>':'')+'<div class="grid">'+cards(ps,saved)+'</div>':''
 return '<div class="wrap inner saved"><div class="sectionbar"><h1>我的收藏 <small>'+savedCount()+'</small></h1>'+btn('browse','继续逛逛 '+icon('MoveRight',21),'readFeature')+'</div><p class="meta">收藏保存在这个浏览器里。</p>'+(savedCount()?library+profiles:empty('还没有收藏的食材','点图鉴里的小爱心，也能收藏全球名录里的记录。',btn('browse','去看食材图鉴','pill on')))+'</div>'
}
function refreshSaved(){
 nav()
 if(page==='saved'){main.innerHTML=savedScreen();showMarks(refreshSaved)}
}
// A plant address points to an observed stage. Changing an image updates the
// link in place. Back returns to the previous plant or filtered index.
let returnTo=null
function enterPlant(key,stage){
 if(!volume.has(key))return
 if(page!=='plant')returnTo=page==='home'?{state:{...f},top:window.scrollY,key}:null
 setPlant(key,stage)
 go('plant')
}
async function paintPlant(){
 const host=$('#journey'),key=trail.key
 if(!host)return
 if(!foliosReady()){
  try{await loadFolios(getCatalog)}catch{
   if(host.isConnected)host.innerHTML=empty('这组图版还没载入','请检查网络，或打开离线版。',btn('retryPlant','重新加载','textbutton'))
   return
  }
 }
 if(!host.isConnected||page!=='plant'||trail.key!==key)return
 closeLoupe()
 host.innerHTML=plantView(...plantRecords(key))
}
function changePlantStep(position,target,automatic=false){
 if(!automatic)pauseTour()
 if(!Number.isInteger(position)||!pathsFor(trail.key)[position]||!foliosReady())return
 const direction=position>trail.at?1:-1
 trail.at=position
 writeAddress(plantAddress(),true)
 document.title=pageHeading()+' · 食趣园 FlavorFlora'
 $('.plantAddress')?.remove()
 paintPlant()
 revealStage(direction)
 if(automatic)return
 const which=target?.closest?.('.growingPager')?(originalAttribute(target,'aria-label')||''):''
 const button=which?$('.growingPager [aria-label="'+which+'"]:not(:disabled)'):null
 const next=button||$('.bud[aria-current="step"]')
 next?.focus({preventScroll:true})
 const lead=$('.growingLead')
 if(lead&&lead.getBoundingClientRect().top<-70)lead.scrollIntoView({block:'start',behavior:'instant'})
}
async function copyPlant(){
 const share=website+languageQuery()+plantAddress()
 try{await navigator.clipboard.writeText(share);toast('已复制这幅图版的链接')}
 catch{
  $('.plantAddress')?.remove()
  $('.readerLine').insertAdjacentHTML('afterend','<input readonly class="plantAddress" aria-label="复制图版地址">')
  const input=$('.plantAddress')
  input.value=share;input.select()
 }
}
function render(){
 closeLoupe()
 pauseTour()
 document.body.dataset.page=page
 nav();main.innerHTML=({home,plant:plantShell,pantry:pantryScreen,journal:feature,board:table,lab:laboratory,wheel:tasteWheel,molecules:chemPage,balance:balancePage,quiz:game,atlas:atlasScreen,saved:savedScreen})[page]()
 if(page==='home'){filters();list()}
 if(page==='plant'){pages.plant=pageHeading();paintPlant()}
 if(page==='balance')moveScale(balance.count)
 if(page==='atlas')atlasResults(true)
 if(page==='pantry'&&shelf.topic)pantryResults()
 if(page==='saved')showMarks(refreshSaved)
 pages.journal=issueTitle()
 document.title=page==='home'?'食趣园 FlavorFlora · 食物的前世今生':(page==='pantry'&&shelf.topic?topics[shelf.topic]+' · ':page==='atlas'?tabs[atlas.tab]+' · ':'')+pages[page]+' · 食趣园 FlavorFlora'
}
function go(next,top=true){
 request++
 if(dialog.open)hide(false)
 page=Object.hasOwn(pages,next)?next:'home'
 writeAddress(address())
 render()
 if(top){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}
}
function openPanel(obj,record=true){
 const ticket=++request
 if(!dialog.open){oldFocus=document.activeElement;historyStack=[]}
 if(active&&record)historyStack.push({...active,nutlets:currentNutlets(dialog),scroll:dialog.scrollTop,samplePosition:samplePosition(dialog)})
 active=obj
 const p=obj.type==='folio'?volume.get(obj.id):obj.type==='record'?attachedFolio(obj.tab,obj.id):null
 function show(html,full=false){
  if(ticket!==request)return
  dialog.className=obj.type+(full?' publication':'')
  dialog.innerHTML=html
  dialog.prepend($('.close',dialog))
  if(!dialog.open)dialog.showModal()
  document.body.classList.add('locked')
  $('.close',dialog).focus({preventScroll:true})
  if(full&&obj.panel)setDetail($('.viewPage',dialog),obj.panel)
  if(full){
   restoreSamples(dialog,obj.samplePosition)
   revealPlate(dialog)
  }
  dialog.scrollTop=obj.scroll||0
  if(full&&obj.nutlets&&!obj.pair&&!obj.forms&&!obj.scan&&!obj.panel)restoreNutlets(dialog,obj.nutlets,obj.scroll==null)
  if(full&&obj.blend&&obj.scroll==null)jumpBlend(dialog)
  if(full&&obj.model&&!obj.scroll){
   const target=$('.museumModel a',dialog)
   if(target){
    $('.plateTools',dialog)?.after(target.closest('.museumModel'))
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'nearest',behavior:'instant'})
   }
  }
 }
 function paint(){
  const back=historyStack.length
  if(obj.imageKey&&p&&foliosReady()){
   obj.slide=findImage(p.key,obj.imageKey)
   if(obj.slide==null)delete obj.panel
   delete obj.imageKey
  }
  if(obj.type==='folio')show(folioHtml(p,{close,back,heart:heart(p,saved,false),slide:obj.slide}),true)
  else if(obj.type==='record')show(recordHtml(obj.tab,obj.id,back,obj.slide),!!p&&foliosReady())
  else if(obj.type==='item')show(detail(byId(obj.id),saved,back))
  else if(obj.type==='letter')show(foreword(close))
  else if(obj.type==='molecule')show(moleculeDetail(obj.id,back,close))
  else show(about())
  if(p&&obj.forms&&foliosReady()&&!obj.pair){
   delete obj.forms
   startSheet(p.key,$('.sheetOpen',dialog))
   return
  }
  if(p&&obj.scan&&foliosReady()&&!obj.pair)showScan(dialog,obj.scan)
  if(p&&obj.pair&&foliosReady()){
   const study=createStudy(p.key)
   const selected=study&&readPair(p.key,study.deck,obj.pair,findImage)
   delete obj.pair
   if(selected){
    study.selected=selected
    zoomState={study,trigger:$('.pickStudy',dialog)}
    paintStudy()
   }
  }
 }
 if(p&&!foliosReady()){
  show('<section class="sheet">'+close+'<h2 id="dialogTitle">'+esc(p.name)+'</h2><p role="status">正在打开图版…</p></section>')
  loadFolios(getCatalog).then(()=>{if(ticket===request)paint()},()=>{
   if(ticket!==request)return
   if(obj.type==='record')paint()
   else show('<section class="sheet">'+close+'<h2 id="dialogTitle">'+esc(p.name)+'</h2><p>图版未载入，请检查连接或离线文件。</p>'+btn('retryFolio','重新打开','pill')+'</section>')
  })
 }else paint()
}
function startSheet(key,trigger,sourceOpen){
 if($('.folioSpread',dialog)?.dataset.key!==key)return
 const current=Number($('[data-plate-list]',dialog)?.dataset.start)||0
 const state=createStudy(key,current)
 if(!state)return
 paintSheet({state,current,trigger,scroll:0,sourceOpen},sourceOpen?'.sourcePlates summary':null)
}
function paintSheet(sheet,target){
 zoomState={sheet}
 zoom.innerHTML=btn('unzoom',icon('X',22),'circle close','关闭形态图册')+formsPage(sheet)
 zoom.setAttribute('aria-labelledby','zoomTitle')
 if(!zoom.open)zoom.showModal()
 const button=target&&$(target,zoom)
 ;(button||$('.close',zoom)).focus({preventScroll:true})
 zoom.scrollTop=sheet.scroll
}
function keepSheet(sheet){
 sheet.expanded=$('.sheetMore',zoom)?.open
 const sources=$('.sourcePlates',zoom)
 if(sources)sheet.sourceOpen=sources.open
 sheet.scroll=zoom.scrollTop
}
function toggleSheetPair(){
 const sheet=zoomState?.sheet
 if(!sheet)return
 keepSheet(sheet)
 sheet.chosen=sheet.chosen?null:[]
 paintSheet(sheet,'.sheetCompare')
}
function chooseForm(i,el){
 const sheet=zoomState?.sheet
 if(!sheet)return
 const {state,chosen,trigger}=sheet
 const item=state.deck[i]
 if(!item)return
 keepSheet(sheet)
 sheet.target='[data-act="chooseForm:'+i+'"]'+(el.dataset.panel?'[data-panel="'+el.dataset.panel+'"]':'')
 if(chosen){
  if(!chosen.length||chosen[0]===i){
   sheet.chosen=chosen.length?[]:[i]
   paintSheet(sheet,sheet.target)
   return
  }
  const study={...state,selected:[chosen[0],i]}
  sheet.chosen=null
  zoomState={study,trigger,backSheet:sheet}
  paintStudy()
 }else if(item.sketch){
  const study={...state,selected:[state.selected[0],i],solo:1,focus:1}
  zoomState={study,trigger,backSheet:sheet}
  paintStudy()
 }else zoomFolio(state.p.key,i,el.dataset.panel,sheet)
}
function sheetReturn(){
 return zoomState?.backSheet?btn('returnToForms',icon('ArrowLeft',16)+'形态图册','sheetReturn','返回形态图册'):''
}
function zoomFolio(key,pos,panel,backSheet=zoom.open?zoomState?.backSheet:null){
 const count=volume.get(key).count
 const index=(pos+count)%count
 zoomState={key,pos:index,panel,backSheet,owner:active}
 zoom.innerHTML=btn('unzoom',icon('X',22),'circle close','关闭大图')+sheetReturn()+enlarge(key,index)
 zoom.scrollTop=0
 if(panel)setDetail(zoom,panel)
 if(!zoom.open)zoom.showModal()
 $('.close',zoom).focus({preventScroll:true})
}
function paintStudy(target){
 const state=zoomState.study,at=zoom.scrollTop
 zoom.innerHTML=btn('unzoom',icon('X',22),'circle close','关闭对照')+sheetReturn()+studyPage(state)
 if(!zoom.open)zoom.showModal()
 const control=target&&$(target,zoom)
 ;(control||$('.close',zoom)).focus({preventScroll:true})
 zoom.scrollTop=target?at:0
}
function editStudy(action,i,step){
 const state=zoomState?.study
 if(!state)return
 let target='[data-act="'+action+':'+i+'"]'
 if(action==='studyPick')selectInStudy(state,state.focus,i)
 if(action==='flipStudy'){
  nextInStudy(state,i,step)
  target='[data-act="flipStudy:'+i+':'+step+'"]'
 }
 if(action==='studySide')state.focus=i
 if(action==='studyFocus'){
  state.solo=state.solo==null?i:null
  state.focus=i
 }
 paintStudy(target)
 if(action==='studyPick'||action==='studyFocus')zoom.scrollTop=0
}
// Shared links and sample selections may open on the last image. Scroll only
// the thumbnails so the caption, keyboard focus and reading position stay put.
function revealPlate(root,left=0){
 const strip=$('.proofStrip',root)
 const target=strip&&$('[aria-pressed="true"]',strip)
 if(!target)return
 strip.scrollLeft=left
 const rect=target.getBoundingClientRect()
 const track=strip.getBoundingClientRect()
 if(rect.left<track.left)strip.scrollLeft+=Math.floor(rect.left-track.left)
 else if(rect.right>track.right)strip.scrollLeft+=Math.ceil(rect.right-track.right)
 return target
}
// Phone keyboards and taps can scroll a long caption into view, leaving
// the very image being compared above the top edge. Keep both in sight.
function revealDetail(root,control){
 const box=root.closest('dialog')
 const frame=$('.detailFrame',root)
 if(!box?.open||!frame)return
 const view=box.getBoundingClientRect()
 const photo=frame.getBoundingClientRect()
 const tab=control.getBoundingClientRect()
 const overflow=tab.bottom-view.bottom+8
 const move=photo.top-view.top-52
 if(move<0)box.scrollTop+=Math.ceil(Math.max(move,overflow))
 else if(overflow>0)box.scrollTop+=Math.ceil(overflow)
}
function goView(key,slide,focus='strip',panel,group){
 const node=$('.folioViews',dialog)
 if(!node||$('.folioSpread',dialog)?.dataset.key!==key)return
 if(!Number.isInteger(slide)||slide<0||slide>=volume.get(key).count)return
 const left=$('.proofStrip',node)?.scrollLeft||0
 const initial=Number($('.viewPage',node).dataset.initial)
 active.slide=slide
 active.panel=panel
 $('.shareAddress',dialog)?.remove()
 node.innerHTML=viewer(key,slide,initial)
 if(panel)setDetail(node,panel)
 const target=revealPlate(node,left)
 if(target){
  const mark=focus==='reference'?(Array.from(node.querySelectorAll('.researchStrip [aria-pressed="true"]')).find(button=>button.closest('.researchStep')?.getAttribute('aria-label')===group)||$('.researchStrip [aria-pressed="true"]',node)):null
  const control=mark|| (focus==='list'?$('[data-plate-list]',node):focus==='photo'?$('.viewZoom',node):focus==='stage'?$('.stageLinks [aria-pressed="true"]',node)||target:target)
  if(mark&&panel)revealDetail(node,mark)
  control.focus({preventScroll:true})
 }
}
function changePlate(select){
 const key=select.dataset.plateList
 const i=Number(select.value),start=Number(select.dataset.start)
 if(i<volume.get(key).count)return goView(key,i,'list')
 select.value=String(start)
 const study=createStudy(key,start)
 if(!study?.deck[i]?.sketch)return
 selectInStudy(study,1,i)
 study.solo=study.focus=1
 zoomState={study,trigger:select}
 paintStudy()
}
// A horizontal swipe changes the picture only. Let the browser keep vertical
// reading, pinch-zoom and taps on the enlarged-image control.
let swipe=null
dialog.addEventListener('touchstart',e=>{
 const target=e.target.closest?.('.viewZoom')
 const finger=e.touches[0]
 swipe=target&&e.touches.length===1?{target,x:finger.clientX,y:finger.clientY}:null
},{passive:true})
dialog.addEventListener('touchcancel',()=>{swipe=null})
dialog.addEventListener('touchend',e=>{
 const start=swipe
 swipe=null
 if(!start?.target.isConnected||e.touches.length||!e.changedTouches.length)return
 const finger=e.changedTouches[0],dx=finger.clientX-start.x,dy=finger.clientY-start.y
 if(Math.abs(dx)<Math.max(44,Math.abs(dy)*1.6))return
 const list=$('[data-plate-list]',dialog)
 if(!list)return
 const key=list.dataset.plateList,n=volume.get(key).count
 if(n<2)return
 if(e.cancelable)e.preventDefault()
 goView(key,(Number(list.dataset.start)+n+(dx>0?-1:1))%n,'photo')
},{passive:false})
function activeImage(){
 const node=$('.viewPage',dialog)
 if(!node)return ''
 const panel=$('.detailKeys',node)?.dataset.panel
 const region=panel&&panel!=='whole'?'&panel='+encodeURIComponent(panel):''
 return region||active.slide!==undefined&&active.slide!==Number(node.dataset.initial)
  ?'?image='+encodeURIComponent(node.dataset.image)+region:''
}
function hide(restore=true){
 if(restore && ['folio','food','letter'].includes(pageHash()))writeAddress('#'+page,true)
 request++;zoom.close();dialog.close();document.body.classList.remove('locked');active=null;historyStack=[]
 if(restore&&oldFocus?.isConnected)oldFocus.focus({preventScroll:true})
}
function showZoom(id,idx){
 zoomState={id,idx}
 zoom.innerHTML=zoomContent(byId(id),idx)
 if(!zoom.open)zoom.showModal()
 $('.close',zoom).focus()
 if(active?.type==='item'&&active.id===id)$('.gallery').innerHTML=stage(byId(id),idx)
}
function showPrint(i){
 zoomState={print:i}
 zoom.innerHTML=printZoom(i)
 if(!zoom.open)zoom.showModal()
 $('.close',zoom).focus({preventScroll:true})
}
function toggle(id){
 if(saved.has(id))saved.delete(id);else saved.add(id)
 const ok=save('stars',[...saved])
 for(let el of document.querySelectorAll('[data-act="heart:'+id+'"]')){
 const focus=el===document.activeElement,root=el.parentNode
 el.outerHTML=heart(savedPlate(id),saved,el.classList.contains('compact'))
 if(focus)$('.heart',root).focus({preventScroll:true})
 }
 refreshSaved()
 if(!ok)toast('浏览器禁止存储，本次收藏仅在当前页面有效')
 else if(!dialog.open)toast(saved.has(id)?'已收藏'+savedPlate(id).name:'已取消收藏')
}
function scrollExplore(){$('#explore')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function setLook(look){
 f.look=look;f.art='any';f.limit=20
 filters();list();$('#look').focus({preventScroll:true})
}
function search(q){f={...base(),q};$('#search').value=q;filters();list()}
function switchAtlas(t,q='',cat=''){setTab(t,q,cat);go('atlas')}
function globalLookup(q){
 f={...base(),q}
 go('home',false)
 $('#search').focus({preventScroll:true})
 scrollExplore()
}
function chooseTopic(topic){
 const q=page==='home'?f.q:page==='pantry'?shelf.query:page==='atlas'?atlas.query:''
 if(topic==='med')return switchAtlas('med',q)
 setShelf(topic,q)
 go('pantry')
}
document.addEventListener('click',async e=>{
 if(e.target.closest('.sliceLarge'))return pickSlice(e)
 const el=e.target.closest('[data-act]')||wheelTarget(e.target)
 if(el?.tagName==='OPTION')return // native selects dispatch change, including on touch
 if(e.target===dialog||e.target===zoom){
 const r=e.target.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target===zoom?zoom.close():hide()
 }
 if(!el||el.disabled||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 const [act,k,b,right]=el.dataset.act.split(':'),i=Number(k)
 if(act!=='gardenPlay'&&act!=='plantPlay')pauseTour()
 switch(act){
 case 'gardenPlay':playCover($('.hero'),frontMatter());break
 case 'gardenStop':visit($('.hero'),i,frontMatter());break
 case 'loupe':toggleLoupe(el);break
 case 'plantPlay':closeLoupe();playPlates($('#journey'),trail.at,pathsFor(trail.key),changePlantStep);break
 case 'plant':enterPlant(k,b);break
 case 'plantStep':changePlantStep(i,el);break
 case 'backFromPlant':{
  const prev=returnTo
  returnTo=null
  f=prev?.state||base()
  go('home',false)
  if(prev&&prev.top>document.querySelector('.hero').offsetHeight*.52){
   window.scrollTo({top:prev.top,behavior:'instant'})
   const anchor=$('.grid [data-act="plant:'+prev.key+'"]')
   if(anchor)anchor.focus({preventScroll:true})
   else $('#catalogTitle').focus({preventScroll:true})
  }else{
   scrollExplore();$('#catalogTitle').focus({preventScroll:true})
  }
  break
 }
 case 'openGrowth':{
  if(!foliosReady()){
   try{await loadFolios(getCatalog)}catch{toast('这张图暂时打不开，请再试一次。');break}
   if(!el.isConnected||zoom.open||dialog.open)break
  }
  const pos=findImage(k,b)
  if(pos!=null)zoomFolio(k,pos)
  break
 }
 case 'copyPlant':await copyPlant();break
 case 'retryPlant':await paintPlant();break
 case 'album':if(volume.has(k))openPanel({type:'folio',id:k,forms:true,imageKey:pathsFor(k)[trail.at]?.[1]});break
 case 'light':{
  const original=document.documentElement.dataset.photos!=='original'
  document.documentElement.dataset.photos=original?'original':'print'
  save('original-photos',original)
  for(const control of document.querySelectorAll('[data-act="light"]')){
    control.setAttribute('aria-pressed',String(original))
    $('span',control).textContent=original?'原色':'柔光'
  }
  toast(original?'预览已切换为原色':'预览已切换为柔光')
  break
 }
 case 'showScan':showScan(dialog);break
 case 'retryScan':loadScan(el.closest('[data-scan]'),getCatalog);break
 case 'scanStep':case 'scanAxis':case 'scanCenter':case 'scanLine':moveSlice(el,act,k);break
 case 'readScan':if(volume.has(k))openPanel({type:'folio',id:k,scan:'1'});break
 case 'nutMode':changeNutlet(el,k);break
 case 'shareNuts':{
  const spec=currentNutlets(dialog)
  if(active&&spec&&volume.has(k))await copyPlate({...volume.get(k),id:k},el,recordPath(active)+'?nutlets='+spec)
  break
 }
 case 'shareScan':{
   const id=el.closest('[data-scan]').dataset.scan
   await copyPlate({...volume.get(id),id},el,recordPath(active)+scanPath(el))
   break
 }
 case 'resetFold':updateProtein(el.closest('[data-macromolecule]'),true);break
 case 'weigh':weigh(k);go('balance');break
 case 'randomBalance':randomBalance();render();$('[data-act="randomBalance"]').focus({preventScroll:true});break
 case 'samplePair':preset(i);render();$('.seedOptions .on')?.focus({preventScroll:true});break
 case 'adjust':moveScale(balance.count+i);break
 case 'solve':solve();break
 case 'topic':chooseTopic(k);break
 case 'spiceNote':{
  const ticket=++request
  try{
   const d=await getCatalog('guide')
   if(ticket!==request||!el.isConnected)break
   const id=d.rows.findIndex(r=>r[0]===k)
   if(id>=0)openPanel({type:'record',tab:'guide',id})
   else toast('这条笔记暂未收录')
  }catch{if(el.isConnected)toast('厨房笔记未加载，请再试一次')}
  break
 }
 case 'matchMore':globalLookup(recordName(k,+b));break
 case 'shelfGlobal':globalLookup(shelf.query);break
 case 'lookupNotice':switchAtlas('notices',k);break
 case 'shelfSpell':setShelf(shelf.topic,k);saveQuery();render();break
 case 'lookupGb':switchAtlas('gb',k);break
 case 'refNotice':switchAtlas('notices',guideNotices[k]);break
 case 'noticeMatch':switchAtlas('notices',recordName('gb',i).split(/[（(]/)[0]);break
 case 'moreShelf':shelf.limit+=36;await pantryResults();break
 case 'retryShelf':await pantryResults();break
 case 'clearShelf':setShelf(shelf.topic);saveQuery();render();$('#pantryQuery').focus({preventScroll:true});break
 case 'go':if(k==='pantry')setShelf();if(k==='home')f=base();if(k==='atlas')setTab('crops');if(k==='molecules')Object.assign(chemState,{q:'',group:'全部'});go(k);break
 case 'browse':
 case 'find':
  if(act==='browse')f=base()
  if(page!=='home'||act==='browse')go('home',false)
  if(act==='find')$('#search').focus({preventScroll:true})
  else $('#catalogTitle').focus({preventScroll:true})
  scrollExplore()
  break
 case 'issue':selectIssue(i);go('journal');break
 case 'changeIssue':
  nextIssue()
  $('.hero').outerHTML=cover()
  $('.coverLinks .swapCover').focus({preventScroll:true})
  document.title=issueTitle()+' · 食趣园 FlavorFlora'
  break
 case 'print':showPrint(i);break
 case 'top':window.scrollTo({top:0,behavior:'smooth'});break
 case 'photoSources':{
  el.disabled=true
  el.setAttribute('aria-busy','true')
  try{
   if(!foliosReady())await loadFolios(getCatalog)
   if(el.isConnected&&dialog.open)downloadSources(...plateArchive())
  }catch{toast('图册署名暂时无法载入，请重试')}
  finally{el.disabled=false;el.removeAttribute('aria-busy')}
  break
 }
 case 'about':openPanel({type:'about'});break
 case 'letter':openPanel({type:'letter'});break
 case 'copyPlate':if(byId(i))await copyPlate(byId(i),el);break
 case 'try':search(k);scrollExplore();break
 case 'mol':openPanel({type:'molecule',id:i});break
 case 'chemGroup':chemState.group=k;render();$('.chemTools .on').focus({preventScroll:true});break
 case 'clearChem':Object.assign(chemState,{q:'',group:'全部'});render();break
 case 'item':openPanel({type:'item',id:i});break
 case 'slide':$('.gallery').innerHTML=stage(byId(i),+b);$('[data-act="'+el.dataset.act+'"]',dialog).focus({preventScroll:true});break
 case 'zoom':showZoom(i,+b);break
 case 'unzoom':zoom.close();break
 case 'close':hide();break
 case 'back':openPanel(historyStack.pop(),false);break
 case 'heart':toggle(volume.has(k)?k:i);break
 case 'folio':if(volume.has(k))openPanel({type:'folio',id:k,imageKey:el.dataset.imageKey});break
 case 'material':{
  const p=volume.get(k), slide=+b
  if(p&&Number.isInteger(slide)&&slide>=0&&slide<p.count)openPanel({type:'folio',id:k,slide})
  break
 }
 case 'openForm':openForm(volume.get(k));break
 case 'inspectBlend':if(volume.has(k))openPanel({type:'folio',id:k,blend:true});break
 case 'shareBlend':
  if(active&&volume.has(k))await copyPlate({...volume.get(k),id:k},el,recordPath(active)+'?blend=1')
  break
 case 'openPart':if(volume.has(k))openPanel({type:'folio',id:k,imageKey:b,panel:b.startsWith('q')?'field':undefined});break
 case 'openSample':if(matchesRecord(k,b,right))await openSharedFolio(k,b,right,new URLSearchParams());break
 case 'retryIndex':list();break
 case 'aromaticIndex':switchAtlas('gb','食品用天然香料');break
 case 'switchLens':
  if(isMicroscope(k)){
   setLook(k)
   $(`[data-act="switchLens:${k}"]`)?.focus({preventScroll:true})
  }
  break
 case 'visitMicro':
 case 'visitBlends':
 case 'visitModels':
 case 'visitDetails':
 case 'visitScans':
  f={...base(),panel:f.panel};$('#search').value=''
  setLook({visitBlends:'blends',visitMicro:'micro',visitModels:'model',visitDetails:'detail',visitScans:'ct'}[act])
  scrollExplore()
  break
 case 'clearLook':setLook('');break
 case 'art':if(['any','source','study'].includes(k)){
  f.art=k;f.limit=20;list()
  $('.lensMedia [aria-pressed="true"]')?.focus({preventScroll:true})
 }break
 case 'retryFolio':if(active)openPanel(active,false);break
 case 'view':goView(k,+b);break
 case 'referencePlate':goView(k,+b,'reference',el.dataset.panel,originalAttribute(el.closest('.researchStep'),'aria-label'));break
 case 'stage':goView(k,+b,'stage',el.dataset.panel);break
 case 'pairDetail':
 case 'inspect':{
   const root=el.closest('.viewPage, #zoom')
   const panel=nextDetail(el.closest('.detailKeys'),act==='inspect'?k:null)
   if(setDetail(root,panel)){
    if(root===zoom)zoomState.panel=panel
    else active.panel=panel
    revealDetail(root,el)
    $('.shareAddress',dialog)?.remove()
   }
   break
 }
 case 'expandView':zoomFolio(k,+b,el.closest('.viewPage')?.querySelector('.detailKeys')?.dataset.panel);break
 case 'pantrySheet':startSheet(k,el,true);break
 case 'formSheet':startSheet(k,el);break
 case 'sourceStage':{
  const sheet=zoomState?.sheet
  if(sheet&&!sheet.chosen&&sheet.sources.some(row=>row.id===k)){
   keepSheet(sheet)
   sheet.sourceStage=k
   paintSheet(sheet,'[data-act="sourceStage:'+k+'"]')
  }
  break
 }
 case 'sourcePrint':{
  const sheet=zoomState?.sheet
  if(!sheet||sheet.chosen)break
  const row=sheet.sources.find(r=>r.id===sheet.sourceStage)||sheet.sources[0]
  const item=row?.items[i]
  if(item){
   keepSheet(sheet)
   sheet.target='[data-act="sourcePrint:'+i+'"]'
   zoomFolio(item.key,item.i,item.panel,sheet)
  }
  break
 }
 case 'pairForms':toggleSheetPair();break
 case 'chooseForm':chooseForm(i,el);break
 case 'returnToForms':{
  const sheet=zoomState?.backSheet
  if(sheet)paintSheet(sheet,sheet.target)
  break
 }
 case 'copyForms':{
  const p=zoomState?.sheet?.state.p
  if(p&&active)await copyPlate({...p,id:p.key},el,recordPath(active)+'?forms=1')
  break
 }
 case 'compareViews':{
  const study=createStudy(k,+b)
  if(study){
   if(right!==undefined)selectInStudy(study,1,+right)
   zoomState={study,trigger:el}
   paintStudy()
  }
  break
 }
 case 'flipStudy':case 'studySide':case 'studyFocus':case 'studyPick':editStudy(act,i,+b);break
 case 'copyStudy':{
  const study=zoomState?.study
  if(study&&active)await copyPlate({...study.p,id:study.p.key},el,recordPath(active)+pairQuery(study))
  break
 }
 case 'copyFolio':if(active&&volume.has(k))await copyPlate({...volume.get(k),id:k},el,recordPath(active)+activeImage());break
 case 'jump':{
  const section=$('#'+k,dialog)
  section?.focus({preventScroll:true})
  section?.scrollIntoView({block:'start',behavior:'instant'});break
 }
 case 'evidence':
 case 'namesake':{
  if(act==='evidence'?!exampleTab(k):!partner(k))break
  const ticket=++request
  try{
   const obj=await recordByUid(act==='evidence'?exampleTab(k):k.startsWith('F')?'composition':'food',k)
   if(ticket===request&&el.isConnected)openPanel(obj)
  }catch{if(ticket===request)toast('未能读取这份样本，请重试')}
  break
 }
 case 'refer':
 case 'sample':{
  const record=sourceAt(k,act,+b)
  if(!record)break
  const ticket=++request
  try{
   const obj=await recordByUid(record[0],record[1])
   if(ticket===request&&el.isConnected)openPanel(obj)
  }catch{if(ticket===request)toast('原始条目未能加载，请重试')}
  break
 }
 case 'regionNames':{
  f.names=!f.names;f.limit=20
  const trigger=el
  if(f.names&&!foliosReady()){
   trigger.disabled=true
   try{await loadFolios(getCatalog)}
   catch{trigger.disabled=false;f.names=false;toast('暂时无法读取地区名称，请再试一次');break}
  }
  if(trigger.isConnected){list();$('.nameSwitch')?.focus({preventScroll:true})}
  break
 }
 case 'market':f.market=markets[i];f.limit=20;list();$('[data-act="market:'+k+'"]')?.focus({preventScroll:true});break
 case 'scaleMap':changeSize(el,i);break
 case 'mapToggle':atlas.geo=!atlas.geo;await atlasResults();$('.globeToggle')?.focus({preventScroll:true});break
 case 'occ':atlas.occ=i;atlas.limit=36;atlas.area='';await atlasResults(true);break
 case 'place':
 if(el.closest('.rangeMap'))pickRange(k)
 else{
  if(atlas.reg!==''&&+atlas.reg!==regionFor(i))atlas.reg=''
  atlas.area=atlas.area===k?'':k;atlas.limit=36;await atlasResults(true)
 }
 break
 case 'openArea':setTab('world');atlas.geo=true;atlas.area=k;atlas.occ=+b;go('atlas');break
 case 'exploreEarth':setTab('world');atlas.geo=true;go('atlas');break
 case 'mark':toggleMark(active.tab,active.id);refreshSaved();break
 case 'fetchMarks':showMarks(refreshSaved);break
 case 'group':{
  f.group=k;f.market='';f.names=false;f.limit=20
  if(k===sharedKey)f.take=''
  filters();list()
  const selected=$('.cat[aria-pressed=true]')
  selected?.focus({preventScroll:true})
  selected?.scrollIntoView({block:'nearest',inline:'nearest'})
  break
 }
 case 'filter':f.panel=!f.panel;filters();break
 case 'observe':
  if(Object.hasOwn(plateChoices,k)){
   setLook(f.look===k?'':k)
   $('#look')?.focus({preventScroll:true})
  }
  break
 case 'takeFlower':
  f.take='blossoms';f.look='';f.art='any';f.limit=20
  filters();list();$('#takePart').focus({preventScroll:true});break
 case 'random':{
  const p=rnd(getList().filter(canExplore))
  if(p&&f.look)openForm(p)
  else if(p)openPanel(f.group==='药食同源'?{type:'record',tab:'med',id:p.medIndex}:shelfPanel(p));break
 }
 case 'more':f.limit+=20;list();break
 case 'reset':search('');break
 case 'compare':compare(i);go('lab');break
 case 'exploreNote':setTaste(k);go('wheel');break
 case 'wheelZoom':case 'sector':case 'spin':case 'hint':case 'note':case 'nextNote':case 'wheelPage':
 updateWheel(el);break
 case 'wheelSample':updateWheel(el);openPanel({type:'item',id:i});break
 case 'wheelPair':[lab.left,lab.right]=shuffle(wheelMatches()).slice(0,2).map(x=>x.id);lab.layer='taste';go('lab');break
 case 'preset':lab.left=i;lab.right=+b;render();break
 case 'layer':lab.layer=k;render();break
 case 'randomPair':[lab.left,lab.right]=shuffle(plates).slice(0,2).map(p=>p.id);render();break
 case 'tray':board.type=k;board.show.clear();board.order=null;render();break
 case 'blind':board.hidden=!board.hidden;board.show.clear();render();break
 case 'mix':board.order=shuffle(sets[board.type][2]);board.show.clear();render();break
 case 'reveal':board.show.add(boardItems()[i]);render();break
 case 'spec':{
 const sample=boardItems()[i],p=plateFromKey(sample)
 openPanel({type:'item',id:p.id})
 if(typeof sample==='string')$('.gallery').innerHTML=stage(p,p.gallery.indexOf(sample)+1)
 break}
 case 'pick':board.selected=board.selected.includes(i)?board.selected.filter(x=>x!==i):[...board.selected.slice(-1),i];render();break
 case 'boardCompare':[lab.left,lab.right]=board.selected;lab.layer='taste';go('lab');break
 case 'game':startQuiz(k);render();break
 case 'answer':answer(i);render();$('.feedback')?.scrollIntoView({block:'nearest'});break
 case 'nextQ':quiz.current++;quiz.answer=0;render();$('.game').scrollIntoView({block:'nearest'});break
 case 'extend':switchAtlas(k,f.q);break
 case 'browseSource':switchAtlas(k);break
 case 'medBrowse':switchAtlas('med');break
 case 'batch':atlas.cat=atlas.cat===k?'':k;atlas.limit=36;await atlasResults(true);break
 case 'tab':switchAtlas(k,page==='atlas'?atlas.query:page==='home'?f.q:'');break
 case 'onlyNotes':atlas.notes=!atlas.notes;atlas.limit=36;await atlasResults();$('.noteFilter')?.focus({preventScroll:true});break
 case 'moreAtlas':atlas.limit+=36;atlasResults();break
 case 'resetAtlas':setTab(atlas.tab);saveQuery();render();break
 case 'formRoot':openPanel({type:'record',tab:'forms',id:formRoot()});break
 case 'quick':openPanel({type:'record',tab:k,id:+b,imageKey:el.dataset.imageKey});break
 case 'record':openPanel({type:'record',tab:active?.tab||atlas.tab,id:i});break
 case 'retryAtlas':atlasResults(true);break
 case 'family':switchAtlas('world','',k);break
 case 'cropFamily':setTab('crops');atlas.reg=k;go('atlas');break
 case 'guidePlant':
 case 'codexPlant':
 case 'medPlant':{
 const ticket=++request;el.disabled=true
 try{
  const item=await ({medPlant:relatedHerb,guidePlant:relatedGuide,codexPlant:relatedCommodity})[act](i)
  if(ticket!==request)return
  if(item)openPanel(item)
  else el.textContent='本版没有同名物种记录'
 }catch{el.disabled=false;el.textContent='重试'}
 break}
 case 'cropWorld':{
 const ticket=++request;el.disabled=true
 try{const [id,sc]=await cropWorld(i);if(ticket!==request)return
 if(id!=null)openPanel({type:'record',tab:'world',id})
 else {el.textContent='本版没有完全匹配的植物记录';el.disabled=true}
 }catch{el.textContent='重试';el.disabled=false}
 break}
 case 'taxon':{
 const ticket=++request;el.disabled=true;el.textContent='正在查找…'
 try{const id=await taxonIndex(byId(i));if(request!==ticket)return
 if(id>=0)openPanel({type:'record',tab:'world',id});else switchAtlas('world',byId(i).sci)
 }catch{el.textContent='加载失败，点此重试';el.disabled=false}break}
 case 'local':switchAtlas('local',byId(i).name);break
 case 'forms':switchAtlas('forms',byId(i).name);break
 case 'fdc':switchAtlas('food',byId(i).name);break
 }
})
document.addEventListener('pointerover',e=>{if(e.target.classList.contains('zone'))hoverPlace(e.target)})
document.addEventListener('pointerout',e=>{if(e.target.classList.contains('zone'))hoverPlace(e.target,true)})
document.addEventListener('input',e=>{
 if(e.target.matches('[data-powder]'))return changePowder(e.target)
 if(e.target.matches('[data-slice]'))return moveSlice(e.target,'step')
 if(e.target.matches('[data-sample-find]'))return filterSamples(e.target)
 if(e.target.matches('input[data-axis]'))return updateProtein(e.target.closest('[data-macromolecule]'))
 if(e.target.matches('[data-mass]'))return updatePortion(e.target)
 if(e.target.id==='chemSearch'){chemState.q=e.target.value;$('#chemResults').innerHTML=chemResults()}
 if(e.target.id==='quantity')moveScale(Number(e.target.value))
 if(e.target.id==='search'){f.q=e.target.value.trim();f.limit=20;list()}
 if(e.target.id==='pantryQuery'){shelf.query=e.target.value.trim();shelf.limit=36;saveQuery();pantryResults()}
 if(e.target.id==='lookup'){atlas.query=e.target.value.trim();atlas.limit=36;saveQuery();atlasResults()}
})
function compareSamples(panel){
 return showPair(panel,samplesOf(panel.dataset.measurePair),async(tab,uid)=>{
  const {id}=await recordByUid(tab,uid)
  return (await getCatalog(tab)).rows[id]
 })
}
dialog.addEventListener('pointerdown',spinFrom)
dialog.addEventListener('toggle',({target})=>{
 if(target.matches('[data-scan]')&&target.open)loadScan(target,getCatalog)
 if(target.matches('[data-macromolecule]')&&target.open)updateProtein(target)
 if(target.matches('[data-sample-chem]')&&target.open)readChemistry(target,getCatalog)
 if(target.matches('[data-measure-pair]')&&target.open)compareSamples(target)
},true)
document.addEventListener('change',({target})=>{
 if(target.matches('[data-nut-choice]'))return changeNutlet(target)
 if(target.matches('[data-seed-lot]'))return measureSeed(target,findImage)
 if(target.matches('[data-chem-source]'))return readChemistry(target.closest('[data-sample-chem]'),getCatalog)
 if(target.matches('[data-pair-side]'))return compareSamples(target.closest('[data-measure-pair]'))
 if(target.matches('[data-check-name]')){
  target.closest('.originCases').querySelector('.checkExample').innerHTML=originExample(Number(target.value),volume)
  return
 }
 if(target.matches('[data-us-names]')){
  target.closest('.usCases').querySelector('.matchExample').innerHTML=auditExample(Number(target.value))
  return
 }
 if(target.matches('[data-plate-list]'))return changePlate(target)
 if(target.matches('[data-mass-option]'))return updatePortion(target)
 if(target.matches('.assayControl select'))return diagramChange(target)
 const {id,value}=target
 if(['shelfGroup','shelfSource'].includes(id)){
  if(id==='shelfSource'){shelf.source=value;shelf.section=''}
  if(id==='shelfGroup')shelf.section=value
  shelf.limit=36;pantryResults()
 }
 if(id==='plantPicker'&&volume.has(value))enterPlant(value)
 if(id==='takePart'){
  if(f.group===sharedKey){f.group='全部';f.market='';f.names=false}
  f.take=partName(value)?value:''
  f.limit=20;filters();list();$('#takePart').focus({preventScroll:true})
 }
 if(id==='look')setLook(value)
 if(['part','family','flavor'].includes(id)){f[id]=value;f.limit=20;filters();list()}
 if(id==='cat'||id==='reg'||id==='area'){atlas[id]=value;if(id==='reg')atlas.area='';atlas.limit=36;atlasResults()}
 if(id==='sampleA'||id==='sampleB'){const focus=chooseSample(id,value);render();$('#'+focus).focus({preventScroll:true})}
 if(id==='rangeArea')pickRange(value)
 if(id==='left'||id==='right'){lab[id]=+value;render();$('#'+id).focus({preventScroll:true})}
})
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.classList.contains('finder')){document.activeElement.blur();scrollExplore()}})
zoom.addEventListener('change',({target})=>{
 if(!zoomState?.study||!target.matches('[data-study-selector]'))return
 const side=Number(target.dataset.studySelector)
 selectInStudy(zoomState.study,side,Number(target.value))
 paintStudy('[data-study-selector="'+side+'"]')
})
zoom.addEventListener('close',()=>{
 if(zoom.open)return
 zoom.removeAttribute('aria-labelledby')
 if(zoomState?.sheet){
  const {trigger}=zoomState.sheet
  zoomState=null
  if(dialog.open&&trigger?.isConnected)trigger.focus({preventScroll:true})
  return
 }
 if(zoomState?.study){
  const {trigger}=zoomState
  zoomState=null
  if(dialog.open)(trigger?.isConnected?trigger:$('.pickStudy',dialog))?.focus({preventScroll:true})
  return
 }
 if(zoomState?.key&&dialog.open){
  // The close event is queued. A new link to the same ingredient may have
  // opened another copy of its card by the time this callback runs.
  if(zoomState.owner===active&&zoomState.key===$('.folioSpread',dialog)?.dataset.key){
   goView(zoomState.key,zoomState.pos,'photo',zoomState.panel)
   $('.viewZoom',dialog)?.focus({preventScroll:true})
  }else if(zoomState.owner===active&&zoomState.backSheet?.trigger?.isConnected){
   zoomState.backSheet.trigger.focus({preventScroll:true})
  }
  zoomState=null;return
 }
 if(dialog.open&&active?.type==='item'&&zoomState?.id===active.id){
   // The original zoom trigger was replaced when the filmstrip changed.
   $('.gallery .stage',dialog)?.focus({preventScroll:true})
 }
})
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&e.target.matches?.('[data-sample-find]')&&e.target.value&&!e.isComposing){
  e.preventDefault()
  e.target.value=''
  return filterSamples(e.target)
 }
 if(zoom.open&&['ArrowRight','ArrowLeft'].includes(e.key)){
 if(e.target.tagName==='SELECT'||!zoomState||zoomState.sheet)return
 if(zoomState.study){
  const side=Number(e.target.closest('[data-side]')?.dataset.side??zoomState.study.focus)
  e.preventDefault()
  editStudy('flipStudy',side,e.key==='ArrowRight'?1:-1)
  return
 }
 if(zoomState.key){zoomFolio(zoomState.key,zoomState.pos+(e.key==='ArrowRight'?1:-1));return}
 if(zoomState.print!==undefined){showPrint(movePrint(zoomState.print,e.key==='ArrowRight'?1:-1));return}
 const {id,idx}=zoomState,n=byId(id).gallery.length+1;showZoom(id,(idx+n+(e.key==='ArrowRight'?1:-1))%n);return
 }
 if(!zoom.open&&dialog.open&&e.target.closest?.('.viewZoom,.proofStrip button,.viewArrow')&&
    ['ArrowLeft','ArrowRight'].includes(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  const list=$('[data-plate-list]',dialog)
  if(list){
   e.preventDefault()
   const key=list.dataset.plateList,n=volume.get(key).count
   goView(key,(+list.dataset.start+n+(e.key==='ArrowRight'?1:-1))%n,e.target.closest('.viewZoom')?'photo':'strip')
   return
  }
 }
 if(dialog.open||zoom.open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
 if(page==='home'&&e.target.closest?.('.gardenScene,.openingPhoto')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  const hero=$('.hero'),n=(Number(hero.dataset.stop)+(e.key==='ArrowRight'?1:3))%4
  if(e.target.closest('.gardenScene'))hero.querySelector(n?'[data-act="gardenStop:'+n+'"]':'.tourPlay').focus({preventScroll:true})
  visit(hero,n,frontMatter())
  return
 }
 if(page==='plant'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)&&!e.target.closest?.('details')){
  const pos=e.key==='Home'?0:e.key==='End'?pathsFor(trail.key).length-1:trail.at+(e.key==='ArrowRight'?1:-1)
  e.preventDefault();changePlantStep(pos,e.target);return
 }
 if(e.key==='/'){e.preventDefault();$('.findNav').click()}
 if(page==='quiz'&&/^[1234]$/.test(e.key))document.querySelectorAll('.answers button')[+e.key-1]?.click()
})
// Shared links open inside the atlas, including in the offline file.
async function openSharedFolio(key,tab,uid,spec){
 const forms=spec.get('forms')==='1',nutlets=spec.get('nutlets'),blend=spec.get('blend')==='1'&&!spec.has('image')&&!spec.has('pair')&&!spec.has('scan')&&!forms&&!nutlets
 const imageKey=spec.get('image'),pair=spec.get('pair'),scan=spec.get('scan'),panel=spec.get('panel')
 if(!tab)return openPanel({type:'folio',id:key,imageKey,pair,scan,panel,forms,nutlets,blend})
 try{uid=decodeURIComponent(uid)}catch{uid=''}
 const revised=revisedTopic(key,tab,uid)
 if(revised){
  key=revised
  writeAddress('#folio/'+key+'/'+tab+'/'+encodeURIComponent(uid)+(spec.size?'?'+spec:''),true)
 }
 if(!matchesRecord(key,tab,uid)){
  writeAddress('#folio/'+key,true)
  openPanel({type:'folio',id:key})
  toast('该样本未收录，已打开对应食材')
  return
 }
 const ticket=++request
 try{
  const obj=await recordByUid(tab,uid)
  if(ticket===request)openPanel({...obj,imageKey,pair,scan,panel,forms,nutlets,blend})
 }catch{
  if(ticket!==request)return
  openPanel({type:'folio',id:key})
  toast('原始样本加载失败，已打开对应食材')
 }
}
function openAddress(event){
 if(event && event.newURL===pendingFragment){pendingFragment='';return}
 if(event && event.newURL!==location.href)return
 // A zoom can be opened directly, without the ingredient dialog beneath it.
 if(zoom.open)zoom.close()
 request++
 const route=pageHash()
 if(route==='main')return
 if(route==='plant'){
  const [,key,stage]=location.hash.split('/')
  if(dialog.open)hide(false)
  setPlant(key||'C79',stage)
  page='plant';writeAddress(plantAddress(),true)
  render();window.scrollTo({top:0,behavior:'instant'})
  return
 }
 if(route==='parts'){
  if(dialog.open)hide(false)
  const state=readTaking(location.hash)
  page='home';f={...base(),...state}
  f.panel=Boolean(f.part||f.flavor||f.family)
  writeAddress(address(),true);render();scrollExplore();return
 }
 if(route==='plates'){
  const restored=readPlateAddress(location.hash)
  if(dialog.open)hide(false)
  page='home'
  f={...base(),...restored}
  if(!partName(f.take)||f.group===sharedKey)f.take=''
  if(!markets.includes(f.market))f.market=''
  f.panel=Boolean(f.part||f.flavor||f.family)
  render();scrollExplore();return
 }
 if(route==='regions'){
  if(dialog.open)hide(false)
  page='home'
  f={...base(),group:sharedKey,...readRegions(location.hash)}
  render()
  scrollExplore()
  return
 }
 if(route==='journal')selectIssue(location.hash.split('/')[1]||37)
 if(route==='cover'){
  selectIssue(location.hash.split('/')[1]||37)
  if(dialog.open)hide(false)
  page='home';f=base();render();window.scrollTo({top:0,behavior:'instant'})
  return
 }
 if(route==='atlas'||route==='pantry'){
  const [path,params]=location.hash.slice(1).split('?')
  const sub=path.split('/')[1],q=new URLSearchParams(params).get('q')||''
  if(route==='pantry'&&sub==='med'){
   setTab('med',q);page='atlas';saveQuery();go('atlas');return
  }
  if(route==='atlas')setTab(Object.hasOwn(tabs,sub)?sub:'crops',q)
  else setShelf(sub,q)
  if(sub && (route==='atlas' ? !Object.hasOwn(tabs,sub) : !shelf.topic)) {
   writeAddress(route==='atlas'?'#atlas/crops':'#pantry',true)
  }
  if(dialog.open)hide(false)
  page=route;render();window.scrollTo({top:0,behavior:'instant'})
  return
 }
 if(['letter','food','folio'].includes(route)){
  if(dialog.open)hide(false)
  page='home'
  f=base()
  render()
  const id=Number(/^#food\/(\d+)$/.exec(location.hash)?.[1])
  const [path,spec]=location.hash.split('?')
  const [,key,tab,uid]=/^#folio\/([A-Z]\d+)(?:\/([a-z]+)\/([^/]+))?$/.exec(path)||[]
  if(route==='folio'&&key&&volume.has(key))openSharedFolio(key,tab,uid,new URLSearchParams(spec))
  else if(route==='letter')openPanel({type:'letter'})
  else if(Number.isInteger(id)&&id>0&&byId(id))openPanel({type:'item',id})
  else writeAddress('#home',true)
  return
 }
 go(route||'home')
}
let growthTouch
main.addEventListener('touchstart',e=>{
 growthTouch=e.target.closest?.('.growingPrint,.coverPhoto')&&e.touches.length===1?e.touches[0]:null
},{passive:true})
main.addEventListener('touchcancel',()=>{growthTouch=null})
main.addEventListener('touchend',e=>{
 const start=growthTouch
 growthTouch=null
 if(!start||e.touches.length||!e.changedTouches.length||!['plant','home'].includes(page))return
 const finger=e.changedTouches[0],dx=finger.clientX-start.clientX,dy=finger.clientY-start.clientY
 if(Math.abs(dx)<Math.max(48,Math.abs(dy)*1.6))return
 if(e.cancelable)e.preventDefault()
 if(page==='home'){
  const hero=$('.hero')
  visit(hero,(Number(hero.dataset.stop)+(dx>0?3:1))%4,frontMatter())
 }else changePlantStep(trail.at+(dx>0?-1:1))
},{passive:false})
installLanguages()
installTour()
installWheel(main)
window.addEventListener('hashchange',openAddress)
window.addEventListener('storage',e=>{if(e.key==='flora:stars'||e.key==='flora:bookmarks'){saved.clear();for(let i of read('stars',[]))if(savedPlate(i))saved.add(i);readMarks();render();if(active)openPanel({...active,scroll:dialog.scrollTop},false)}})
if(!pageHash()||['home','main'].includes(pageHash()))nextIssue(true)
if(pageHash()&&pageHash()!=='main')openAddress()
else render()
observePlates()
