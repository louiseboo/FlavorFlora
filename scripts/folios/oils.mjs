// Original comparison plates for the oils chapter, CC BY 4.0.
// Run node scripts/folios/oils.mjs [output directory].
// Oil colour, serving volumes, kernel sizes and droplet sizes are illustrative.
import sharp from 'sharp'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'
const dir=process.argv[2]||'public/cabinet'
await mkdir(dir,{recursive:true})
let n=8126
const rand=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
const f=x=>Math.round(10*x)/10
const loop=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const stroke='#263d30'
const shade='#604321'
const oil='#c7a347'
const cup='#d6e0d4'
const path=(d,fill='none',line=stroke,w=2,a=1)=>`<path d="${d}" stroke="${line}" stroke-width="${w}" opacity="${a}" fill="${fill}"/>`
const oval=(x,y,w,h,fill,line='none',a=1,border=1.5)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(h)}" fill="${fill}" stroke="${line}" stroke-width="${border}" opacity="${a}"/>`
const move=(x,y,s,deg,svg)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${deg}) scale(${f(s)})">${svg}</g>`
const grad=(key,stops)=>`<linearGradient id="${key}">${stops.map(([x,c,a=1])=>`<stop offset="${x}%" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
const defs=grad('glass',[[0,'#708272'],[4,'#e5ede2'],[10,'#96ae9f'],[19,'#fff',.72],[48,'#c9d4ce',.25],[72,'#e1e6c7',.42],[88,'#cedcc8'],[96,'#96ac9c'],[100,'#b7c8b2']])+
 grad('lipid',[[0,'#8f671c'],[7,'#dbb249'],[19,'#f0dc86'],[34,'#e6c85a'],[75,'#d9af38'],[93,'#b57f14'],[100,'#946619']])+
 grad('aluminium',[[0,'#6a7767'],[6,'#b4c0b0'],[21,'#fbf9ed'],[41,'#dae1d7'],[73,'#9cae9f'],[92,'#72806e'],[100,'#b7c0b0']])+
 grad('bark',[[0,'#8f4b26'],[28,'#bf7644'],[58,'#ce8c4b'],[100,'#88482c']])
