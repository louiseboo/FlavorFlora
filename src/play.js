import {labNav} from './wheel'
import {plates,photoInfo,byId,byName,url,unique} from './data'
import {btn,icon,image,select,bg,tags,shuffle,rnd,read,save,esc,topHero} from './ui'
import {credit} from './content'
export const lab={left:1,right:22,layer:'taste'}
const comparisons=[[1,22,'香菜与欧芹'],[14,16,'孜然与小茴香'],[3,58,'八角与洋茴香'],[65,66,'土豆与红薯'],[8,15,'花椒与黑胡椒'],[7,4,'罗勒与留兰香']]
export function compare(i){
 const p=byId(i),preset=comparisons.find(x=>x.slice(0,2).includes(i))
 Object.assign(lab,{left:i,right:preset?preset[0]===i?preset[1]:preset[0]:(plates.find(x=>x.id!==i&&x.family===p.family)||byName(p.pairs[0])).id,layer:'taste'})
}
function specimen(p,side,other){
 let content=lab.layer==='taste'?[['香气与味道',p.taste],['为什么',p.chem],['试试看',p.kitchen]]:lab.layer==='origin'?[['繁殖与原料',p.seed],['生物形态',p.habit],['来龙去脉',p.history]]:[]
 const seed=p.gallery.find(k=>/种子|籽粒|果实|干果|果粒|坚果|瘦果|种仁|荚果|核|萌发|种薯|珠芽|根茎|蒴果|原料|孢子|显微|鲜叶|图版/.test(photoInfo[k][0]))||p.gallery[0]
 return '<article class="specimen" style="--tint:'+bg(p)+'">'+select(side,side==='left'?'左侧食材':'右侧食材',plates.filter(x=>x!==other).map(x=>[x.id,x.name]),p.id,false)+
 (lab.layer==='photo'?btn('zoom:'+p.id+':'+(p.gallery.indexOf(seed)+1),'<img src="'+url('photos/'+seed+'.webp')+'" alt="'+esc(photoInfo[seed][0])+'">'+icon('ZoomIn'),'specImg photo'):btn('item:'+p.id,image(p,'',false),'specImg'))+
 '<div class="specBody"><h2>'+p.name+'</h2><i>'+p.sci+'</i><p class="meta">'+p.family+' · '+p.parts.join(' / ')+'</p>'+tags(p)+
 (lab.layer==='photo'?'<h3>'+esc(photoInfo[seed][0])+'</h3>'+credit(seed)+'<p>'+p.seed+'</p>':content.map(([t,v])=>'<h3>'+t+'</h3><p>'+v+'</p>').join(''))+btn('item:'+p.id,'查看详卡 '+icon('ArrowUpRight',15),'pill')+'</div></article>'
}
export function laboratory(){
 const a=byId(lab.left),b=byId(lab.right),same=a.notes.filter(x=>b.notes.includes(x)),both=unique([...a.pairs,...b.pairs]).filter(n=>![a.name,b.name].includes(n)&&a.pairs.includes(n)&&b.pairs.includes(n))
 return '<div class="wrap inner">'+labNav(false)+topHero([byId(13),byId(2),byId(3)],'FLAVOR LAB','风味实验室','选两种食材，比一比香气、亲缘和实物形态。')+
 '<div class="scrollChips">'+comparisons.map(([i,j,s])=>btn('preset:'+i+':'+j,s,'pill '+(a.id===i&&b.id===j?'on':''))).join('')+'</div>'+
 '<div class="labBar"><div class="tabs">'+[['taste','风味'],['origin','生物'],['photo','实物图']].map(([k,v])=>btn('layer:'+k,v,k===lab.layer?'on':'')).join('')+'</div>'+btn('randomPair',icon('Shuffle',17)+' 换一对','textbutton')+'</div>'+
 '<div class="insights">'+icon('Sparkles',20)+'<span>'+a.name+'和'+b.name+([a.id,b.id].includes(96)?'的原料来源不同':a.family===b.family?'同属'+a.family:'来自不同的科')+'。'+(same.length?'共同风味是'+same.join('、')+'。':'两张卡没有完全相同的风味标签。')+(both.length?'都能与'+both.join('、')+'搭配。':'')+'</span></div>'+
 '<div class="twos">'+specimen(a,'left',b)+specimen(b,'right',a)+'</div><p class="meta">风味标签为感官描述，未做强度测量。图像放大倍率不同。</p></div>'
}
const seeds=['1-1','2-24','3-6','5-2','7-7','10-11','12-30','13-10','14-12','16-3','20-8','21-5','22-16','25-6','27-5','33-2','34-16','35-6','38-36','39-7','40-7','42-29','43-2','44-41','47-37','49-1','52-1','55-0','58-1','59-g4','60-1','61-10','64-9','68-9','69-0','74-10','75-30','76-8','84-6','95-3','36-s','41-s','62-s','70-s','83-s','94-s','9-u119','23-t0','28-t3','30-g0','37-g3','57-g14','63-t0','67-g5','71-u21','72-g5','73-u8','56-u3']
const modes={seed:'看籽猜食材',leaf:'认认这片叶',story:'我是谁？'}
export const quiz={mode:'seed',items:[],current:0,score:0,answer:0}
export function startQuiz(mode){
 let pool=mode==='seed'?seeds.map(k=>[byId(k.split('-')[0]),k]):plates.filter(p=>mode==='story'||p.parts.includes('叶')&&[1,4,5,7,10,12,13,16,21,22,23,25,26,27,28,29,30,31,32,49,50,52,57,63,79,84].includes(p.id)).map(p=>[p,null])
 let items=shuffle(pool).slice(0,5).map(([p,k])=>{
 let opts=pool.filter(([x])=>x!==p)
 const choices=shuffle([p,...shuffle(opts).slice(0,3).map(a=>a[0])])
 return {p,k,choices}
 })
 Object.assign(quiz,{items,mode,current:0,answer:0,score:0})
}
export const best=()=>read('best-'+quiz.mode,0)
export function answer(id){
 const q=quiz.items[quiz.current]
 if(!q||quiz.answer||!q.choices.some(x=>x.id===id))return
 quiz.answer=id;q.chosen=id
 if(q.p.id===id)quiz.score++
 if(quiz.current===4)save('best-'+quiz.mode,Math.max(quiz.score,best()))
}
export function game(){
 if(!quiz.items.length)startQuiz(quiz.mode)
 const {mode,current,items,answer:id,score}=quiz
 const intro='<div class="wrap inner">'+topHero([byId(34),byId(4),byId(15)],'GUESS THE INGREDIENT','猜猜我是谁','每轮五题，答完就能翻开背后的食物故事。')+'<div class="tabs playtabs">'+Object.entries(modes).map(([m,t])=>btn('game:'+m,t,m===mode?'on':'')).join('')+'</div>'
 if(current===5)return intro+'<div class="game over"><div class="medal">'+icon('Trophy',36)+'</div><h2>认出了 '+score+' / 5 种食材</h2><p>本机最佳 '+best()+' / 5　·　点击下面的食材再看看</p><div class="review">'+items.map(({p,chosen})=>btn('item:'+p.id,image(p)+p.name+icon(chosen===p.id?'Check':'X',16),chosen===p.id?'yes':'no')).join('')+'</div>'+btn('game:'+mode,icon('RotateCcw',17)+' 再来一局','pill on')+'</div></div>'
 const {p,k,choices}=items[current]
 const clue=p.seed.replaceAll(p.name,'我')
 return intro+'<div class="game"><div class="gameHead"><strong>第 '+(current+1)+' / 5 题</strong><div class="steps">'+items.map((a,i)=>'<span class="'+(a.chosen?a.chosen===a.p.id?'yes':'no':i===current?'now':'')+'"></span>').join('')+'</div><span>答对 '+score+' 题</span></div><div class="ask"><div class="mystery '+mode+'">'+(mode==='story'?'<blockquote>“'+clue+'”</blockquote>':'<img alt="待识别的'+(k?'籽粒或果实':'植物示意图')+'" src="'+url(k?'photos/'+k+'.webp':p.image)+'">')+'</div>'+
 '<div class="quizright"><h2>'+({seed:'这些籽粒或果实来自谁？',leaf:'你认识这片叶吗？',story:'线索指向哪种食材？'})[mode]+'</h2><div class="answers">'+choices.map((c,i)=>'<button data-act="answer:'+c.id+'" '+(id?'disabled':'')+' class="'+(id?c===p?'yes':c.id===id?'no':'':'')+'"><span>'+'ABCD'[i]+'</span>'+c.name+'</button>').join('')+'</div>'+
 (id?'<div aria-live="polite" class="feedback"><b>'+(id===p.id?'猜对了！':'答案是'+p.name+'。')+'</b>'+(mode==='seed'?p.seed:p.habit)+(k?credit(k):'')+'</div><div class="actions">'+btn('item:'+p.id,'看详卡','pill')+btn('nextQ',(current===4?'看成绩':'下一题')+icon('ArrowRight',16),'pill on')+'</div>':'<p class="meta">'+(k?'实拍来自 Wikimedia Commons，答后显示图源。':'按 1 – 4 也可以作答。')+'</p>')+'</div></div></div></div>'
}
