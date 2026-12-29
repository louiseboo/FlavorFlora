import {trailLink} from './plant-map'
import {folioFromPlate} from './folios'
import {cardBody,sampleCard,plateLink,folios,citationCount,drawingCount,sourceCount} from './folios'
import {coverSlide} from './portraits'
import {extraTitles,extraCounts} from './catalogs'
import law from './regulations.json'
import {journalCredits} from './journal'
import {languagePicker} from './i18n/locale'
import {shareLink} from './edition'
import {seedPanel,sourceWeights,sourceStorage,traitsRef} from './biology'
import {plateChem} from './molecule'
import {byName,url,docSources,herbs,photoInfo,foodUrl,offUrl,docUrl} from './data'
import {btn,icon,esc,image,link,portrait,tags} from './ui'
export function heart(p,on,compact=true){
const active=on.has(p.id)
return '<button class="heart '+(compact?'compact':'pill')+'" data-act="heart:'+p.id+'" aria-label="'+(active?'取消收藏':'收藏')+p.name+'" aria-pressed="'+active+'">'+icon('Heart',compact?21:18)+(compact?'':active?'已收藏':'收藏')+'</button>'
}
export function cards(ps, favs, medicine=false, query='',withTrail=false){
 return ps.map((p,i)=>{
   const trail=withTrail&&!medicine&&p.key?trailLink(p.key,true):''
   const exact=p.key&&!medicine&&query&&sampleCard(p,i>7,query)
   if(exact)return `<article class="card">${heart(p,favs)}${exact}${trail}</article>`
   if (p.key&&(!p.legacy||medicine))return `<article class="card">${heart(p,favs)}${cardBody(p,i>7,medicine)}${trail}</article>`
   const n = String(p.id).padStart(2,'0')
   return `<article class="card">
    ${heart(p,favs)}
    <button type="button" class="opencard" data-act="item:${p.id}" title="查看${p.name}">
      <span class="art">${portrait(p,i>7)}</span>
      <span class="cardId"><span>${n}</span> ${p.family} </span>
      <span class="cardtext"><strong>${p.name}</strong><span class="en" lang="en">${p.en}</span><i class="localLatin" lang="la">${esc(p.sci)}</i></span>
      ${tags(p)}
    </button>${trail}
   </article>`
 }).join('')
}
export const close=btn('close',icon('X',22),'circle close','关闭')
const custom={1:['https://pmc.ncbi.nlm.nih.gov/articles/PMC10969941/','芫荽的民族植物学与香气研究'],3:['https://scjgj.beijing.gov.cn/zwxx/scjgdt/202609/t20260928_4883698.html','北京市市场监管局 · 外形相似食材辨别风险'],4:['https://pmc.ncbi.nlm.nih.gov/articles/PMC6274304/','留兰香的挥发物研究'],65:['https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/frequently-asked-questions-about-solanine-glycoalkaloids-in-potatoes/','德国联邦风险评估研究所 · 马铃薯糖苷生物碱']}
export function credit(k){
const [label,name,artist,license,licenseUrl,ref]=photoInfo[k]
return '<div class="credit">'+link(ref,name)+' · '+esc(artist||'Wikimedia Commons')+' · '+link(licenseUrl,license)+' · 缩放、转 WebP</div>'
}
export function stage(p,idx=0){
 const key=p.gallery[idx-1]
 const title=key?photoInfo[key][0]:'厨房模样'
 return '<button class="stage '+(key?'photo':'')+'" data-act="zoom:'+p.id+':'+idx+'" aria-label="放大'+esc(title)+'"><img src="'+url(key?'photos/'+key+'.webp':p.image)+'" alt="'+p.name+' · '+esc(title)+'"><span>'+icon('ZoomIn',19)+'</span></button><div class="thumbs">'+[null,...p.gallery].map((k,j)=>'<button data-act="slide:'+p.id+':'+j+'" aria-label="查看'+(k?esc(photoInfo[k][0]):'示意图')+'" aria-pressed="'+(idx===j)+'"><img alt="" src="'+url(k?'photos/'+k+'.webp':p.image)+'"><span>'+(k?esc(photoInfo[k][0]):'示意图')+'</span></button>').join('')+'</div>'+(key?credit(key):'<div class="credit">AI 绘制的食材示意图 · 选择缩略图看实拍或图版</div>')
}
export function zoomContent(p,idx){
 const k=p.gallery[idx-1],len=p.gallery.length+1
 return btn('unzoom',icon('X'),'circle close','关闭大图')+'<div class="zoomview">'+btn('zoom:'+p.id+':'+((idx+len-1)%len),icon('ChevronLeft'),'circle','上一张')+'<img src="'+url(k?'photos/'+k+'.webp':p.image)+'" alt="'+p.name+'">'+btn('zoom:'+p.id+':'+((idx+1)%len),icon('ChevronRight'),'circle','下一张')+'</div><strong>'+p.name+' · '+(k?esc(photoInfo[k][0]):'AI 示意图')+'　'+(idx+1)+' / '+len+'</strong>'+(k?credit(k):'')
}
export function detail(p,favs,back){
 const med=p.med?herbs.find(h=>h.name===p.med.split(' ')[0]):null
 const source=custom[p.id]
 const isBio=p.id!==96
 const sources=[link('https://en.wikipedia.org/wiki/'+encodeURIComponent(p.wiki.replaceAll(' ','_')),'基础资料 · '+p.wiki),p.more?link(p.more,p.more.includes('spice-pages')?'Gernot Katzer · 香辛料专页':'北卡州立大学 · 植物档案'):'',source?link(...source):'',p.group==='蔬菜'?link('https://pmc.ncbi.nlm.nih.gov/articles/PMC12258172/','蔬菜挥发性风味综述'):'',isBio?link('https://www.gbif.org/species/search?q='+encodeURIComponent(p.sci),'GBIF · 物种与分布检索'):'',p.id>=93?link('https://www.efsa.europa.eu/en/topics/topic/food-additives','EFSA · 食品添加剂'):''].join('')
 return '<div class="detail">'+close+'<div class="left"><div class="leftInner">'+(back?btn('back',icon('ArrowLeft',17)+' 上一页','back'):'')+'<div class="gallery">'+stage(p,coverSlide(p))+'</div><div class="miniActions">'+heart(p,favs,false)+btn('compare:'+p.id,icon('Scale',17)+' 对比风味','pill')+'</div></div></div>'+
 '<div class="right"><div class="eyebrow"><span><span class="plateNo">Nº '+String(p.id).padStart(2,'0')+'</span>'+p.group+' · '+p.family+'</span><div class="editionActions">'+languagePicker()+shareLink(p)+'</div></div><h2 id="dialogTitle">'+p.name+' <span lang="en">'+p.en+'</span></h2><i>'+p.sci+'</i><p class="alias"><span class="editionZh">也叫 </span><span class="editionLocal">地域别名</span><span translate="no" lang="zh-CN">'+p.alias.split(' ').join('、')+'</span></p><div class="tags">'+p.notes.map(n=>btn('exploreNote:'+n,n+icon('ChevronRight',13),'','风味轮探索'+n)).join('')+'</div>'+
 trailLink(folioFromPlate(p.id))+'<div class="note"><h3>闻起来，尝起来</h3><p>'+p.taste+'</p><p>'+p.chem+'</p><div class="chemLinks">'+plateChem(p)+'</div></div>'+
 plateLink(p)+'<h3>前世今生</h3><div class="story">'+[[p.id===96?'原料':p.group==='菌藻'||[87,88].includes(p.id)?'繁殖方式':'种子与繁殖',p.seed],['生物形态',p.habit],['从哪里来',p.history],['厨房里的'+p.parts.join('、'),p.kitchen]].map(([t,v])=>'<div><b>'+t+'</b><p>'+v+'</p></div>').join('')+'</div>'+
 (seedPanel(p.sci)||seedPanel(p.taxon))+
 (med?'<div class="mednote"><b>药食同源 · '+med.year+' 年文件</b><p>关联名目为「'+p.med.split(' ').join('、')+'」。'+p.scope+'。只作名称索引，使用前需核对基原、部位和适用范围。</p>'+p.med.split(' ').map(n=>btn('quick:med:'+herbs.findIndex(h=>h.name===n),'核对「'+esc(n)+'」','pill')).join(' ')+link(med.link,med.doc)+'</div>':'')+
 '<h3>风味搭档</h3><div class="pairings">'+p.pairs.map(n=>btn('item:'+byName(n).id,image(byName(n))+n,'pair')).join('')+'</div><div class="sources"><h3>资料与延伸阅读</h3><div>'+sources+'</div><p>风味是感官描述，搭配为厨房灵感。图中形态仅供观察，不用于野外识别或判定可食性。</p><div class="actions">'+btn('zoom:'+p.id+':0','放大示意图 '+icon('ZoomIn',16),'pill')+(p.id<=84&&![45,46].includes(p.id)?btn('taxon:'+p.id,'物种档案 '+icon('ArrowUpRight',15),'pill'):'')+btn('local:'+p.id,'中文成分 '+icon('ArrowUpRight',15),'pill')+btn('forms:'+p.id,'食物分类 '+icon('ArrowUpRight',15),'pill')+btn('fdc:'+p.id,'美国成分 '+icon('ArrowUpRight',15),'pill')+'</div></div></div></div>'
}
function catalogNotes(){
 const links=Object.entries(extraTitles).map(([k,title])=>btn('browseSource:'+k,title+' · '+extraCounts[k].toLocaleString('en-US'),'textbutton')).join('')
 return `<h3>厨房笔记与补充索引</h3>
   <p>六个主题从不同资料库选取记录，主题之间有重叠。一个物种可对应多种原料和成分样本，同名商品也可能来自不同物种。</p>
   <div class="lawLinks">${links}</div>
   <p>厨房笔记由 AI 辅助整理。调味名称参考印度香料局与中国香辛料标准资料。调味用名、食品用香料和食药物质各按自己的来源查找。国内分类、添加剂国标和原料公告提供名称与原表位置，适用条件须看原文。</p>
   <p>国际商品取自 FAO / WHO 的商品数据库和《食品和动物饲料分类》。分类文件为 2026 年出版的 CXA 4-1989，按 CC BY-NC 4.0 提供。本项目整理检索词、代码和页码，中文为辅助说明。</p>
   ${link('https://openknowledge.fao.org/handle/20.500.14283/cd9135en','FAO 与 WHO · 2026')+link('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')}
   <p>新增成分来自 USDA FoodData Central 的 Foundation Foods 和日本文部科学省。日本食品標準成分表（八訂）増補2023年から引用。选取部分字段并整理中文检索词，计量以原表为准。</p>
   ${link('https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html','文部科学省 · 成分表与勘误')}
   <h3>中国食药物质</h3>
   <p>核对至 ${law.checked}，全国正式目录共 ${law.entries.length} 项，四批文件分别收录 87、6、9、4 项。本站选录其中 ${herbs.length} 项植物、菌藻及其制品。2002 年附件 1 只列名称，后续三批另录基原与部位。2019 年的六项仅作为香辛料和调味品使用。</p>
   <p>生物举例与形态分组由食趣园整理。保健食品原料、新食品原料和地方试点不能直接并入本目录。使用前请核实最新规定，勿据此采食、用药或作合规判断。</p>
   <div class="lawLinks">${btn('medBrowse','按批次浏览与下载','textbutton')}
   ${docSources.map(d=>link(d[2],d[0]+' · '+d[1])).join('')}
   ${link(law.management,'目录管理规定')+link(law.countSource,'市场监管总局 · 目录总数')}</div>`
}
function fieldguideCredits() {
 return '<h3>看图、辨名与对照</h3><p>名录按学名、科名和原编号关联照片与馆藏。异名、同属举例和杂交亲本分开标注。相片所示地点未必是原产地，标本也可能保留当年的旧名。每张图下可以查看来源和使用许可。</p>' +
  link('https://doi.org/10.34885/egs6-cp24','邱园 · WCVP 2026') +
  link('https://taicol.tw/','TaiCOL · 地区别名') +
  '<h3>同名样本与份量</h3><p>美国农业部的两套成分资料各有样本编号。即使英文名称相同，检验时间、加工状态与成分数值仍可能不同。对照页保留各自来源、单位与缺项。中国大陆的食物成分表在原站查阅。份量图来自美国国家癌症研究所 ASA24，按相应食物编号关联，图中实物只作大小参考。</p>' +
  link('https://fdc.nal.usda.gov/data-documentation.html','USDA · 数据说明') +
  link('https://nlc.chinanutri.cn/fq/','中国食物成分表') +
  link('https://epi.grants.cancer.gov/asa24/resources/portionsize.html','NCI · 份量摄影') +
  link('https://github.com/louiseboo/FlavorFlora/blob/main/SOURCES.md','完整来源与许可')
}

