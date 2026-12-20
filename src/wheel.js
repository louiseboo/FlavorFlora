import {plates,byId,url} from './data'
import {btn,icon,image,portrait,rnd,esc} from './ui'

// A discovery aid for qualitative words in the profiles, not a measured sensory scale.
export const families=[
 ['青草',1,'#b6c8a0',['青草','草本','清新','干草'],'揉开一片叶子','刚割过的草、撕开的青叶和晒干的草垛，闻起来有哪里不同？'],
 ['花果',38,'#decbc1',['花香','果香','柑橘'],'花瓣还是果皮？','想到香菜时，可以先想它的叶子，再想压碎的熟果。两者的香味并不一样。'],
 ['甜酸',37,'#e2d7b4',['甘甜','清甜','酸甜','酸味'],'闻起来甜，吃起来呢？','肉桂的气味让人联想到甜点。舌头感到的甜味和鼻子闻到的甜香，可以分开描述。'],
 ['辛麻',2,'#d3af94',['辛辣','麻感','辛香','硫香'],'辣、麻和冲鼻','辣椒给人灼热感，花椒让嘴唇像有细小气泡。它们都能调味，触感却很不一样。'],
 ['木香',11,'#c2ae94',['木香','松木','温暖'],'树皮和松林','一片干桂皮和一枝迷迭香来自不同的植物部位，也能让人想到木头和枝叶。'],
 ['焙香',40,'#d0bf9e',['坚果','谷香','豆香','烘烤'],'烤箱门打开的一刻','从生豆到烘焙豆，从麦粒到面包，想想加热前后多了哪些气味。'],
 ['鲜醇',45,'#b8c9c9',['鲜味','海洋','发酵','乳香','油润','鱼腥'],'鲜味从哪里来？','蘑菇、番茄和海带长得完全不同，却都能为一锅汤贡献鲜味。'],
 ['苦涩',73,'#b1bdb0',['微苦','微涩','泥土'],'细细分辨回味','苦是味觉，涩常来自口腔里的收敛感。泥土气息则主要靠鼻子感知。'],
 ['清凉',4,'#c8dace',['清凉','清淡'],'清凉还是清淡？','薄荷让人感到凉，黄瓜则清淡多汁。清爽的感觉可以有好几种来源。']
]
export const wheel={family:1,tag:''}
export function setTaste(tag){
 const i=families.findIndex(x=>x[3].includes(tag))
 if(i!==-1)Object.assign(wheel,{family:i,tag})
}
export function spin(){
 wheel.family=rnd(families.map((_,i)=>i).filter(i=>i!==wheel.family))
 wheel.tag=''
}
export function wheelMatches(){
 const targets=wheel.tag?[wheel.tag]:families[wheel.family][3]
 return plates.filter(p=>p.notes.some(x=>targets.includes(x))).sort((a,b)=>b.notes.filter(x=>targets.includes(x)).length-a.notes.filter(x=>targets.includes(x)).length)
}
const modes = [['lab','食材对比'],['wheel','风味轮'],['molecules','风味分子'],['balance','种子天平']]
export function labNav(current) {
  return '<div class="labNav tabs" role="group" aria-label="风味实验室">' +
    modes.map(([id, label]) => `<button type="button" data-act="go:${id}" class="${current===id?'on':''}" aria-pressed="${current===id}">${label}</button>`).join('') +
    '</div>'
}
const polar=(deg,r)=>[50+Math.sin(deg*Math.PI/180)*r,50-Math.cos(deg*Math.PI/180)*r].map(v=>v.toFixed(3))
function wheelButtons(){
 const step=360/families.length
 const slices=families.map(([name,id,color],i)=>{
  const mid=step*i,a=mid-step/2,b=mid+step/2
  const path='M'+polar(a,18)+' L'+polar(a,49)+' A49 49 0 0 1 '+polar(b,49)+' L'+polar(b,18)+' A18 18 0 0 0 '+polar(a,18)+' Z'
  const [x,y]=polar(mid,34)
  return ['<path class="'+(i===wheel.family?'picked':'')+'" data-act="sector:'+i+'" fill="'+color+'" d="'+path+'" />','<button class="sector" aria-pressed="'+(i===wheel.family)+'" style="left:'+x+'%;top:'+y+'%" data-act="sector:'+i+'">'+image(byId(id),'',false).replace(byId(id).name+'示意图','')+'<span>'+name+'</span></button>']
 })
 return '<div class="roulette"><div class="rotor"><svg viewBox="0 0 100 100" aria-hidden="true">'+slices.map(s=>s[0]).join('')+'</svg>'+slices.map(s=>s[1]).join('')+'</div>'+btn('spin','<img alt="" src="'+url('sprout.svg')+'"><b>转一转</b>','spin','转一转，随机选择风味')+'</div>'
}
export function tasteWheel(){
 const [name,,,options,title,text]=families[wheel.family],matches=wheelMatches()
 const choices=['',...options].map(tag=>btn('hint:'+tag,tag||'这一组','pill '+(tag===wheel.tag?'on':''))).join('')
 return '<div class="wrap inner wheelPage">'+labNav('wheel')+'<div class="palette"><section><small>Flavor Wheel</small><h1>今天想尝什么味道？</h1><p>选一块颜色，或点中间的小芽随机转一转。</p>'+wheelButtons()+'</section>'+
 '<section class="wheelList"><div class="wheelInfo"><small><span>Nº '+String(wheel.family+1).padStart(2,'0')+'</span> '+name+'</small><h2>'+title+'</h2><p>'+text+'</p></div><div class="wheelTags">'+choices+'</div>'+
 '<div class="resultsHeading"><span aria-live="polite">找到 <b>'+matches.length+'</b> 种食材</span>'+btn('wheelPair',icon('Scale',16)+' 挑两种对比','textbutton'+(matches.length<2?' gone':''))+'</div><div class="miniGrid">'+matches.map(p=>btn('item:'+p.id,portrait(p)+ '<strong>'+p.name+'</strong><small>'+esc(p.notes.filter(n=>options.includes(n)).join(' · '))+'</small>','wItem')).join('')+'</div></section></div><p class="meta">按图鉴里的感官描述分组，色块大小不代表香气强度。</p></div>'
}
