import {symbol,unit,pile} from './grains'
import {byId,plates,url,amount} from './data'
import {facts,fmt,sidUrl,sourceWeights} from './biology'
import {icon,btn,esc,rnd,link,select,$} from './ui'
import {labNav} from './wheel'

const names={43:'芝麻',15:'胡椒',48:'枸杞',26:'甘蓝',12:'白菜',39:'可可',41:'稻',53:'香荚兰',77:'枣',47:'莲',23:'月桂',64:'芹',61:'洋葱',52:'细香葱',60:'黑种草',78:'薯蓣',74:'葡萄'}
const herbs=new Map(plates.map(p=>[p.sci,p]))
const choices=Object.entries(facts).map(([sc,[uuid,storage,rows,common,key]])=>{
 const plate=herbs.get(sc),g=rows.find(a=>a[0]==='Seed')
 if(!g)return null
 const label=names[plate?.id]||plate?.name||common||sc
 return {sc,uuid,plate,label,n:g[1],lo:g[2],hi:g[3],mass:g[4],image:plate?.image||(key?'botany/'+key+'.webp':'sprout.svg')}
}).filter(Boolean)
const ready=new Map(choices.map(entry=>[entry.sc,entry]))
const pantry=choices.filter(f=>f.plate).sort((a,b)=>a.plate.id-b.plate.id)
const get=id=>ready.get(byId(id)?.sci)
const combinations=[[43,42],[33,44],[7,40],[15,70],[9,75],[2,71]].filter(([a,b])=>get(a)&&get(b))
export const balance={a:get(43),b:get(42),count:20}
export function setPair(a,b,count=1){
 if(!a||!b||a.sc===b.sc)return
 balance.a=a.mass<=b.mass?a:b
 balance.b=a.mass<=b.mass?b:a
 balance.count=count
}
export function weigh(sc){
 const item=ready.get(sc)
 if(item)setPair(item,item.sc===get(42).sc?get(43):get(42))
}
export const preset=i=>setPair(...combinations[i].map(get))
export function randomBalance(){
 const a=rnd(pantry)
 const other=pantry.filter(b=>{const ratio=Math.max(a.mass/b.mass,b.mass/a.mass);return ratio>=2&&ratio<550&&![balance.a,balance.b].includes(b)})
 setPair(a,rnd(other))
}
export function chooseSample(id,sc){
 const e=ready.get(sc),other=balance[id==='sampleA'?'b':'a']
 setPair(e,other)
 return e===balance.a?'sampleA':'sampleB'
}
let pieces=[]
const stand=()=>{
 const {a,b}=balance
 const side=(item,key,x)=>'<g class="pan '+key+'"><path fill="none" stroke="#478552" stroke-width="4" d="M'+(x-83)+' 187 L'+x+' 56 L'+(x+83)+' 187"/><circle cx="'+x+'" cy="56" r="8" fill="#f7be2a" stroke="#2d6a3f" stroke-width="4"/><ellipse cx="'+x+'" cy="183" rx="92" ry="14" fill="#fffaed"/>'+(key==='panL'?'<g class="grainPile"></g>':unit('grainB',640,151,35,36))+'<path fill="'+(key==='panL'?'#ff9f51':'#eda1bb')+'" stroke="'+(key==='panL'?'#d7782a':'#cf668c')+'" stroke-width="3.5" d="M'+(x-93)+' 182 q93 12 186 0 Q'+(x+85)+' 229 '+x+' 229 Q'+(x-85)+' 229 '+(x-93)+' 182Z"/><path d="M'+(x-61)+' 200 q10 10 34 13" stroke="#fff1d9" stroke-width="6" stroke-linecap="round" fill="none"/></g>'
 pieces=pile(maxCount())
 return '<svg viewBox="0 0 760 310" class="scaleArt" aria-hidden="true"><defs>'+symbol(a,'grainA')+symbol(b,'grainB')+'</defs>'+
 '<ellipse cx="380" cy="283" rx="117" ry="10" fill="#c3d995" opacity=".52"/><path d="M369 53L353 259H407L391 53Z" fill="#76b23a" stroke="#22683f" stroke-width="5"/>'+
 '<path d="M295 280Q299 254 323 248 Q380 237 437 248 Q461 254 465 280Z" fill="#35804c" stroke="#166038" stroke-width="5"/>'+
 '<g class="beam"><path d="M114 56Q380 48 646 56" stroke="#17603c" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M114 53H646" stroke="#5d9f4b" stroke-width="5" fill="none" stroke-linecap="round"/></g>'+
 side(a,'panL',120)+side(b,'panR',640)+
 '<circle cx="380" cy="55" r="34" fill="#ffcd3c" stroke="#266f40" stroke-width="4"/><g fill="#164626"><ellipse cx="368" cy="52" rx="3.7" ry="5.2"/><ellipse cx="392" cy="52" rx="3.7" ry="5.2"/></g><path d="M374 63q6 8 12 0" stroke="#164626" fill="none" stroke-width="3.2" stroke-linecap="round"/><g fill="#fb8e58"><ellipse cx="359" cy="61" rx="5" ry="3.4"/><ellipse cx="401" cy="61" rx="5" ry="3.4"/></g>'+
 '<path d="M381 22Q347 29 346 4Q374 2 381 22M381 22Q385 0 414 4Q411 27 381 22" fill="#228547"/>'+
 '<g fill="#ffb820"><path d="M278 115l6 16 16 6-16 5-6 17-6-17-16-5 16-6z"/><path d="M502 168l4 12 10 3-10 4-4 10-3-10-11-4 11-3z"/></g></svg>'
}
const maxCount=()=>Math.max(5,Math.ceil(1.65*balance.b.mass/balance.a.mass))
const ratio=()=>balance.b.mass/balance.a.mass
const filled=()=>Math.max(0,Math.min(100,(balance.count-1)*100/(maxCount()-1)))+'%'
export function verdict(){
 const fraction=balance.count/ratio()
 return {angle:-10*Math.tanh(Math.log(fraction)),done:balance.count===Math.round(ratio()),fraction}
}
export function moveScale(n){
 const {a,b}=balance
 balance.count=Math.max(1,Math.min(maxCount(),Math.round(n)||1))
 const el=$('.balanceGame')
 if(!el)return
 const {angle,done,fraction}=verdict()
 const visible=Math.min(pieces.length,balance.count)
 const tokens=$('.grainPile')
 if(tokens.childElementCount!==visible)tokens.innerHTML=pieces.slice(0,visible).join('')
 $('#representative').hidden=visible===balance.count
 el.style.setProperty('--tilt',angle+'deg')
 el.style.setProperty('--drift',Math.sin(angle*Math.PI/180)*260+'px')
 el.style.setProperty('--inset',(1-Math.cos(angle*Math.PI/180))*260+'px')
 el.classList.toggle('solved',done)
 $('#quantity').value=balance.count
 $('#quantity').setAttribute('aria-valuetext',amount(balance.count)+' 粒')
 $('#quantity').style.setProperty('--progress',filled())
 $('#unitCount').textContent=amount(balance.count)+' 粒'
 $('#massL').textContent=fmt(a.mass*balance.count,5)+' mg'
 $('#massR').textContent=fmt(b.mass,5)+' mg'
 $('#scaleHint').textContent=done?'这是最接近的整粒数！':fraction<1?'左边轻了，再加一些':'左边重了，减一点试试'
 $('#scaleDelta').textContent=done?'按中位数折算，约为 '+fmt(ratio(),4)+' 倍':'相差约 '+fmt(Math.abs(b.mass-a.mass*balance.count),3)+' mg'
 $('#minusOne').disabled=balance.count<=1
 $('#plusOne').disabled=balance.count>=maxCount()
}
export function solve(){moveScale(Math.round(ratio()))}
function sample(item,other,id){
 const list=pantry.includes(item)?pantry:[item,...pantry]
 return '<div class="sampleControls"><div class="samplePick"><img src="'+url(item.image)+'" alt="">'+select(id,id==='sampleA'?'左盘食材':'右盘食材',list.filter(x=>x!==other).map(x=>[x.sc,x.label]),item.sc,false)+'</div><strong id="'+(id==='sampleA'?'massL':'massR')+'"></strong><small>'+esc(item.sc)+'</small></div>'
}
const quote=v=>'<div><b>'+esc(v.label)+'</b><p>每千粒 '+fmt(v.mass,5)+' g · '+v.n+' 条'+(v.n>1?'，范围 '+fmt(v.lo,4)+'–'+fmt(v.hi,4)+' g':'')+'</p>'+link(sidUrl+v.uuid,v.sc)+(v.plate?btn('item:'+v.plate.id,'看详卡 '+icon('ArrowRight',14),'textbutton'):'')+'</div>'
export function balancePage(){
 const {a,b,count}=balance
 return '<div class="wrap inner balance">'+labNav('balance')+'<section class="balanceGame"><div class="balanceHead"><small>SEED BALANCE</small><h1>种子天平</h1><p>几粒<b>'+esc(a.label)+'</b>的种子，能和一粒<b>'+esc(b.label)+'</b>的种子一样重？</p></div><div class="weigh">'+stand()+
 '<div class="counter leftCount"><b id="unitCount">'+amount(count)+' 粒</b></div><div class="counter rightCount"><b>1 粒</b></div>'+
 '<div class="sampleRow">'+sample(a,b,'sampleA')+sample(b,a,'sampleB')+'</div></div>'+
 '<div class="sliderBlock"><p role="status"><b id="scaleHint"></b>　<small id="scaleDelta"></small></p><div class="slideRow"><button class="circle" id="minusOne" data-act="adjust:-1" aria-label="减少一粒">−</button><input type="range" min="1" max="'+maxCount()+'" value="'+count+'" step="1" aria-label="左盘的粒数" id="quantity"><button class="circle" id="plusOne" data-act="adjust:1" aria-label="增加一粒">+</button></div><div class="actions">'+btn('randomBalance',icon('Shuffle',16)+' 换一组','pill')+btn('solve',icon('Scale',16)+' 帮我配平','pill on')+'</div></div></section>'+
 '<div class="seedOptions">'+combinations.map(([l,r],i)=>btn('samplePair:'+i,esc(get(l).label+' × '+get(r).label),'pill '+(get(l)===a&&get(r)===b?'on':''))).join('')+'</div>'+
 '<p class="weightGuide">左盘自动放较轻的种子。种子形状为示意，大小不按比例，倾角只提示轻重。<b id="representative" hidden>左盘数量较多，最多画出 420 粒。</b></p>'+
 '<details class="evidence"><summary>这些数字怎么算？</summary><div class="scaleRefs">'+quote(a)+quote(b)+'</div><p>取种子数据库里称量材料注明为 Seed 的千粒重中位数，除以 1,000 后换算为毫克。用未四舍五入的数值计算轻重比例。实际种子会随品种、含水量、采集地点和附属结构不同而变化，结果只作量级比较。</p>'+link(sourceWeights,'SID · 称量说明')+link('https://creativecommons.org/licenses/by/2.0/','SER / INSR / RBG Kew · CC BY 2.0')+'</details></div>'
}