export function about(){return '<section class="sheet">'+close+'<small><span lang="en">FlavorFlora</span>　关于</small><h2 id="dialogTitle">食趣园的资料从哪来？</h2><p>同一株香菜，为什么叶子闻起来清爽，籽压碎后却像柑橘？先看图鉴，再到全球名录查学名与文献。原生分布、驯化地点、当代产区是不同概念。</p><h3>图鉴与图片</h3><p>柔光预览会微调部分照片的明暗、对比度和饱和度。点开图鉴的「筛选」可切换原色。点「原图」可以看未经柔光处理的照片。</p><p>封面上的温室、工坊和厨房是 AI 辅助绘制的导览插图。点开食材照片能查到摄影者或收藏机构。</p>'+link('https://louiseboo.github.io/FlavorFlora/photographs.html','图片来源与光影对照')+btn('photoSources','下载图册与特写署名 · CSV '+icon('Download',16),'textbutton creditSave')+'<p>表中列出主题图册、初版详卡照片和食材特写，逐条保留图注、作者、原始来源与许可。全球名录、份量图等另见各自的资料页。</p><p>以香草、香辛料和蔬菜为主，也收录水果、谷豆、菌藻和厨房辅料。共整理了 '+folios.length+' 个图文主题，串联 '+sourceCount+' 条名录记录。每个主题分开写香气、滋味、分子与来历。部分冷门材料只有性状资料，明确标出证据的边界。92 张初版互动卡保留原编号、厨房笔记、'+Object.keys(photoInfo).length+' 张图片或图版和示意图，另有 142 条风味笔记。内容由 AI 辅助整理，引用的研究样本不代表所有批次。</p><p>主题图册合计 '+citationCount+' 次图像引用，同一张图可能供多个主题对照。包括实物照片、馆藏标本、文献图版与标注的示意图。另绘 '+drawingCount+' 幅形态示意。点“形态对照”可并排比较，图注里的“同属对照”仅展示近缘植物的结构。实拍和示意不按同一比例。点击图像下的来源可看署名、原图和许可。缩放或转换为 WebP 后仍沿用各自许可。成分记录的配图用于认识食材，拍摄对象与检验样本可能不同。</p>'+fieldguideCredits()+journalCredits()+'<h3>风味分子</h3><p>风味实验室选读 43 种分子。图文主题另按研究部位与文献提供成分结构，涵盖香气、滋味与质地。检出某种分子，不代表它主导香气。分子式和结构标识来自 PubChem，二维图由 RDKit 绘制，附对应 CID。食用香料按国标保留原料与工艺说明，结构示例无法代表整份混合物。</p>'+link('https://pubchem.ncbi.nlm.nih.gov/','PubChem')+link('https://www.rdkit.org/','RDKit')+'<h3>世界食用植物</h3><p>Diazgranados 等（2026），World Checklist of Food Plants 2026，v3。提取分类、生活型、用途标记、分布和食用记录文献，翻译地区与部分字段。分类和名称沿用各自来源，可能与厨房俗名或其他系统不同。</p>'+link(docUrl,'Figshare 原数据')+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+link('https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip','iNaturalist 俗名 · 2026-12 快照')+'<h3>种子与植物性状</h3><p>种子资料链接根据 Roeland Kindt（2025）整理的 SID 名录，按唯一同名记录匹配。部分物种的千粒重和贮藏类型来自 SER、INSR 与英国皇家植物园邱园的 Seed Information Database，按称量材料汇总，标出中位数、范围、记录数和不确定性。性状数据来自 SAGHAS 转录的 Joswig 等（2022）生态区观测中位数，未采用估算填充值。两套数据库的称量对象及含水量可能有别。</p>'+link('https://doi.org/10.5281/zenodo.15055069','SID 名录 · CC BY 4.0')+link('https://ser-sid.org/about','种子资料库 · CC BY 2.0')+link(sourceWeights,'称量口径')+link(sourceStorage,'贮藏类型')+link('https://doi.org/10.1038/s41559-021-01616-8','Joswig 等 · 生态区观测')+link(traitsRef,'性状单位表')+'<h3>植物分布图</h3><p>按植物地理记录区展示，采用 367 个地区代码连接分布记录，中文区域名为辅助翻译。边界数据由 Flora Codex, LLC 提供，依据 TDWG WGSRPD 植物地理区划与 Natural Earth 底图生成。已做简化、投影和小岛标点。此图只解释植物分布，不表示行政管辖、商业产区或驯化地点。</p>'+link('https://github.com/floracodex/wgsrpd-geojson/releases/tag/v1.0.0','Flora Codex · CC BY 4.0')+link('https://www.naturalearthdata.com/','Natural Earth')+link('https://www.tdwg.org/standards/wgsrpd/','TDWG WGSRPD')+'<h3>作物用途与名录配图</h3><p>SAGHAS（Davy 等，2026）与全球蔬菜清单 GVS（van Zonneveld 等）按学名合并，翻译用途字段，均按 CC BY 4.0 使用。蔬菜取两套来源并集，调味取 SAGHAS 的 FOOD.flavoring。Wikidata 只按唯一的学名精确匹配，译名供检索。名录配图按 Wikidata 关联文件和学名分类选自 Wikimedia Commons。部分缺图记录按学名与 GBIF 收录的 iNaturalist 研究级观察匹配，采用 CC BY 4.0 或 CC0 照片。缩略图已缩放并转为 WebP，每张附原图、作者及许可。未经逐一物种鉴定，不能作为识别依据。</p>'+link('https://doi.org/10.15468/ab3s5x','iNaturalist · GBIF 研究级观察')+''+link('https://doi.org/10.23708/LK5VUI','SAGHAS')+link('https://doi.org/10.6084/m9.figshare.30556073.v1','GVS')+'<h3>中文成分与食物分类</h3><p>台湾卫生福利部食品药物管理署，食品营养成分资料集，原始资料、俗名及 10 项营养字段（按样品编号整合，另转简体）。FoodOn 食物材料分支选录。保留植物、菌藻等名称和编号，省略上级时归入总类（2026-09-20，CC BY 4.0）。</p>'+link('https://data.gov.tw/dataset/8543','食品营养成分资料集')+link('https://data.gov.tw/license','政府资料开放授权条款第 1 版')+link('https://foodon.org/','FoodOn 项目')+'<h3>食品与辅料</h3><p>USDA FoodData Central · SR Legacy 2018，以每 100 克可食部分计，保留英文记录名与营养字段。辅料另取 Open Food Facts 的 E 编码分类、名称和功能，部分中文名来自 Wikidata 标签。另有 77 则中文原理笔记，按主题说明成分来源、状态与食品中的作用。部分中文标题已按英文校订，相关检索词包括口语、分项和近义概念。原始索引保留历史条目与类别编码，不表示任何地区准许使用。</p>'+link(foodUrl,'USDA FoodData Central')+link(offUrl,'Open Food Facts 分类库')+link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')+link('https://www.wikidata.org/wiki/Wikidata:Licensing','Wikidata · CC0')+'<a class="out" href="'+url('data/additives.json')+'" download="additives.json">下载改编的辅料索引 '+icon('Download',15)+'</a>'+catalogNotes()+'<h3>仅在你的设备上</h3><p>语言、收藏和游戏最佳记录保存在本机浏览器，无需账号。离线文件与不同网址分别保存。中文标题使用朱雀仿宋，日文和韩文标题使用各自的 Noto Serif，正文使用对应地区的 Noto Sans。英文刊名使用 Fraunces，图标采用 Lucide。字体随书提供，阅读时无需联网下载。下方可查看字体与图标的许可。</p>'+['Fraunces','ZhuqueFangsong','AtlasSans','NotoSerifSC','LXGWWenKai','Cormorant','Lucide','Fredoka','NotoSansSC','NotoSerifJP','NotoSansJP','NotoSerifKR','NotoSansKR'].map(k=>'<a class="out" href="'+url('licenses/'+k+'.txt')+'" download="'+k+'.txt">'+k+' 授权 '+icon('Download',15)+'</a>').join('')+'</section>'}
