import {byId,url,photoInfo} from './data'
import {btn,icon,image,esc,link} from './ui'
export const board={type:'leaves',hidden:false,show:new Set(),selected:[],order:null}
export const sets={
 leaves:['叶片','看轮廓和叶脉。试着先找出三种边缘有锯齿的叶子。',[26,27,25,29,30,28,32,31,1,22,4,5,7,13,79,12,49,50]],
 grains:['种子与果实','有些「籽」其实是整个果实。点开看实拍，再沿着图鉴找到它的植株。',['1-1','14-12','16-3','13-10','58-1','59-g4','3-6','5-2','7-7','10-11','55-0','2-24','12-30','20-8','25-6','33-2','34-16','35-6','38-36','39-7','40-7','42-29','43-2','44-41','47-37','49-1','52-1','60-1','61-10','64-9','68-9','69-0','74-10','75-30','76-8','84-6','95-3','36-s','41-s','62-s','70-s','83-s','94-s','9-u119','23-t0','28-t3','30-g0','37-g3','57-g14','63-t0','67-g5','71-u21','72-g5','73-u8','56-u3','26-s','29-s','15-s','31-s','65-s']],
 powder:['研磨成粉','点图查看粉末和原来的样子。色泽也会受光线、干燥和加工方式影响。',['1-19','2-34','6-20','11-22','14-26','19-6','20-5','24-25','39-37','41-42','71-7','15-u44','61-g1','73-g2','43-g0','11-20','17-g0']],
 flowers:['花与花序','紫色花朵也可能结出黄色的果实。选一朵花，看看它最后长成了什么。',['2-14','4-0','5-7','6-0','7-4','9-24','10-6','12-4','15-2','18-16','19-10','21-1','22-1','24-9','28-2','30-2','31-15','33-9','36-11','38-3','39-29','40-4','42-19','48-2','52-4','54-0','56-1','63-7','65-36','66-17','68-7','70-9','73-7','75-3','77-0','79-5','13-g2','60-g2']],
 micro:['微观世界','看看丁香粉里的油腺、芹菜细胞和蘑菇的孢子。各图放大倍数不同。',['17-g0','11-20','58-4','64-7','85-g0','86-g1','87-4','59-u0']],
 plates:['植物图版','从枝叶一路找到花、果实和剖面。点图可以放大。',['1-3','3-1','11-3','13-4','14-5','16-10','29-2','37-2','41-6','48-0','49-5','53-2','55-2','56-3','57-0','58-6','59-0']]
}
export const boardItems=()=>board.order||sets[board.type][2]
export const plateFromKey=k=>byId(String(k).split('-')[0])
export function table(){
 const [label,sub]=sets[board.type],items=boardItems()
 return '<div class="wrap inner"><div class="boardHead">'+btn('go:home',icon('ArrowLeft',18)+' 食材图鉴','textbutton')+'<section><small>OBSERVATION TABLE</small><h1>标本桌</h1></section>'+btn('blind',icon(board.hidden?'Eye':'EyeOff',17)+(board.hidden?'显示名称':'遮住名称'),'pill')+'</div>'+
 '<div class="types">'+Object.entries(sets).map(([key,v])=>btn('tray:'+key,v[0],key===board.type?'on':'')).join('')+'</div><div class="boardBar"><p>'+sub+'</p>'+btn('mix',icon('Shuffle',17)+'打乱','textbutton')+'</div>'+
 '<section class="board '+board.type+'" aria-label="'+label+'">'+items.map((key,i)=>{
 const p=plateFromKey(key),k=photoInfo[key],hidden=board.hidden&&!board.show.has(key),title=hidden?'点我揭晓':p.name
 return '<article><span class="number">'+String(i+1).padStart(2,'0')+'</span><button class="sample" data-act="'+(hidden?'reveal:'+i:'spec:'+i)+'"><span>'+(k?'<img loading="lazy" src="'+url('photos/'+key+'.webp')+'" alt="">':image(p).replace(p.name+'示意图',''))+'</span><b>'+title+'</b>'+(k&&!hidden?'<small>'+esc(k[0])+'</small>':'')+'</button>'+(!hidden?btn('pick:'+p.id,icon(board.selected.includes(p.id)?'Check':'Plus',16),'circle pick '+(board.selected.includes(p.id)?'picked':''),'选择'+p.name+'进行对比'):'')+'</article>'
 }).join('')+'</section><p class="meta caption">'+(board.type==='leaves'?'叶片采用 AI 示意图，请点开查看实拍。':'图片取自 Wikimedia Commons，已缩放并转为 WebP。点击查看署名与许可。')+'各图不按同一比例展示，不能作为采食依据。</p>'+
 (board.type!=='leaves'?'<details><summary>本组图源与许可</summary>'+items.map(k=>{const [,name,artist,license,u,ref]=photoInfo[k];return '<p class="credit">'+link(ref,name)+' '+esc(artist)+' · '+link(u,license)+'</p>'}).join('')+'</details>':'')+
 '<div class="basket">'+(board.selected.length?board.selected.map(i=>btn('pick:'+i,image(byId(i))+byId(i).name+icon('X',14),'pair')).join(''):'<span>'+icon('Plus',16)+' 选两种放在一起看</span>')+(board.selected.length===2?btn('boardCompare','对比 '+icon('ArrowRight',16),'pill on'):'<small>'+board.selected.length+' / 2</small>')+'</div></div>'
}
