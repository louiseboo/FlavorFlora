import {namesFor} from './i18n/catalog'
import molecules from './molecules.json'
import {byId,norm,url} from './data'
import {icon,btn,image,link,esc,topHero} from './ui'
import {labNav} from './wheel'
export const allMolecules=molecules
export const chemState={q:'',group:'全部'}
const pairs=[[439570,16724,'互为镜像'],[6989,10364,'取代位置不同'],[638011,643779,'双键几何构型不同'],[442793,5281794,'姜辣素与姜烯酚'],[5280489,446925,'相同分子式，不同碳骨架']]
const groups=['香气','口腔感觉','滋味','色泽']
const commonEN={439570:'(R)-(−)-Carvone',16724:'(S)-(+)-Carvone',22311:'Limonene',638011:'Geranial · Citral A',643779:'Neral · Citral B',637511:'(E)-Cinnamaldehyde',637563:'(E)-Anethole',6654:'α-Pinene',6134:'β-Lactose'}
const en=m=>commonEN[m.cid]||m.en
const structure=m=>'<img alt="'+esc(m.name)+'二维结构式" loading="lazy" src="'+url('structures/'+m.cid+'.svg')+'">'
const formula=m=>m.formula.replace(/[0-9]+/g,x=>'<sub>'+x+'</sub>')
const moleculeById=cid=>molecules.find(m=>m.cid===cid)
const matchMol=(m,q)=>[m.name,...namesFor(m.name),en(m),m.en,m.cid,m.formula,...m.plates.flatMap(i=>[byId(i).name,...namesFor(byId(i).name)])].some(x=>norm(x).includes(q))
const smallLink=m=>btn('mol:'+m.cid,icon('Orbit',16)+esc(m.name),'chemTag')
export const plateChem=p=>molecules.filter(m=>m.plates.includes(p.id)).map(smallLink).join('')
export const chemMatches=q=>norm(q)?molecules.filter(m=>[m.name,...namesFor(m.name),en(m),m.en,m.formula,m.cid].some(t=>norm(t).includes(norm(q)))).slice(0,5).map(smallLink).join(''):''
export function chemPage(){
 return '<div class="wrap inner chemPage">'+labNav('molecules')+topHero(byId(40),'Sensory Chemistry','风味分子','香气、滋味、刺激感和颜色，各自从哪里来？')+
 '<div class="chemTools"><div class="tabs">'+['全部',...groups].map(g=>btn('chemGroup:'+g,g,g===chemState.group?'on':'')).join('')+'</div><div class="catalogSearch">'+icon('Search')+'<input id="chemSearch" type="search" spellcheck="false" placeholder="搜分子、食材、分子式或 CID" aria-label="搜索风味分子" value="'+esc(chemState.q)+'"></div></div><div id="chemResults">'+chemResults()+'</div><p class="meta">二维结构源自 PubChem 记录，以 RDKit 绘制。所举成分用于解释风味与色泽，不代表含量、用量或食品添加许可。</p></div>'
}
export function chemResults(){
 const subset=molecules.filter(m=>(chemState.group==='全部'||m.cat===chemState.group)&&matchMol(m,norm(chemState.q)))
 return '<div class="resultsHeading"><span role="status">'+subset.length+' 个分子</span>'+btn('mol:'+molecules[Math.floor(Math.random()*molecules.length)].cid,icon('Dices',17)+' 随机认识一个','textbutton')+'</div>'+(subset.length?'<div class="chemGrid">'+subset.map(m=>'<button class="chemCell" data-act="mol:'+m.cid+'"><span class="chemLabel"><span>'+m.cat+'</span><b>'+formula(m)+'</b></span>'+structure(m)+'<strong>'+esc(m.name)+'</strong><small>'+esc(en(m))+'</small><span class="examples">'+m.plates.map(i=>image(byId(i))).join('')+'</span></button>').join('')+'</div>':'<div class="empty"><h3>还没有这样的分子</h3><p>换一个成分名，或试试“香菜”和“孜然”。</p>'+btn('clearChem','查看全部','pill')+'</div>')
}
const molecularDrawing=(m,other)=>'<div class="structure">'+(other?btn('mol:'+m.cid,structure(m)+'<b>'+esc(m.name)+icon('ArrowRight',16)+'</b>'):structure(m)+'<b>'+esc(m.name)+'</b>')+'<span>'+formula(m)+'</span></div>'
export function moleculeDetail(cid,back,close){
 const m=moleculeById(cid),pair=pairs.find(x=>x.slice(0,2).includes(cid)),other=pair&&moleculeById(pair[0]===cid?pair[1]:pair[0])
 return '<section class="sheet moleculeSheet">'+close+(back?btn('back',icon('ArrowLeft',16)+' 返回上一条','textbutton'):'')+'<small>风味分子 · '+m.cat+'</small><h2 id="dialogTitle">'+esc(m.name)+'</h2><i>'+esc(en(m))+'</i><div class="chemDraw">'+(other?'<div class="relation">'+icon('Scale',17)+pair[2]+'</div>':'')+'<div class="draws">'+molecularDrawing(m,false)+(other?molecularDrawing(other,true):'')+'</div></div><p>'+esc(m.note)+'</p>'+(other?'<p><b>'+esc(other.name)+'</b>　'+esc(other.note)+'</p>':'')+'<h3>'+icon('Sprout',18)+' 在这些食材里</h3><div class="pairings">'+m.plates.map(id=>btn('item:'+id,image(byId(id))+byId(id).name,'pair')).join('')+'</div><h3>'+icon('BookOpen',18)+' 分子资料</h3>'+[m,...(other?[other]:[])].map(x=>link('https://pubchem.ncbi.nlm.nih.gov/compound/'+x.cid,'PubChem · '+x.name+' · CID '+x.cid)).join('')+(pair?.[0]===439570?link('https://www.acs.org/molecule-of-the-week/archive/c/carvone.html','美国化学会 · 香芹酮的两种构型'):'')+
 (m.cat==='香气'&&m.plates.length>1?'<p class="aromaContext"><span>两种食材里都能找到一种分子，闻起来就会一样吗？还要看含量、加工方法，以及和它一起出现的其他成分。</span> '+link('https://cosylab.iiitd.edu.in/flavordb2/how_to_use','FlavorDB2')+'</p>':'')+
 '<p class="meta">选取 PubChem 收录的一种结构表示，采用 RDKit 绘制。食材可能含多种异构体，风味也受浓度、其他成分和加工影响。</p>'+btn('go:molecules','逛逛所有分子 '+icon('ArrowRight',16),'pill')+'</section>'
}