const output=async(id,body)=>{
  const source=`<svg width="1520" height="1232" viewBox="0 0 760 616" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
  await sharp(Buffer.from(source)).resize(920).webp({quality:88,alphaQuality:91,effort:5}).toFile(join(dir,id+'.webp'))
}
function beaker(){
  return oval(504,536,196,29,stroke,'none',.10)+
  path('M383 211 Q380 219 392 231 L407 497 Q408 529 536 535 Q667 532 668 498 L683 237 L714 219 Q716 214 693 210 Q633 184 527 184 Q394 185 383 211Z','url(#glass)',stroke,2,.85)+
  path('M405 325 L414 491 Q417 514 537 517 Q653 514 661 490 L671 325Z','url(#lipid)',shade,1.5)+
  oval(538,325,133,25,'#f2d673',shade)+oval(538,326,122,21,'#dfb947','#fff1af',.82)+
  path('M403 235 Q474 259 603 250 Q652 248 683 232 M383 213 Q431 250 601 242 Q671 239 685 228 L713 218 M408 490 Q427 518 533 521 T664 490')+
  path('M423 256 L435 485','none','#fffef2',11,.64)+path('M439 258 L446 460 M658 253L651 458','none','#fff',3,.58)+
  path('M465 319 Q495 305 576 312 M482 509 Q541 519 610 506','none','#fff9cb',3,.92)+
  loop(18,i=>path(`M592 ${269+i*12}q${i%4===0?43:20} -1 ${i%4===0?54:27} -5`,'none',stroke,1.8,.8))
}
function oat(){
  return path('M-38 2 C-27 -15 15 -16 42 -3 Q28 9 -2 10 Q-26 10 -38 2Z','#d6af69','#735423',1.25)+
    path('M-33 0 Q-7 -7 40 -3 Q20 1 -1 4 T-33 0Z','#efd28c','#997434',1.1)+
    path('M-22 -5 Q-5 -13 32 -5 M-24 6Q3 11 25 2','none','#f9e3ad',1.5)+
    loop(4,i=>path(`M-32 ${i+1}l-${5+rand()*10} ${-rand()*7}`,'none',shade,.6))
}
function tomatoSeed(){
  return path('M-13 8 C-11 -16 11 -16 13 -4 C14 6 2 12 -13 8Z','#e5be73','#965e39',1.2)+
    path('M-10 5 C4 -9 13 -2 6 4 Q2 7 -4 6','none','#fff0b3',1.8)+
    loop(9,i=>path(`M${-9+i*2} ${-1-7*Math.sin(i/8*Math.PI)}l-2 -4`,'none','#8a6333',.6))
}
function tomato(){
 const flesh=oval(0,7,134,122,'#a04428','#642b1b')+oval(0,0,135,119,'#b73d26',shade)+oval(0,0,128,113,'#dd6442','#ffe09d')
 const chamber=()=>path('M8 -78Q1 -106 30 -96 Q100 -80 104 -17 C107 30 11 -13 8 -78Z','#9c3920','#f6a570',2)+
   path('M17 -70 Q24 -93 57 -58 T93 -5 Q56 -7 17 -70Z','#d9a150','none')+
   loop(6,j=>move(26+53*Math.sin(.28*j),-69+12*j,.65,-70+j*20,tomatoSeed()))
 return flesh+loop(4,i=>move(0,0,.96,90*i,chamber()))+oval(0,1,31,27,'#e47c52')+
  loop(27,i=>path(`M${117*Math.cos(i*.239)} ${105*Math.sin(i*.239)}l-3 1`,'none','#ffc383',2))
}
function kernel(){
 return path('M-42 3 C-20 -34 38 -32 38 -3 C38 25 -12 30 -42 3Z','url(#bark)','#713919',1.6)+
   loop(14,i=>path(`M-38 3 Q-7 ${-37+5.5*i} ${24+rand()*8} ${-15+i*2.1}`,'none',i%3?'#6f3b22':'#f6ce8b',.8,.6))+
   path('M-32 0 Q-2 -27 22 -16','none','#edba77',2)
}
function apricot(){
 return oval(0,3,102,98,'#ce692e',shade)+oval(0,0,99,96,'#ee9b39','#ecb86e')+
  loop(32,i=>path(`M${47*Math.cos(i*.196)} ${43*Math.sin(i*.196)}L${88*Math.cos(i*.196)} ${86*Math.sin(i*.196)}`,'none','#bc5521',1,.36))+
  oval(2,2,54,52,'#dfa34a','#c15f24')+
  path('M-32 42Q-65 -37 1 -52Q53 -29 33 27Q22 52 -32 42Z','#b6773d',shade)+
  loop(21,i=>path(`M0 -50 Q${-80+7.1*i} -6 ${-29+i*2.8} 36`,'none',i%2?'#f2c379':'#683e21',1.1,.65))
}
function sprayer(){
 return path('M-62 0 C-45 -8 -50 -53 -25 -55 L24 -55 Q40 -50 62 0Z','url(#aluminium)')+
 path('M-65 0 H66 V302 Q64 329 0 327 Q-62 328 -65 304Z','url(#aluminium)')+
 oval(0,0,66,11,'#bcc4aa',stroke)+oval(0,-4,64,10,'#d5d8cd',stroke)+
 path('M-29 -50L-28 -73H31V-49 Q20 -41 -29 -50Z','url(#aluminium)')+
 path('M-20 -73 V-112L31 -121L32 -74Q22 -67 -20 -73Z','#29483a')+
 oval(30,-102,7,11,'#c6d5be',stroke)+oval(33,-102,3.5,5.5,stroke)+
 path('M-63 63Q-5 80 65 63V217Q-1 237 -63 218Z','#b49954')+
 path('M-2 99Q-14 125 -29 149 A33 33 0 1 0 24 145Q6 119 -2 99Z','#f1e3bc','#faf3dc',3)+
 path('M-23 157Q-28 170 -11 180','none','#ae813b',3)+
 path('M-65 303Q-1 324 66 303M-65 311Q-1 332 66 311','none',stroke,2)+
 path('M-42 32V287','none','#fff',8,.28)
}
function mist(count){
 return loop(count,()=>{
  const u=rand(),v=rand()-.5
  const size=.8+rand()*(2.8+u)
  return oval(257+u*367,119+u*232+v*u*192,size*1.45,size,rand()<.47?'#a37a2b':oil,'none',.32+rand()*.62)
 })
}
function pan(){
 return path('M563 422 Q655 358 685 342 Q723 331 726 357 Q728 370 713 380 L585 471Z','#535e4e')+
 oval(700,360,13,8,'#f2eedc',stroke)+
 path('M239 452Q252 565 439 563 Q628 561 642 456Z','#2f4237')+
 oval(440,452,202,79,'#6f7867',stroke)+oval(441,452,194,73,'#253b32','#e9e7ce')+
 oval(440,464,168,57,'#3e5142','#263c31')+
 loop(123,()=>{const r=Math.sqrt(rand()),a=rand()*6.28;return oval(440+157*r*Math.cos(a),466+49*r*Math.sin(a),2+rand()*4,1+rand()*1.9,'#cbb477','none',.7)})
}
function glycerol(ends,y){
 const head=ends===3?'TAG':'DAG'
 return `<g transform="translate(207 ${y})"><text x="-148" y="10" font-family="Georgia,serif" font-size="29" fill="#344635">${head}</text>`+
   path('M0 -76V76','none',stroke,4)+
   loop(3,i=>{
     const acid=ends===3||i!==1
     let d=path('M0 0H28','none',stroke,4)+
       `<text x="35" y="10" font-family="Arial,sans-serif" font-size="32" fill="#ac472e">${acid?'O':'OH'}</text>`
     if(acid){
       d+=path('M67 0H101 M99 -6V-34 M105 -6V-34','none',stroke,3.4)+
       `<text x="90" y="-43" font-family="Arial,sans-serif" font-size="30" fill="#ac472e">O</text>`+
       path('M101 0'+loop(15,j=>`l23 ${j%2?12:-12}`),'none',shade,3.4)
     }
     return move(0,(i-1)*76,1,0,d)
   })+'</g>'
}
for(const [id,count,seed,side] of [
 ['voatlip',53,oat,move(196,163,1.8,-16,oat())+move(166,213,1.9,11,oat())],
 ['vtomlip',104,tomatoSeed,move(186,216,1.2,-13,tomato())],
 ['vaprlip',20,kernel,move(174,205,1.3,-15,apricot())]
]){
 const body=oval(217,492,186,40,stroke,'none',.08)+side+beaker()+
  loop(count,()=>{
   const radius=Math.sqrt(rand()),a=rand()*6.283
   return move(210+128*radius*Math.cos(a),456+58*radius*Math.sin(a),.73+rand()*.56,Math.round(rand()*360),seed())
  })
 await output(id,body)
}
await output('vspray',move(189,203,1,20,sprayer())+mist(512)+pan())
await output('vdaglip',glycerol(2,187)+path('M58 307H701','none',stroke,1,.5)+glycerol(3,471))
