import {icon,btn,esc,select,link,$} from './ui'
import {amount} from './data'
const palette=['#e6eadf','#b8df9c','#82c879','#43a46a','#208450','#075539']
const rangeColors=['#dce6da','#178354','#f49c35','#a38bd6','#ad6765']
const rangeLabels=['无记录','原生','引入','存疑','当地已消失']

const density=n=>n===0?0:n<100?1:n<500?2:n<1000?3:n<2000?4:5
const key=(color,label)=>'<span><b style="background:'+color+'"></b>'+label+'</span>'
const title=state=>state.occ===1?'引入':'原生'
const nameOf=(e,i)=>e.polygons[i][1]
const source=()=>'<div class="cartCredit">'+link('https://github.com/floracodex/wgsrpd-geojson/releases/tag/v1.0.0','Flora Codex, LLC')+' · '+link('https://www.naturalearthdata.com/','Natural Earth')+' · '+link('https://www.tdwg.org/standards/wgsrpd/','TDWG')+' · '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'</div>'
function paint(e,values,isRange,selected){
 const parts=[],dots=[]
 for(let i=0;i<e.polygons.length;i++){
  const [code,label,d,x,y,tiny]=e.polygons[i],k=values[i]
  const fill=isRange?rangeColors[k]:palette[density(k)]
  const attr=' data-act="place:'+i+'" data-label="'+esc(label)+'" data-count="'+k+'" fill="'+fill+'" class="zone '+(selected===String(i)?'chosen':'')+'"'
  if(d)parts.push('<path '+attr+' d="'+d+'"/>')
  if(tiny)dots.push('<circle '+attr+' cx="'+x+'" cy="'+y+'" r="'+(k?2.8:1.6)+'"/>')
 }
 const marker=selected===''?'':'<circle class="placePin" cx="'+e.polygons[+selected][3]+'" cy="'+e.polygons[+selected][4]+'" r="7"/>'
 return '<div class="mapScroll"><svg class="land" viewBox="0 0 1000 500" role="img" aria-label="'+(isRange?'此物种的全球分布，各记录区可在下方列表中查看':'当前条件下各地区的植物分类记录数量，也可用下方菜单选区')+'"><path fill="#d9eff4" d="'+e.outline+'"/>'+parts.join('')+dots.join('')+marker+'</svg></div>'
}
function tools(){
 return '<div class="mapTools">'+btn('scaleMap:-1', '－','circle','缩小地图')+btn('scaleMap:1','＋','circle','放大地图')+'</div>'
}
const geoGuide='按植物地理区展示，非国界或行政区划。小岛用点表示。'
const pickSort=(a,b)=>a[1].localeCompare(b[1],'zh')
export function globe(d,e,state,items){
 const {area,occ,reg,geo}=state
 const current=area===''?'':nameOf(e,+area)
 const toggle='<button type="button" class="globeToggle" aria-expanded="'+geo+'" data-act="mapToggle">'+icon('Globe2',20)+' 按地图探索'+(current?' · '+current:'')+icon('ChevronDown',16)+'</button>'
 if(!geo)return toggle
 const counts=e.polygons.map(()=>0)
 for(const i of items)for(const j of d.rows[i][8][occ])counts[j]++
 const opts=e.polygons.map((p,i)=>[i,p[1]+' · '+counts[i]]).filter(([i])=>reg===''||d.areas[i][1]===+reg).sort(pickSort)
 const label=title(state)
 const message=current?current+'　'+label+'记录 '+amount(counts[+area])+' 条':'点选一个植物分布区，查看下方的名录。'
 return '<div class="mapCard atlasMap" data-mode="'+label+'"><div class="mapHead">'+toggle+'<div class="tabs">'+[0,1].map(i=>btn('occ:'+i,rangeLabels[i+1],i===occ?'on':'')).join('')+'</div></div>'+
 '<div class="mapBar"><div class="mapText" data-default="'+esc(message)+'" aria-live="polite">'+esc(message)+'</div>'+tools()+'</div>'+
 paint(e,counts,false,area)+'<div class="mapUnder"><div class="key">'+palette.map((color,i)=>key(color,['0','1–99','100–499','500–999','1,000–1,999','2,000+'][i])).join('')+'</div>'+select('area','全部分布区',opts,area)+'</div>'+
 '<p>深浅表示当前搜索与筛选条件下各区的'+label+'记录条数。'+geoGuide+'原生分布和驯化地、今天的种植地可能不同。</p>'+source()+'</div>'
}
export function rangeMap(d,e,areas){
 if(!areas.some(a=>a.length))return ''
 const values=e.polygons.map(()=>0)
 for(let i=3;i>=0;i--)for(const j of areas[i])values[j]=i+1
 const regions=[]
 for(const [i,v]of values.entries())if(v)regions.push([i,nameOf(e,i)+' · '+rangeLabels[v]])
 const legend=rangeColors.map((color,i)=>key(color,rangeLabels[i])).join('')
 return '<div class="mapCard rangeMap"><div class="mapBar"><div class="mapText" data-default="查看各地的分布状态" aria-live="polite">查看各地的分布状态</div>'+tools()+'</div>'+
 paint(e,values,true,'')+'<div class="key">'+legend+'</div><div class="rangePick">'+select('rangeArea','查看有记录的分布区',regions.sort(pickSort),'')+'<div class="locate"></div></div><p>'+geoGuide+'原生范围不能直接推断驯化地或当代产区。</p>'+source()+'</div>'
}
export function changeSize(el,change){
 const panel=$('.mapScroll',el.closest('.mapCard')),svg=$('svg',panel)
 const start=panel.scrollWidth,h=panel.scrollHeight
 const scale=Math.max(1,Math.min(5,+ (panel.dataset.scale||1)+change))
 const cx=(panel.scrollLeft+panel.clientWidth/2)/start,cy=(panel.scrollTop+panel.clientHeight/2)/h
 panel.dataset.scale=scale
 panel.style.maxHeight=(panel.clientWidth/2+4)+'px'
 svg.style.width=(100*scale)+'%'
 panel.scrollLeft=panel.scrollWidth*cx-panel.clientWidth/2
 panel.scrollTop=panel.scrollHeight*cy-panel.clientHeight/2
}
const info=(card,node)=>node?node.dataset.label+'　'+(card.classList.contains('rangeMap')?rangeLabels[+node.dataset.count]:card.dataset.mode+'记录 '+amount(+node.dataset.count)+' 条'):''
export function hoverPlace(el,exit=false){
 const card=el.closest('.mapCard'),readout=$('.mapText',card)
 readout.textContent=exit?readout.dataset.default:info(card,el)
}
export function pickRange(i){
 const card=$('.rangeMap')
 if(!card)return
 const key='[data-act="place:'+i+'"]',zone=$(key,card)
 const status=Number(zone?.dataset.count||0)
 card.querySelectorAll('.zone.chosen').forEach(n=>n.classList.remove('chosen'))
 if(zone)card.querySelectorAll(key).forEach(n=>n.classList.add('chosen'))
 $('#rangeArea',card).value=status?i:''
 const message=$('.mapText',card)
 message.dataset.default=message.textContent=info(card,zone)||'查看各地的分布状态'
 $('.locate',card).innerHTML=status===1||status===2?btn('openArea:'+i+':'+(status-1),'看该区名录 '+icon('ArrowRight',15),'textbutton'):''
}
