// Drawn from organ outlines and surface features. No measurements are implied.
// A study's short code picks the outline, external colour and cut-face colour.
export const colours={
 白:'#f5ebce',乳:'#eadbb4',麦:'#d5b472',金:'#d49b28',黄:'#e3bb37',橙:'#d87418',姜:'#e7981a',
 赭:'#b0682f',土:'#b28c5b',棕:'#78502c',褐:'#633c21',栗:'#883d26',茶:'#915c39',炭:'#34312a',黑:'#27252c',
 灰:'#807964',灰白:'#cbc7af',银:'#bab99f',蜜:'#d59947',青:'#627c43',绿:'#486d39',碧:'#357549',
 森:'#264c30',翠:'#65963d',嫩:'#aabd5a',橄:'#7a793f',苔:'#777242',淡:'#c8c587',芥:'#b49a42',
 红:'#be3625',朱:'#d63e15',莓:'#a72f3a',枣:'#7a2920',紫:'#69364b',粉:'#d98b86',藕:'#bf7371',
 花:'#80538b',墨:'#352835',蓝:'#485571',黛:'#333b42',舌:'#edce86',水:'#bec7b7'
}
const ink='#423924',paper='#f5f1df',white='#fff8e0'
const PI=Math.PI, sin=Math.sin, cos=Math.cos
const f=n=>String(Math.round(n*10)/10)
const group=(x,y,a,w,h,body)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${w} ${h})">${body}</g>`
const path=(d,fill='none',stroke=ink,width=1,opacity=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
const mark=(d,c=ink,w=1,o=1)=>path(d,'none',c,w,o)
const oval=(x,y,rx,ry,c,b=ink,w=1,op=1)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" stroke="${b}" stroke-width="${w}" opacity="${op}"/>`
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const ring=(x,y,w,h,n,noise=()=>0)=>loop(n,i=>{
  const a=i*2*PI/n,d=1+noise(i,a)
  return (i?'L':'M')+f(x+w*d*cos(a))+' '+f(y+h*d*sin(a))
})+'Z'

function mix(a,b,d) {
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-d)+parseInt(b.slice(i,i+2),16)*d).toString(16).padStart(2,'0')).join('')
}
function pigment(c,id){
  return `<radialGradient id="${id}" cx="32%" cy="26%" r="77%">
  <stop stop-color="${mix(c,white,.41)}"/><stop offset=".39" stop-color="${mix(c,white,.09)}"/>
  <stop offset=".78" stop-color="${mix(c,'#281b10',.13)}"/><stop offset="1" stop-color="${mix(c,'#261809',.42)}"/>
  </radialGradient>`
}

export function specimenDrawing(item,prefix,thumbnail=false){
  const {shape,skin,inside}=item
  const raw=colours[skin],inner=colours[inside||'乳']
  if(!raw||!inner)throw Error('未定义的图版色 '+skin+inside)
  let seed=233
  for(const c of item.caption)seed=Math.imul(31,seed)+c.charCodeAt(0)|0
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const jig=(scale=1)=>(rand()-.5)*2*scale
  const shade=mix(raw,'#271908',.58),light=mix(raw,white,.55)
  let defs=pigment(raw,prefix+'a')+pigment(inner,prefix+'b')
  const colour='url(#'+prefix+'a)',pith='url(#'+prefix+'b)'
  let count=0
  const clip=(d,content)=>{
    const id=prefix+'c'+count++
    defs+=`<clipPath id="${id}"><path d="${d}"/></clipPath>`
    return `<g clip-path="url(#${id})">${content}</g>`
  }
  function stipple(x,y,w,h,n,max=1.1,c=shade){
    if(thumbnail)return ''
    let points=''
    for(let i=0;i<n;i++){
      const a=2*PI*rand(),d=Math.sqrt(rand()),len=rand()*max+.32
      points+='M'+f(x+w*d*cos(a))+' '+f(y+h*d*sin(a))+'l'+f(len)+' '+f(len*.51)
    }
    return mark(points,c,max,.56)
  }
  function emboss(d,x,y,w,h,fill=colour){
    const cuts=loop(thumbnail?0:56,i=>`M${f(x-w*1.1)} ${f(y-h*1.6+i*h/17)}q${f(w*1.04)} ${f(h*.88+jig(4))} ${f(w*2.44)} ${f(h*.50)}`)
    return path(d,fill,shade,1.35)+clip(d,mark(cuts,ink,.65,.16)+stipple(x,y,w*1.13,h*1.17,146,1,shade)+stipple(x-w*.35,y-h*.35,w*.68,h*.68,75,.85,white))
  }
  function shadow(x,y,w,h){
    return oval(x,y,w,h,shade,'none',0,.068)+oval(x-1,y-1,w*.74,h*.6,shade,'none',0,.13)
  }
  // Ovoid, reniform, cordate, angular, flattened or winged disseminules.
  function grain(type,accent=false){
    let d={
     卵:'M-9-83C21-83 52-36 58 1S52 85 4 85C-44 87-64 54-60 11S-39-83-9-83Z',
     咖:'M-9-79C37-91 72-40 68 15Q58 93 3 84C-42 85-73 30-63-16Q-52-71-9-79Z',
     网:'M-17-88Q19-91 37-49C74 25 52 88-6 92C-55 91-70 10-46-49Q-34-84-17-88Z',
     翅:'M0 -86Q68 -79 61 15Q59 85 0 89Q-66 77 -60 -14Q-51-84 0-86Z',
     沟:'M-10-61C25-86 63-50 65 3Q63 74 7 77C-50 79-80 21-50-36Q-39-61-10-61Z',
     滴:'M-7-95C2-101 12-84 28-54C63 12 78 68 16 85C-58 101-84 38-43-31Q-14-82-7-95Z',
     扁:'M-4-82C23-84 61-40 62 8C65 57 44 83 3 83C-34 85-61 66-61 9S-28-83-4-82Z',
     豆:'M-35-74C-12-97 39-81 54-51C72-14 67 53 32 76C-6 102-59 83-60 49C-62 27-35 12-39-5S-61-49-35-74Z',
     豌:'M0-71C97-68 99 63 8 71C-66 81-92 5-52-49Q-33-72 0-71Z',
     菱:'M-7-83C14-88 43-71 56-43L68 3Q67 45 26 79Q0 96-36 67L-62 34Q-75-12-55-44Z',
     角:'M-8-84L62-37Q69-18 49 49Q16 86-2 79L-57 57L-67-11L-43-61Z',
     三:'M-7-95Q2-104 14-85C37-52 71 43 66 58Q50 79-10 80Q-65 79-65 49C-62 11-26-73-7-95Z',
     仁:'M-5-94Q12-95 37-53C57-25 77 39 43 73C24 95-23 94-48 67C-77 31-52-35-5-94Z',
     线:'M-3-103C28-102 43-32 37 31Q34 82 4 98Q-31 79-36 26C-43-41-27-96-3-103Z',
     粒:'M-11-86Q17-94 35-57Q56-16 44 30Q40 77 4 91Q-36 89-44 42C-55-21-44-81-11-86Z',
     节:'M-32-74L35-78Q50-67 45-34L40 57Q38 82 7 84L-40 79Q-56 73-51 46L-45-58Z',
     镰:'M-29-95C23-82 65-7 42 44Q17 99-35 87C15 45 19-27-29-95Z',
     棱:'M-8-97C28-102 50-52 48 0S27 87-3 94Q-48 88-54 9C-58-55-38-89-8-97Z',
     盘:'M5-64C89-53 104 51 19 64C-10 69-42 39-45 23Q-70-11-45-41Q-19-70 5-64Z',
     芒:'M-6-73L17-51Q36 26 0 88Q-32 59-27-4Q-27-45-6-73Z',
    }[type]||ring(0,0,70,69,47,()=>jig(.024))
    let out=''
    if(type==='翼')out+=path(ring(0,0,92,103,65,(i,b)=>.035*sin(b*3)+jig(.035)),inner,shade,1.15,.73)+
      loop(42,i=>group(0,0,360*i/42,1,1,mark('M0 4Q-9 69 0 '+f(88+jig(9)),shade,.65,.68)))
    if(type==='翅')out=path(ring(0,0,93,111,76,(i,b)=>.02*cos(b*3)+jig(.011)),inner,shade,1.22)+
      loop(48,i=>group(0,0,360*i/48,1,1,mark('M0 4Q-9 70 0 '+f(92+jig(6)),shade,.78,.61)))
    if(type==='芒')out+=loop(24,i=>mark('M-4-68Q'+f(-6+jig(8))+' -120 '+f(-7+(i-12)*4)+' '+f(-134+jig(6)),i%2?shade:light,.84))
    const body=emboss(d,0,0,74,97,accent?pith:colour)
    let lines=''
    if('棱粒线镰'.includes(type)){
      for(let j=-2;j<=2;j++){
        const x=j*(type==='镰'?5:13)
        const r=type==='镰'?`M-28 -97Q${f(88+x)} 4 -30 89`:`M${x*.25}-99Q${x*2.12} -2 ${x*.28} 100`
        lines+=mark(r,shade,4,.82)+mark(r,light,1.85,.98)
      }
    }
    if(type==='粒')lines+=mark('M0-95C-24-54 22 64 3 90',shade,5,.8)
    if(type==='扁'||type==='三')lines+=`<g transform="scale(.87 .91)">${mark(d,shade,1.3,.65)}</g>`
    if(type==='三'||type==='菱')lines+=mark('M-7-98Q-8-5 0 79',shade,4,.62)+mark('M-5-98Q-4-5 6 77',light,2.7,.56)
    if(type==='菱'||type==='角'||type==='仁'||type==='节')
      lines+=loop(10,i=>mark(`M${(i-5)*5} -91q${jig(20)} 36 ${(i-5)*8} 80t${-jig(22)} 97`,shade,1.1,.46))
    if(type==='糙'||type==='角'||type==='皱')lines+=loop(13,i=>mark('M-79 '+(i*12-70)+loop(14,()=>`l12 ${f(jig(12))}`),shade,1.35,.82))
    if(type==='皱')lines+=loop(11,i=>mark('M'+(i*13-68)+' -80'+loop(10,()=>`l${f(jig(7))} 16`),shade,1.05,.75))
    if(type==='咖')lines+=mark('M-11-79C30-25-33 44 7 84',shade,12,.92)+mark('M-5-78C37-21-27 45 14 83',inner,3.34,.81)
    if(type==='沟')lines+=mark('M3 -62Q12-29-2 61',shade,9,.66)+mark('M13 -65Q17-36 4 64',light,5,.89)
    if(type==='网')lines+=loop(18,j=>loop(9,i=>{
      const x=i*16-68+(j%2?8:0),y=j*13-104
      return path(ring(x,y,8.3,9.4,6,()=>jig(.12)),'none',light,1.5,.71)
    }))
    if(type==='豆')lines+=oval(-31,-2,6,26,inner,shade,1.3)+mark('M-32-23Q-34 3-32 18',shade,1.3)
    if(type==='豌')lines+=oval(-40,8,11,28,inner,shade,1.2)+oval(-39,11,5,20,shade)
    if('球圆卵扁仁滴盘'.includes(type))lines+=mark('M-26-45Q-38-31-40-17',white,4,.43)
    if(type==='球'||type==='圆')lines+=oval(13,51,12,4,inner,shade,1,.6)
    const seedBody=body+clip(d,lines)
    return out+(type==='翼'?group(0,1,0,.34,.4,seedBody):type==='翅'?group(0,1,0,.65,.87,seedBody):seedBody)
  }
  function grains(){
    const stem='芒翼翅'.includes(shape)
    const size=stem?.86:1.06
    const side='扁仁盘翼三网滴'.includes(shape)
    return shadow(124,239,84,9)+shadow(292,225,65,7)+
      group(121,149,-16,size,size,grain(shape))+
      group(287,147,side?44:28,side?.44:.91,.94,grain(shape))
  }

  function leaf(size=1,serrate=false,wide=1) {
    const round=shape==='圆'
    const tip=round?'M0 -91':'M0 -100'
    let d=tip
    for(const direction of [1,-1]){
      for(let i=1;i<=32;i++){
        const t=(direction===1?i:32-i)/32
        const w=round?Math.pow(sin(t*PI),.57)*(1.57-t)*62:Math.pow(sin(t*PI),.87)*(t+.51)*53
        d+='L'+f(w*direction*(serrate&&i%2?.87:1)+jig(.88))+' '+f(t*176-100)
      }
    }
    d+='Z'
    const veins=loop(13,i=>loop(2,j=>{
      const k=j===1?1:-1,y=65-i*11
      const w=sin((y+115)*PI/200)*k
      return mark(`M0 ${y}Q${f(w*22)} ${y-12} ${f(w*73)} ${y-51}`,light,1.1,.78)
    }))
    return group(0,0,0,size*wide,size,
      emboss(d,0,0,64,97)+clip(d,veins)+mark('M-2 102Q2 55 0-96',shade,3)+mark('M-2 101Q2 54 0-95',light,1.6))
  }
  function leaves(){
    const round=shape==='圆'?.89:1
    return group(185,128,-21,1.06,round,leaf(1.17,shape==='齿',shape==='柳'?.43:1))+
      group(253,162,35,.82,.82,leaf(.98,shape==='齿',shape==='柳'?.43:1))+
      group(111,169,-49,.75,.68,leaf(.77,shape==='齿',shape==='柳'?.43:1))
  }
  function disc(x,y,s,angle,radial=true) {
    const d=ring(0,0,65,68,58,(i,a)=>.044*sin(a*7)+jig(.019))
    const bark=path(d,shade,shade,1.2)
    const face=path(d,pith,shade,1.5)
    const band=path(ring(0,0,58,61,58,(i,a)=>.038*sin(a*7)+jig(.035)),mix(inner,raw,.07),raw,2,.97)
    const rays=radial?loop(30,i=>{
      const p=i*12+jig(4)
      return group(0,0,p,1,1,mark(`M0 ${f(8+rand()*20)} L1 ${f(52+jig(4))}`,shade,.71,.53))
    }):''
    const heart=radial?oval(0,0,12,13,mix(inner,raw,.33),raw,.88):''
    return group(x,y,angle,s,s*.76,group(-3,9,0,1,1,bark)+face+band+rays+heart+
      stipple(0,0,55,58,119,.84,shade)+stipple(0,0,55,58,90,1,white))
  }
  function slices(){
    const radial=shape==='根'
    return shadow(190,235,155,12)+disc(114,125,1.06,18,radial)+disc(258,112,1.15,-24,radial)+disc(177,153,1.04,36,radial)+disc(102,194,.81,-29,radial)+disc(275,186,1.02,8,radial)
  }
  function root(){
    const tuber=shape==='薯'
    const fork=shape==='歧'
    const d=tuber?'M-84-45Q-31-53 22-46T106-42Q145-28 125 2Q124 20 98 23Q55 34 23 29L-49 37Q-112 52-133 22Q-151-11-126-37Z'
      :fork?'M-114-25Q-101-57-60-48Q-23-48 13-24Q68-37 132-22L43-14Q12-9 39 11Q83 26 119 74Q77 39 26 33C-2 35-14 21-12 36Q-4 54 23 85Q-37 53-53 29L-102 19Q-131 0-114-25Z'
      :'M-124-13Q-115-42-66-38Q-18-43 19-19C62-8 112 5 149 4Q99 26 30 18L-64 37Q-135 47-124-13Z'
    const hairs=loop(tuber?20:32,i=>{
      const x=-90+rand()*179,y=(i%2?-1:1)*(rand()*19+3)
      return mark(`M${f(x)} ${f(y)}q${f(jig(22))} ${f(y*2)} ${f(33+jig(21))} ${f(y*2.9)}`,shade,.65,.79)
    })
    const lines=loop(30,i=>mark(`M${i*9-142}-55q${f(jig(36))} 37 ${f(jig(23))} 106`,shade,.75,.51))
    return group(193,133,21,1,1,hairs+emboss(d,-6,0,144,62)+clip(d,lines))+
      disc(104,220,.6,23,!tuber)+disc(162,225,.54,-28,!tuber)
  }
  function ginger(){
    function arm(x,y,r,w,h){
      const d='M-36-57Q-38-82 0-90Q42-84 36-36Q30-3 40 18Q42 48 2 61Q-42 56-36 22Q-24-34-36-57Z'
      return group(x,y,r,w,h,emboss(d,0,-8,44,77)+clip(d,
        loop(9,i=>mark(`M-48 ${i*18-86}q45 25 96 -1`,shade,i%2?1.9:1,.6))))
    }
    return shadow(202,229,137,13)+arm(125,159,-71,.9,.95)+arm(159,132,-16,1,.9)+arm(241,109,51,.88,.94)+arm(241,173,68,1,1.03)+arm(174,191,32,.76,.83)+disc(287,210,.53,-5,false)
  }
  function stem(){
    const knots=shape==='节'
    const branch=(x,y,a,l)=>{
      let h=knots?14:9
      const d=`M-107 -${h}Q-27 ${f(-h-16)} 66 ${-h}L115 ${1-h}L115 ${h+2}Q13 ${h-3} -107 ${h}Z`
      const seam=loop(4,i=>{
        const u=i*58-94
        return mark(`M${u}-20q-5 22-1 36`,shade,knots?5.3:1.5,.88)+mark(`M${u+3}-21q-5 22-1 40`,light,knots?2.7:.9)
      })
      return group(x,y,a,l,l,emboss(d,0,-5,124,24)+clip(d,seam)+oval(115,1,5,h-1,pith,shade,1.22))
    }
    return branch(176,112,-29,1.13)+branch(212,144,-18,1.21)+branch(182,174,-27,1.13)+branch(227,208,11,1.14)
  }
  function bark(){
    function scroll(x,y,r,s){
      const d='M-126-14Q-114-41-97-40L106-33Q127-20 121 17L-104 40Q-134 21-126-14Z'
      const lines=loop(18,i=>mark(`M-155 ${i*5-42}Q-32 ${f(i*5-47+jig(13))} 131 ${f(i*4-37+jig(7))}`,i%2?light:shade,1.2,.68))
      const spiral=loop(135,i=>{const a=i*.105;return (i?'L':'M')+f(105+.121*i*cos(a))+' '+f(-5+i*.192*sin(a))})
      return group(x,y,r,s,s,emboss(d,-3,0,124,48)+clip(d,lines)+oval(106,-4,17,29,shade,shade,2)+mark(spiral,light,2.7))
    }
    return shadow(188,223,147,11)+scroll(189,119,23,.97)+scroll(210,157,-28,1.19)+scroll(166,196,11,.88)
  }
  function chips(){
    const loose=shape==='碎'
    return shadow(195,228,135,13)+loop(loose?41:11,i=>{
      const d=ring(0,0,loose?42:64,loose?20:26,20,()=>jig(loose?.29:.17))
      const x=208+jig(94),y=98+i/(loose?40:10)*101+jig(20)
      const tilt=jig(54)
      return group(x,y,tilt,.98,.94,emboss(d,0,0,65,26)+clip(d,
        loop(4,j=>mark(`M-71 ${j*11-17}q63 ${f(jig(17))} 140 ${f(jig(11))}`,j%2===0?shade:light,.9,.79))))
    })
  }


  // Ripe fruit beside a longitudinal section, or the chambered cross section
  // of a pome / citrus fruit. The seed view is kept separate from the pericarp.
  function fruit(){
    const prune=item.role==='干'
    const ratio={长:.65,核:.9,椭:.83,柑:1,梨:.88,桃:1.05,红:.61,萼:1.04,扁:1.15,荚:.48}[shape]||1
    const d=shape==='梨'?'M0-89Q19-97 31-56C48 3 106 10 76 62Q49 102-29 90C-99 84-97 15-53-13Q-25-48-29-64Q-20-92 0-89Z':
      shape==='桃'?'M-1-72C52-103 105-24 79 32Q49 88 4 91Q-42 83-76 44C-109-23-52-103-1-72Z':
      ring(0,0,80,80,70,(i,a)=>.019*sin(a*6)+jig(prune?.056:.009))
    const stalk=mark('M-1 -65Q-1 -88 14 -104','#5a491c',7)+mark('M-2 -68Q-1 -88 11 -103','#a89158',2)
    const base=emboss(d,0,0,87,92)
    const grooves=prune?loop(17,i=>mark('M'+(i*9-75)+' -89'+loop(11,()=>`l${f(jig(11))} 18`),shade,.75+rand()*1.62,.74)):
      shape==='桃'?mark('M-1 -73Q26 24 2 92',shade,1.6,.64):mark('M-55-26Q-47-46-33-51',white,6,.46)
    let section=''
    if('柑萼'.includes(shape)){
      let n=shape==='柑'?9:5
      section=oval(0,0,72,72,shape==='柑'?white:pith,shade,1)
      section+=loop(n,i=>group(0,0,i*360/n,1,1,
        shape==='柑'?path('M0 -7L-21-58Q-3-68 21-58Z',pith,light,.83)+loop(7,j=>mark(`M0-7L${j*6-18}-58`,white,.79,.7)):
          path('M0-8Q-24-34 0-48Q25-32 0-8Z',mix(inner,raw,.15),shade,1.2)+oval(1,-30,5,12,shade)))
    }else{
      const stone='桃梨核红长'.includes(shape)
      section=group(0,0,0,.91,.91,path(d,pith,shade,1))
      if(stone){
        const seedD='M0-47C40-16 35 31-1 45Q-46 4 0-47Z'
        section+=path(seedD,mix(inner,shade,.57),shade,1.3)+clip(seedD,
          loop(13,i=>mark(`M${i*5-31} -50`+loop(9,()=>`l${f(jig(7))} 11`),shade,1,.83)))
      }else{
        section+=loop(5,i=>group(0,0,72*i,1,1,mark('M0 0Q-7-24 0-68',light,2,.78)+oval(14,-27,6,11,inner,shade,.91,.72)))
      }
    }
    return shadow(204,234,161,13)+group(123,143,-18,ratio,1,base+clip(d,grooves)+stalk)+
      group(276,162,23,ratio*.91,.93,path(d,raw,shade,1.8)+section+stipple(0,0,72,71,194))
  }
  function berries(){
    const dried=item.role==='干'
    const row=shape==='穗'
    const size=row?18:28
    const count=row?11:6
    let out=shadow(201,237,135,10)
    if(row)out+=mark('M68 82 Q184 51 236 221',shade,4.6)
    for(let i=0;i<count;i++){
      const x=row?85+14*i+(i%2?16:-5):[181,275,112,253,187,291][i]
      const y=row?80+i*13-(i%2)*14:[78,93,121,153,175,214][i]
      const r=shape==='椭'?.72:1
      const d=ring(0,0,size,size*1.01,40,(j,a)=>(shape==='瓣'?.075*sin(a*7):0)+jig(dried?.067:.02))
      const folds=dried?loop(7,j=>mark(`M${f((j-3)*size*.34)} ${-size}`+loop(8,()=>`l${f(jig(6))} ${size*.26}`),shade,1.22,.79)):
        mark(`M${-size*.63} -4q1 -7 8 -10`,white,2.7,.53)
      const core=emboss(d,0,0,size,size)+clip(d,folds)+oval(3,-size*.78,3,1.45,shade)
      out+=group(x,y,jig(58),row?1:r*1.39,row?1:1.42,core)
    }
    return out
  }
  function clove(){
    const nail=(x,y,a,s)=>{
      const d='M-12 73Q-10 94 9 73L21 -39 L-21-39Z'
      const cup='M-22 -26L-35-64L-7-48L2-67L12-49L33-62L21-31Q0-10-22-26Z'
      return group(x,y,a,s,s,emboss(d,0,16,22,60)+mark('M-7-28L-3 72',light,1.5)+
        oval(0,-52,26,26,pith,shade,1.7)+mark('M-21-65Q-3-47 18-69',shade,1,.67)+emboss(cup,0,-45,41,20))
    }
    return shadow(192,239,129,7)+nail(111,139,-24,1.11)+nail(232,137,36,1.19)+nail(242,197,74,1)
  }
  function star(){
    const ray=(closed=false)=>{
      const d='M-4 2Q-62-58-1-117Q53-54 6 2Z'
      return emboss(d,0,-56,32,67)+mark('M-2-110Q-23-61 -1-5',light,2.2)+
        (closed?mark('M-2-109L5-6',shade,2.2):path('M0-99Q-32-50-2-16Q23-57 0-99Z',shade,light,1.5)+
        oval(-2,-53,14,23,pith,shade,1.7)+mark('M-8-65l-2 7',white,2.3))
    }
    return shadow(208,240,120,11)+group(191,146,-14,1.09,.97,
      mark('M0 0 Q22 68 101 123',shade,6.4)+loop(8,i=>group(0,0,45*i+jig(2),1,1,ray(item.role==='鲜')))+
      oval(0,0,15,14,colour,shade,2.2))
  }
  function pods(){
    const narrow=shape==='条'
    function pod(x,y,a,s,open){
      const d='M-153 -17Q-125-41-83-33Q-7-35 10-30Q69-30 148-16Q128 21 75 24T-97 22Q-136 17-153-17Z'
      const lines=mark('M-150 -16 Q26 41 148-16',light,2.1,.75)
      const seeds=loop(6,i=>group(-111+44*i,-7+(1-Math.abs(i-2.5)/3)*4,13,.267,.21,grain('豆',true)))
      return group(x,y,a,s,s*(narrow?.58:1),emboss(d,0,0,149,31)+clip(d,open?seeds:lines)+mark('M-152 -17q-6 -8-15 -8',shade,3))
    }
    return pod(183,117,-22,.92,false)+pod(209,171,16,1.03,true)
  }
  function boatFruit(){
    // One seed at the recurved base of a thin, boat-shaped wing.
    const wing='M60 200C65 147 99 94 175 77Q254 54 309 49L361 55Q350 68 310 78Q258 100 203 144Q126 203 60 200Z'
    const rim='M60 200Q175 173 285 90L361 55Q318 97 250 144C188 190 115 224 60 200Z'
    const veins=loop(thumbnail?4:8,i=>`M64 195Q${89+i*9} ${98+i*12} ${217+i*8} ${64+i*6}T363 54`)
    const webs=loop(thumbnail?0:42,i=>`M${61+i*7} 56q${jig(12)} 67 -48 157`)
    const base='M55 193Q63 183 83 194Q104 209 93 229C85 245 58 231 54 218Q49 204 55 193Z'
    return group(190,143,8,1,1,group(-190,-143,0,1,1,
      path(wing,colour,shade,1.6)+clip(wing,mark(veins,shade,1.15,.69)+mark(webs,shade,.6,.31)+stipple(181,127,158,86,115))+
      path(rim,mix(raw,shade,.15),shade,1.2)+mark('M66 201Q166 213 352 62',light,1.5,.73)+
      mark('M61 198Q38 196 31 174',shade,4)+mark('M61 198Q39 193 31 173',light,1.2)+
      path(base,pith,ink,1.7)+clip(base,stipple(73,210,26,29,95,1.35,ink))+
      mark('M59 199C59 211 66 222 79 228',white,2,.5)+mark('M69 195Q70 203 79 212T91 232',ink,.96,.62)+
      mark('M54 193Q63 189 71 195',shade,5)))
  }
  function capsule(){
    const long=shape==='荚'
    const pod=(x,y,r,k,open)=>{
      const d=long?'M0-98Q-42-82-39 12Q-37 75 2 95Q39 62 43-1Q38-89 0-98Z':
        ring(0,0,74,77,44,(i,a)=>.049*sin(3*a)+jig(.023))
      const spikes=shape==='刺'?loop(23,i=>group(0,0,360*i/23,.72,.93,path('M-6-79L0-93L7-78Z',raw,shade,1.2)))+loop(7,j=>loop(6,i=>{
        const x=i*19-51+jig(4),y=j*14-41
        return group(x,y,15,.54,.81,path('M-5 4L1-8L4 2',light,shade,1.11))
      })):''
      const lines=loop(13,i=>mark(`M0 -95Q${f((i-6)*(long?13:26))} -8 0 98`,i%2?shade:light,1.7,.79))
      const tegmen=path('M0-74Q-61-2 0 75Q53-14 0-74Z',shade,light,2.9)
      return group(x,y,r,k,k,emboss(d,0,0,85,100)+clip(d,lines)+spikes+(open?tegmen+
        loop(10,i=>group((i%2?1:-1)*(i<2||i>7?6:11),i*11-47,jig(24),.18,.149,grain('角',true))):''))
    }
    return shadow(202,232,125,12)+pod(126,136,31,1,false)+pod(263,156,-34,1.02,true)
  }


  function blossom(){
    const n=({菊:24,桂:4,梅:5,莲:12,蕾:7,钟:5,玫:6,百:6})[shape]||5
    const full='菊莲玫'.includes(shape)
    const petal='菊莲'.includes(shape)?'M0 7Q-34-44 0-105Q29-48 0 7Z':
      'M0 8Q-69-59-24-95Q-10-101 0-90Q31-109 43-80Q55-53 0 8Z'
    const outer=loop(n,i=>group(0,0,i*(360/n)+jig(3),shape==='菊'?.69:1,1,
      emboss(petal,0,-53,42,51)+mark('M0 -8Q-5-28-1-81',shade,1.06,.57)))
    const middle=full?group(0,0,17,.76,.76,outer)+group(0,0,9,.55,.55,outer):''
    const anthers=loop(n*4,i=>{
      const angle=i*2*PI/(n*4),r=rand()*20
      return oval(r*cos(angle),r*sin(angle),1.5,1.8,inner,shade,.57,.93)
    })
    return group(199,147,17,1.23,1.13,outer+middle+oval(0,0,20,20,pith,shade,1)+anthers)
  }
  function buds(){
    const d=shape==='管'?'M2 101C-55 9 7-7-32-63Q-37-79-21-88Q12-101 15-72C41-11-21-13 2 101Z':
      'M-1-85C60-47 68 46 5 63C-58 48-54-10-1-85Z'
    const spray=(x,y,a,s)=>group(x,y,a,s,s,
      emboss(d,0,0,58,98)+clip(d,loop(8,i=>mark(`M0-85Q${(i-4)*25}-4 0 76`,light,1,.79)))+
      (shape==='管'?mark('M1 100l6 22',shade,2):path('M-41 23L-10 44L2 19L12 44L44 22Q20 57 2 65Q-32 52-41 23Z',pith,shade,1)+mark('M2 64L0 84',shade,5)))
    return spray(119,168,-46,.91)+spray(240,141,46,1.22)+spray(168,130,-26,1.11)+spray(263,196,76,.81)
  }
  function strand(){
    const ribbon=shape==='丝'
    return shadow(195,225,155,12)+loop(ribbon?63:12,i=>{
      const x=194+jig(56),y=145+jig(52),r=jig(39)
      const d=`M-103 0Q-48 ${f(jig(66))} 2 3 T${f(93+jig(20))} ${f(jig(25))}`
      return group(x,y,r,1,1,mark(d,shade,ribbon?3.3:16)+mark(d,i%2?colour:raw,ribbon?2.18:14)+mark(d,light,ribbon?.58:2.43,.79))
    })
  }
  function peel(){
    function spiral(x,y,r,s) {
      const d='M-91 24C-109-46-38-96 59-60C90-43 82 13 38 25Q8 31-4-9Q31 13 52-16Q-21-61-71 59Q-77 92-86 99Z'
      const p='M-87 98L-83 27Q-10-77 53-27Q43-13 32-9Q-58-18-87 98Z'
      return group(x,y,r,s,s,emboss(d,0,0,108,99)+path(p,inner,shade,.98)+clip(p,stipple(0,0,105,99,260,1.33)))
    }
    return shadow(192,230,130,12)+spiral(146,126,-33,.98)+spiral(244,161,58,1.13)
  }
  function powder(){
    // The slope, grain and highlights describe a grind, not a microscopy image.
    const coarse=shape==='粗'
    const d='M24 201Q41 188 64 178L104 143Q136 128 154 107Q176 80 201 83Q224 78 242 101L272 123Q322 174 376 204C352 219 341 222 301 230Q223 248 139 236Q64 230 24 201Z'
    const face=path(d,colour,shade,1)
    const flank=path('M204 75Q226 110 244 129Q254 152 233 180Q268 158 293 206Q279 177 369 225L389 148L318 92Z',shade,'none',0,.36)
    const ridge=path('M46 190Q74 181 114 139L181 77L197 81Q180 100 174 129Q158 114 119 161Q84 174 78 180Z',light,'none',0,.53)
    let dots='',outside=''
    for(const c of [shade,light,white]){
      const n=thumbnail?48:coarse?512:1260
      let grains=''
      for(let i=0;i<n;i++){
        const x=f(200+jig(172)),y=f(162+jig(84))
        grains+=`M${x} ${y}l${f(rand()*(coarse?4:1.7)+.45)} ${f(jig(coarse?3:1.66))}`
      }
      dots+=mark(grains,c,coarse?2.71:1.25,c===white?.28:.57)
      outside+=loop(thumbnail?15:70,i=>{
        const phi=rand()*PI*2,h=1+rand()*.3
        const g=.35+rand()*(coarse?2.76:1.41)
        return oval(200+cos(phi)*145*h,202+sin(phi)*45*h,g,g*.74,c===white?light:raw,shade,.43,.86)
      })
    }
    return shadow(198,214,171,33)+outside+face+clip(d,flank+ridge+dots)
  }
  function block(){
    const cube=(x,y,r,s)=>{
      const a='M-65-32L-4-57L63-27L-2 0Z'
      const b='M-65-32L-2 0L-2 62L-62 27Z'
      const c='M-2 0L63-27L59 31L-2 62Z'
      const face=emboss(a,0,-30,64,32,pith)
      return group(x,y,r,s,s,face+emboss(b,-31,10,35,48)+emboss(c,31,10,35,48)+path(c,shade,shade,1,.37))
    }
    return shadow(199,244,133,15)+cube(200,103,8,1.11)+cube(276,154,14,.94)+cube(116,151,-14,1)+cube(200,193,-9,.92)
  }
  function liquid(){
    const d='M-105-20Q-97 102 0 105Q99 103 105-20Z'
    return shadow(198,239,115,14)+group(199,132,0,1.24,.93,
      path(d,mix(raw,white,.76),shade,1.5)+oval(0,-20,105,60,white,shade,1.6)+
      oval(0,-14,96,51,colour,shade,1.4)+mark('M-76-31Q-39-65 11-56',white,5.1,.66)+
      mark('M-85-3Q-81 11-44 21',light,2,.97)+
      loop(7,i=>mark(`M-96 ${i*5-6}Q-98 ${74+i*6} 0 ${56+i*7}Q87 ${62+i*7} 94 ${i*5+1}`,shade,1,.43)))
  }

  function malt(){
    const grainling=(x,y,angle,s)=>{
      const fibrils=loop(6,i=>mark(`M0 74Q${f((i-3)*16)} 106 ${f((i-2)*18)} ${f(145+jig(23))}`,shade,2)+
        mark(`M1 77Q${f((i-3)*16)} 100 ${f((i-2)*18)} 144`,inner,1.1))
      const shoot=path('M-2 68Q-49-11-31-132Q3-25 10 36Z',inner,shade,1.52)
      return group(x,y,angle,s,s,fibrils+grain('粒')+shoot)
    }
    return maltRow()
    function maltRow(){
      return shadow(210,243,120,7)+grainling(102,150,-19,.81)+grainling(208,141,14,.87)+grainling(297,121,35,.72)
    }
  }
  function bulb(){
    const ribs=shape==='鳞'
    const d='M-19-98Q-9-70-42-40C-131 36-64 88 2 87C87 88 115 5 35-48Q9-70 20-97Z'
    const beard=loop(23,i=>mark(`M${f(jig(16))} 76q${f(jig(20))} 21 ${f(jig(49))} ${f(33+jig(17))}`,shade,.84))
    const veins=loop(30,i=>mark(`M${i-14} -109Q${(i-15)*1.2} -44 ${(i-15)*4.3} -29 Q${(i-15)*10.5} 26 2 88`,i%2?shade:light,1.5,.64))
    const cross=loop(6,i=>oval(0,0,73-i*12,68-i*11,inner,i%2?shade:raw,1.24))
    const scales=loop(10,i=>group(0,0,36*i,.61,.75,path('M1 5C-7-25-51-52-34-80Q-2-122 34-80Q51-53 1 5Z',pith,shade,1.63)))
    return shadow(207,225,136,12)+group(136,125,-24,1,1,beard+emboss(d,0,0,94,110)+clip(d,veins))+
      group(274,157,24,.98,.87,oval(0,0,82,77,colour,shade,1.32)+(ribs?scales:cross)+stipple(0,0,72,70,54))
  }
  function tangles(){
    const mat=shape==='藻'
    function frond(x,y,r,s){
      const d=mat?'M-121-15Q-91 21-52-26Q-21-64 32-22Q61 3 118-29L125 24Q58 71 11 23Q-6-3-54 39Q-90 75-128 23Z':
      'M-142 21Q-73 18-56-21Q-21-72 22-48Q69-16 120-5Q157-2 161 14Q97 39-4 2Q-59-17-62 13T-134 39Z'
      return group(x,y,r,s,s,emboss(d,0,0,144,42)+clip(d,loop(9,i=>mark(`M-147 ${f(i*4-18)}Q-102 ${29+i*7} -45 ${i*6-29}T31 ${i*5-21}T144 ${i*8-37}`,i%2?light:shade,1.19,.62))))
    }
    return frond(174,114,-17,.93)+frond(211,158,23,1.08)+frond(179,197,-11,.97)
  }
  function lotus(){
    const d=ring(0,0,137,101,76,(i,a)=>.04*sin(a*9)+jig(.023))
    const v=loop(23,i=>group(0,0,360*i/23,.91,.97,
      mark('M0 0Q-3-49 1-111',light,1.58)+loop(11,j=>mark(`M0 ${-11-j*8}q${f(j%2?9:-8)} -8 ${f(j%2?13:-14)} -32`,light,.66,.84))))
    return group(196,128,12,1,1,mark('M-8-4Q63 63 89 139',shade,6.8)+emboss(d,0,0,140,107)+clip(d,group(0,0,-4,1.42,1,v))+oval(0,0,7,6,inner,shade,1.3))
  }
  function germ(){
    return group(200,144,23,1.19,1.04,emboss('M-4-93C-63-116-94 64-45 86Q-16 99-3 76Z',-48,0,53,95)+
      emboss('M9-93C75-118 87 44 59 78Q37 98 11 79Z',40,0,41,95)+
      path('M1 66Q-25 35-18-18L-4-10Q-2-26 15-34Q16 7 4 16L9 65Z',pith,shade,1.16)+mark('M3 59Q-6 14 8-20',shade,1,.95))
  }
  function flowerHead(){
    // Compound fruit, seen from the side. Each drupelet catches its own highlight.
    function unit(x,y,angle,s){
      const fine=loop(11,i=>{
        const a=sin((i+1)*PI/12)*39+6
        const n=Math.floor(1+a/7)
        return loop(n,j=>{
          const x=(j-(n-1)*.5)*13
          return oval(x,i*13-60+jig(3),10,11,colour,shade,1,.99)+mark(`M${x-3} ${i*13-64}l-2 3`,white,1.24,.7)
        })
      })
      return group(x,y,angle,s,s,mark('M0-55Q8-96-16-109',shade,6)+fine)
    }
    return shadow(194,224,115,13)+unit(135,148,28,1.23)+unit(267,164,-31,.99)
  }
  function spores(){
    const spores=shape==='孢'
    const speck=(x,y,a,s)=>{
      const d=spores?'M1-76Q47-77 56-16C67 67 16 85-26 64C-67 42-66-44-18-75Z':
       'M-14-97Q40-20 15 94Q-42 28-14-97Z'
      const coat=loop(9,i=>mark(`M-13-106Q${f((i-4)*14)} -9 16 100`,shade,.84,.79))
      return group(x,y,a,s,s,path(d,inner,shade,1.6)+clip(d,spores?stipple(0,0,56,73,379):coat)+
        (spores?oval(0,0,31,48,colour,shade,1.11,'0.67'):oval(1,0,13,24,colour,shade,1.24)))
    }
    return speck(101,138,-17,.91)+speck(213,159,24,1.11)+speck(309,155,57,.73)
  }

  function pointedRoots(){
    const long=shape==='梭'
    const d='M-102 0C-56-7-53-47 3-39Q56-46 103 2Q73 6 54 22C0 66-58 24-102 0Z'
    const single=(x,y,a,s)=>group(x,y,a,s,s*(long?.69:1),
      emboss(d,0,0,109,53)+clip(d,loop(7,j=>mark(`M-106 1Q-42 ${f((j-3)*18)} 4 ${f((j-3)*11)}Q62 ${f((j-3)*17)} 104 2`,j===3?inner:light,j===3?3.1:1.13,.65))))
    return shadow(202,233,136,14)+single(135,137,-48,1.1)+single(210,127,-29,1.23)+single(242,206,22,1)
  }
  function sprout(){
    const d='M-42 46Q-32-22 0-73Q37-14 39 33Q29 88-42 46Z'
    return group(192,145,21,1.34,1.11,loop(3,i=>group(-76+i*69,i===1?0:18,(i-1)*22,.92,.96,
      mark('M1-61Q-10 -82-30 -100',shade,6)+emboss(d,0,0,42,67,pith)+clip(d,mark('M0-85Q-25-42-11 54',shade,2.1,.55)))) )
  }

  function plumed(){
    const make=(x,y,a,s)=>{
      const plume=loop(68,i=>{
        const m=jig(92),h=-23-Math.sqrt(95*95-m*m)*.74+jig(20)
        const ribs=thumbnail?'':loop(6,j=>`M${f(m*(j+1)/7)} ${f(h*(j+1)/7)}l${f(j%2?4:-4)} -7`)
        return mark('M0 0L'+f(m)+' '+f(h)+ribs,i%2?shade:raw,i%3?.84:1.2,i%3?.64:.78)
      })
      return group(x,y,a,s,s,plume+mark('M0 -1Q5 30 1 79',shade,2)+group(1,112,-5,.36,.47,grain('粒')))
    }
    return make(123,124,-26,1.04)+make(284,134,24,.87)
  }
  function scales(){
    const d='M-49-81Q-37-117 1-122Q37-118 50-79L54 98Q8 127-54 95Z'
    const core=emboss(d,0,0,54,115)
    const shingles=loop(10,i=>loop(4,j=>{
      const x=(j-1.5)*31+(i%2?-7:5),y=i*22-83
      const sc='M-23 10Q-5-11 4-38Q31-7 19 12Q0 26-23 10Z'
      return group(x,y,jig(12),1,.91,path(sc,colour,shade,1.17)+mark('M-3-18l9 28',light,.95))
    }))
    return group(173,139,-48,1.07,1.18,core+clip(d,shingles))+disc(277,205,.84,-35,false)
  }
  function styles(){
    const stigma=loop(3,i=>group(0,0,38*i-38,1,1,
      path('M-2 0Q-6-61 0-132Q8-136 15-128Q5-99 3 0Z',colour,shade,1.28)+
      mark('M1 -3L5-101',light,1.3)+oval(7,-131,8,2.7,shade,raw,1)))
    return group(201,174,-11,1.1,1,mark('M0 0Q-22 16 -13 91',inner,6)+stigma)
  }

  function pepper(){
    const chili=shape==='辣'
    const bell=shape==='铃'
    const half=(x,y,a,s,sliced=false)=>{
      const d=chili?'M-46-76Q23-101 32-63C37 3 13 53 62 103Q-9 85-35 11Q-53-61-46-76Z':
        bell?'M-34-64Q-6-92 34-64Q41-27 77 9Q114 67 42 37Q1 89-32 43Q-112 60-66 7Q-41-14-34-64Z':
        'M-69-36C-57-81-31-48-19-63Q-6-79 14-66Q45-79 61-45Q73-14 54 35Q37 37 21 71Q0 93-19 64L-34 48Q-52 41-49 18Q-82-12-69-36Z'
      const wrinkles=item.role==='干'?loop(15,i=>mark(`M${i*9-70} -90`+loop(17,()=>`l${f(jig(8))} 12`),shade,1.3,.61)):''
      const cavity=group(0,-1,0,.85,.89,path(d,mix(raw,shade,.46),inner,4.5))
      const veins=mark('M-2-81Q-14-28 1 5',inner,14,.87)+
        loop(16,i=>oval(-4+jig(chili?14:21),-45+rand()*60,5,4.1,inner,shade,.98))
      const stem=mark('M-10 -61Q-13-104 11-115','#4b612b',7.1)+
        path('M-34 -60L-11-81L19-68L30-52L-4-63L-26-50Z','#516b30',shade,1.2)
      return group(x,y,a,s,s,emboss(d,0,0,98,110)+clip(d,sliced?cavity+veins:wrinkles+mark('M-25-44q-7 20 0 37',light,3,.57))+stem)
    }
    return shadow(203,245,147,12)+half(116,170,22,1)+half(262,151,-17,.9,true)
  }
  function quills(){
    function stick(x,y,ang,s){
      const d='M-107-27L101-30Q126 0 105 32L-98 31Q-124 9-107-27Z'
      const lines=loop(22,i=>mark(`M-120 ${i*3-32}Q0 ${f(i*4-40+jig(6))} 124 ${f(i*3-31+jig(5))}`,i%2?light:shade,.96,.81))
      const end=loop(9,i=>oval(101+jig(2),jig(1),21-i*2.1,31-3.1*i,i%2?shade:raw,light,1.6))
      return group(x,y,ang,s,s,emboss(d,0,0,121,31)+clip(d,lines)+end)
    }
    return shadow(207,219,137,12)+stick(173,123,-27,1.09)+stick(224,171,15,1.16)
  }
  function cone(){
    function single(x,y,a,s){
      const scales=loop(7,j=>{
        const c=3+Math.floor(sin(j/6*PI)*2)
        return loop(c,i=>{
          const x=26*(i-(c-1)/2),y=48-17*j
          return group(x,y,(-x)*.43+jig(7),.95,1,
            path('M0 43Q-36 13-4-25Q26-8 0 43Z',colour,shade,.91)+mark('M-3-19Q-12 10-1 42',light,1.14))
        })
      })
      return group(x,y,a,s,s,mark('M0-47Q3-85-18-104',shade,5)+scales)
    }
    return shadow(185,228,128,13)+single(132,146,27,1.21)+single(270,161,-14,.98)
  }
  function midrib(){
    const narrow=shape==='三'
    function sprig(x,y,a,s) {
      const d='M0-103Q92-15 0 87Q-99-5 0-103Z'
      const veins=narrow?mark('M-2 81Q-71 12-5-89M0 81Q62 17 3-91',inner,2.1,.88):''
      const lower=narrow?'':group(0,136,179,.79,.62,
        path(d,colour,shade,1.6)+mark('M0-90L0 77',light,2.26))
      return group(x,y,a,s,s,emboss(d,0,0,55,97)+lower+veins+mark('M0-96L0 82',light,2.4,.81))
    }
    return narrow?sprig(125,146,19,1.14)+sprig(269,163,-36,1.12):
      sprig(138,106,-29,.86)+sprig(287,116,26,.81)
  }
  function fragrant(){
    const narrow=shape==='针'
    const count=narrow?12:4
    const ang=narrow?14:5
    const bundle=loop(count,i=>{
      const x=jig(51),y=jig(16),a=(i-count*.5)*2+ang
      const d=narrow?'M-8-129Q-12-104-6-7T0 124Q14 80 5-13Q0-69-8-129Z':
       'M0-129Q-25-47-19 27Q-20 85-13 118L22 118L21 33Q15-71 0-129Z'
      return group(x,y,a,1,1,emboss(d,0,0,22,127)+clip(d,loop(4,j=>mark(`M0-130Q${f((j-2)*10)} -73 ${(j-2)*6} 136`,light,.84,.78))))
    })
    return group(196,150,-52,.907,.91,bundle)
  }
  function ribbedSphere(){
    const each=(a,s)=>group(0,0,a,s,s,emboss(ring(0,0,79,78,64,(i,a)=>.037*sin(9*a)),0,0,82,80)+
      loop(7,i=>mark(`M-4-75Q${(i-3)*48} -12 0 77`,light,2.67,.89))+oval(0,-74,6,3,shade,shade,1))
    return shadow(211,222,144,10)+group(122,138,-22,1,1,each(12,1.13))+group(279,157,21,1,1,each(-42,.93))
  }
  function rings(){
    return shadow(199,219,132,12)+loop(8,i=>{
      const radius=47+rand()*21
      const d=oval(0,0,radius,radius,colour,shade,1.26)+loop(3,j=>oval(0,0,radius-j*7-7,radius-j*7-7,j===2?paper:inner,raw,1.21))
      return group([108,210,302,164,242,89,195,295][i],i*15+90,jig(23),1,.67,d)
    })
  }

  function curedPod(){
    const d='M-152 2Q-116-19-4-16T138 1Q147 3 162 1L159 6Q142 12 132 12Q-58-9-128 15L-152 8Z'
    const seeds=stipple(0,7,136,8,530,2.6,shade)
    const sample=(x,y,a,s,cut)=>group(x,y,a,s,s,
     emboss(d,0,0,154,18)+clip(d,loop(7,i=>mark(`M-160 ${i*3-5}Q-67 ${f(i*3-24+jig(7))} 151 ${i*3-6}`,i%2?light:shade,.9)))+
     (cut?group(0,27,0,1,.94,path(d,inner,shade,.88)+clip(d,group(0,-15,0,1,1,seeds))):''))
    return sample(191,119,-23,.96,false)+sample(198,148,-18,1.04,true)+sample(210,212,8,.94,false)
  }
  function spines(){
    const rock=shape==='尾'
    const stemmed=(x,y,ang,s)=>{
      const d=ring(0,0,62,63,52,()=>jig(.057))
      const tack=rock?mark('M0 47Q11 102 25 153',shade,8)+mark('M-2 48Q10 110 23 149',light,2.3):
       path('M-28 -49L-19 -75L-4-62L10-79L13-62L34-68L23-47Z',raw,shade,2)
      return group(x,y,ang,s,s,tack+emboss(d,0,0,69,67)+
       clip(d,loop(11,j=>mark(`M-75 ${j*11-50}`+loop(15,()=>`l11 ${f(jig(10))}`),shade,1.6,.72))))
    }
    return stemmed(104,118,-25,.92)+stemmed(203,105,23,1)+stemmed(298,154,41,.82)
  }

  function cacao() {
    const d='M-4 -113Q77 -106 71 -20Q69 62 -6 115Q-83 48-69-32Q-58-102-4-113Z'
    const furrows=loop(13,i=>mark(`M-4 -116Q${f((i-6)*22)} -31 -6 115`,i%2?light:shade,2.9,.88))
    const pulp=loop(6,i=>loop(3,j=>{
      const x=32*(j-1),y=i*31-74+(j===1?-6:0)
      return group(x,y,jig(12),.38,.27,oval(0,0,47,66,pith,shade,2.4)+mark('M-23-51Q-46-34-16-2',white,5))
    }))
    return shadow(217,239,136,10)+group(122,140,27,1,.97,emboss(d,0,0,69,115)+clip(d,furrows))+
      group(267,162,56,1,1.12,path(d,colour,shade,1.4)+group(0,-1,0,.84,.83,path(d,inner,shade,2.21)+clip(d,pulp)))
  }

  function mangrove(){
    function one(x,y,a,s){
      const axes='M-9-78Q-18-2-6 35T0 133Q11 110 12 18Q20-54 9-79Z'
      const tube='M-15-94Q-65-112 -58-118L-22-111L-36-131L-15-118L0-139L9-120L25-135L20-114L49-118L11-94Q0-71-15-94Z'
      return group(x,y,a,s,s,emboss(axes,0,28,21,110)+mark('M-4-74Q-10 14 0 117',light,2.1)+
        oval(0,-83,17,23,colour,shade,1.51)+path(tube,pith,shade,1.6))
    }
    return one(109,143,10,.92)+one(263,159,-13,1)
  }
  function resin(){
    const rock=shape==='脂'
    const d=rock?ring(0,0,37,32,19,()=>jig(.22)):'M-2-52C9-38 18-26 26 0C47 67-53 55-27-2Z'
    return shadow(195,218,141,13)+loop(8,i=>{
      const x=[156,233,83,291,190,109,255,183][i],y=88+i*17
      const core=emboss(d,0,0,54,42)+clip(d,mark('M-14 -20Q-19-9-19 8',white,4.22,.7))
      return group(x,y,jig(41),.94,.91,core)
    })
  }
  function tailseed(){
    function unit(x,y,a,s){
      const body=group(0,72,0,.48,.53,grain('线'))
      const wing=loop(171,i=>{
        const t=i*.15
        return (i?'L':'M')+f(13*sin(t)+i*.22)+' '+f(31-i*.85-10*cos(t))
      })
      return group(x,y,a,s,s,mark(wing,shade,3.1)+mark(wing,light,.9)+body)
    }
    return unit(143,146,-21,.934)+unit(233,141,14,.98)
  }
  function pineSeed(){
    function unit(x,y,a,s){
      const wing='M0 70Q-69-19-25-112Q69-73 15 75Z'
      return group(x,y,a,s,s,path(wing,inner,shade,1.5,.78)+clip(wing,
        loop(9,i=>mark(`M2 82Q${(i-4)*16} -30 ${(i-5)*11}-128`,shade,.84,.76)))+group(6,68,0,.47,.43,grain('滴')))
    }
    return unit(112,146,-38,1.08)+unit(269,155,26,.9)
  }
  function woody(){
    const whorl=shape==='轮'
    const stem=mark('M-97 12Q0 -4 161 3',shade,6.83)+mark('M-97 13Q0-2 160 4',light,3.16)
    if(whorl)return group(199,145,-23,1.1,1.26,loop(8,i=>group(0,0,45*i,.5,.72,group(0,-94,0,.86,1,leaf())))+oval(0,0,5,5,raw))
    const n=shape==='三'?3:2
    return group(192,149,-25,1,1,stem+loop(n,i=>group(-117,15,89+(i-(n-1)/2)*14,1.42,1,
      path('M-1 -2Q-12-111 7-260Q-4-81 6-2Z',colour,shade,1.23)+mark('M0 -3Q-6 -136 5-228',light,1.05)))+
      path('M-145 9L-119 8L-87 11L-108 24Z',shade))
  }

  function pepperSpike(){
    function spike(x,y,a,l,w){
      const d='M-115 -1Q-114-13-101-17C-63-23 53-31 92-24Q109-24 113-9Q120 21 98 24C53 30-45 25-99 17Q-115 14-115-1Z'
      const grains=loop(7,j=>loop(22,t=>{
        const h=10-(j%2)*4.5
        const px=t*10.85+h-120+jig(.8)
        const py=(j-3)*8.4+jig(1.25)
        return path(ring(px,py,6.8,5.7,6,()=>jig(.12)),j%2?raw:mix(raw,shade,.22),shade,1.2)+
          oval(px-1,py-1.3,3.55,2.76,colour,'none',0)+oval(px,py,1.4,1.23,shade,'none',0)
      }))
      return group(x,y,a,l,w,mark('M110 2Q144 7 164-15',shade,8)+mark('M108 0Q143 5 164-16',light,2.2)+emboss(d,0,0,125,27)+clip(d,grains+mark('M-120 14Q11 25 115 13',shade,16,.31)))
    }
    return shadow(201,229,133,10)+spike(176,123,-26,.98,.94)+spike(202,176,-10,1.05,1.26)+spike(172,199,15,1.05,1.08)
  }
  function petioles(){
    const hollow=shape==='空'
    const stalk=(x,y,a,l)=>{
      const d='M-122-27C-62-32 66-23 106-21L109 21Q28 20 -122 29Z'
      const fibres=loop(10,i=>{
        const y=i*6-25
        return mark(`M-122 ${y}Q12 ${f(y*.79+jig(4))} 109 ${f(y*.71)}`,i%2?light:shade,1.72,.7)
      })
      const end=hollow?oval(107,0,10,21,inner,shade,1.23)+oval(107,0,7,16,shade,raw,1.8):
        path('M102-21Q123-25 110-12Q102-2 115 17Q104 28 98 16Q84 2 102-21Z',pith,shade,1.43)+
        loop(5,i=>oval(95+Math.abs(i-2)*3,i*7-14,1.25,1.45,shade,'none',0))
      return group(x,y,a,l,l,emboss(d,0,0,119,33)+clip(d,fibres)+end)
    }
    return shadow(217,237,136,13)+stalk(196,116,-28,1.02)+stalk(189,153,-13,1.23)+stalk(211,201,9,1.18)
  }

  function sprigs(){
    const trifoliate=shape==='苜'
    const lobed=shape==='芥'
    if(lobed){
      const half='Q-55-86-29-58C-19-45-9-43-19-33C-71-55-51-21-20-16Q-14-14-13-4C-62-25-47 7-15 12Q-9 22-10 26C-55 8-36 39-8 46L0 96'
      const edge='M0-109'+half+'L8 46C36 39 55 8 10 26Q9 22 15 12C47 7 62-25 13-4Q14-14 20-16C51-21 71-55 19-33C9-43 19-45 29-58Q55-86 0-109Z'
      const lobes=()=>emboss(edge,0,0,55,113)+clip(edge,loop(8,i=>mark(`M0 ${i*18-80}l-49-29m49 29l49-29`,light,1.12)))+mark('M0-101L0 114',light,2.15)
      return group(141,146,-27,1.4,1.11,lobes())+group(260,155,32,1.17,1,lobes())
    }
    const sep=trifoliate?62:49
    const leaflets=loop(trifoliate?3:11,i=>{
      const pair=i?Math.ceil(i/2):0
      const angle=i?(i%2?1:-1)*(trifoliate?78:43+pair*6):0
      const s=trifoliate?.79:.51-pair*.028
      const v=trifoliate?mark('M-35-3Q0-42 35-3',light,6.4,.74):''
      return group(0,trifoliate?0:pair*34-86,angle,1,1,group(0,-sep+(trifoliate?0:pair*3),0,s*(trifoliate?1.21:.64),s,leaf(1,!trifoliate)+v))
    })
    return group(202,trifoliate?157:178,trifoliate?-14:34,trifoliate?.98:1.27,trifoliate?.98:1.14,
      mark(trifoliate?'M0 0Q7 47-18 120':'M0-88Q3 14 0 116',shade,4.5)+leaflets)
  }
  function earSpice(){
    const cup=shape==='盏'
    const piece=(x,y,a,s)=>{
      const d=cup?'M-60-38Q-56 10-17 42L-6 72L8 72L12 42Q46 27 58-36Z':
        'M-17 78C-60 65-48 10-58-22C-66-80-6-105 44-55C87-12 8 77-17 78Z'
      const mouth=cup?'M-60-38Q-21-65 58-36Q30-8-13-16Q-45-18-60-38Z':
        'M-22 54Q-25 8-41-26C-34-67 30-56 33-21C22 1-9-19-22 54Z'
      return group(x,y,a,s,s,emboss(d,0,0,60,80)+clip(d,loop(17,i=>mark(`M-4 79Q${f((i-8)*8.74)} -5 ${(i-8)*8}-76`,light,1.04,.5)))+
        path(mouth,shade,light,3)+clip(mouth,oval(-13,-17,33,15,ink,'none',0,.48)+stipple(0,-24,62,43,147,.81,light)))
    }
    return shadow(209,235,154,12)+piece(135,123,-39,1.3)+piece(239,115,35,1.01)+piece(277,191,50,1.16)+piece(154,202,14,.91)
  }
  function milky(){
    const d='M-10-97C62-104 76-64 73-3C70 62 63 96 2 99Q-72 103-76 11Q-81-88-10-97Z'
    const seeds=loop(4,i=>loop(3,j=>group((j-1)*33,i*33-54,jig(14),.48,.64,oval(0,0,31,39,'#fff5d9',shade,1.65)+oval(1,0,18,23,colour,shade,1.7))))
    return shadow(196,249,146,12)+group(127,139,31,1.04,1.1,emboss(d,0,0,76,103)+
      clip(d,stipple(0,0,87,109,1438,1,shade)))+group(262,163,57,1.04,1.14,path(d,colour,shade,1.4)+
      group(0,0,0,.92,.92,path(d,pith,shade,1)+clip(d,seeds)))
  }

  function capsuleWithSeeds(){
    const d='M-2-96Q72-100 69-1Q65 96 4 99Q-64 96-65 4Q-72-96-2-96Z'
    const ribs=loop(3,j=>mark(`M0-96Q${(j-1)*81} 0 1 110`,light,2.59,.84))
    const seeds=loop(3,j=>group(0,0,j*120,1,1,
      mark('M0 2L0 93',shade,3,.73)+loop(7,i=>group(23+i%2*15,i*12-43,jig(11),.82,1,
        oval(0,0,17,9,pith,shade,1)+mark('M-12-3Q-7-7 5-6',light,.9,.75)))))
    return shadow(213,241,144,11)+group(126,141,-24,1,1.08,emboss(d,0,0,76,102)+ribs)+group(265,156,41,1.02,.87,
      path(d,colour,shade,1)+group(0,0,0,.84,.9,path(d,'#e5d88c',shade,1.16)+clip(d,seeds)))
  }
  function heartLeaf(){
    const d='M0-110C-13-79-105-69-110-5C-111 53-49 91-3 40C42 86 109 65 110-3C109-65 19-79 0-110Z'
    const rays=loop(21,j=>group(0,42,(j-10)*12,1,1,mark('M0 0Q2-109 0-169',light,1.35,.73)+
      loop(12,i=>mark(`M0 ${-i*10}l21-17m-21 17l-22-16`,light,.57,.65))))
    return group(198,144,-14,1.22,1.16,emboss(d,0,0,117,110)+clip(d,rays)+mark('M1 38Q-24 106 14 122',shade,4.02))
  }
  function shield(){
    const d='M-4-11Q-16-67 14-115Q32-128 52-124Q75-98 64-33L23 44L-13 57Z'
    const wing=emboss(d,0,-25,66,104,pith)+clip(d,loop(13,i=>mark(`M${i-8} 50Q${17-i*3} ${-5-i*7} ${90-i*9} -149`,shade,1,.64)))
    const kernel=group(-7,46,25,.57,.66,grain('豆'))
    return group(121,157,38,.97,.97,wing+kernel)+group(275,156,-11,1.05,1.13,wing+kernel)
  }
  function roselle(){
    const outer=j=>{
      const spire='M-35 46Q-61-12-21-51Q-11-71-13-94Q27-51 39 20Q38 48 3 78Q-19 66-35 46Z'
      return group(0,51,j*13-26,1,1,group(0,-57,0,.94,1,
        emboss(spire,0,-1,50,102)+clip(spire,loop(8,i=>mark(`M0 86Q${i*17-54} 0 -13-94`,light,1.03,.65)))))
    }
    function calyx(open){
      const base=mark('M0 60L1 100',shade,9)+outer(0)+outer(4)+outer(2)
      const inside=group(1,-3,0,.67,.86,grain('卵',true))
      return base+(open?inside:'')+outer(1)+outer(3)+(!open?outer(2):'')
    }
    return shadow(194,236,129,9)+group(119,162,-20,.95,.94,calyx(false))+group(264,149,27,.94,.99,calyx(true))
  }
  function mace(){
    const long=shape==='衣'
    const nut=group(0,0,0,long?.84:1,1.2,grain('卵',true))
    const aril=loop(long?4:6,i=>{
      const x=long?i*29-43:i*21-55
      const line=`M0 90C${f(x*1.52)} 48 ${f(x*.77+jig(14))} 7 ${f(x)} -27Q${f(x*1.19)} -65 ${f(x*.38+jig(6))} -88`
      return mark(line,shade,long?13:9)+mark(line,raw,long?11:7)+mark(line,light,1.22)
    })
    return shadow(190,248,151,11)+group(128,148,-24,1.04,1.1,nut+aril)+group(270,150,26,1.04,1.03,nut)
  }
  function dipterocarp(){
    const d='M0 0Q-41-144 1-156Q45-143 0 0Z'
    const leaf=(i,l)=>group(0,0,i,.91,l,emboss(d,0,-81,34,90,pith)+clip(d,loop(6,i=>mark(`M1 0Q${(i-3)*12}-74 0-156`,shade,.92,.82))))
    return group(200,189,0,1.04,1.05,leaf(-71,.68)+leaf(67,.77)+leaf(-33,1.02)+leaf(36,1.14)+leaf(4,1)+
      group(-3,29,-2,.72,.69,grain('卵'))+mark('M-3-16q0-10 5-45',shade,5.61))
  }
  function cotyledons(){
    const lobes=loop(shape==='瓣'?4:5,i=>group(0,0,i*(shape==='瓣'?90:72),1,1,
      emboss('M-2 0Q-46-8-61-52Q-24-96 32-78Q69-51 41-27Z',0,-36,55,48)+
      mark('M3-10Q-10-36-4-71',light,1.31,.6)))
    return shadow(202,234,150,14)+group(119,130,-13,.86,.96,lobes)+group(282,160,25,.84,.84,lobes)
  }

  function starfruit(){
    const d=ring(0,0,68,72,10,i=>i%2?.32:-.52)
    const five=loop(5,i=>group(0,0,i*72,1,1,
      mark('M1 -24Q-11-6 2 0Q9-7 1-24M0-24V-95',shade,1.02,.85)+oval(.7,-14,3.2,8,shade)))
    const whole='M-16-104Q-43-97-61-59Q-83 3-54 61L-26 90Q-9 105 29 87C73 55 92-50 26-97Q5-108-16-104Z'
    return shadow(203,245,156,12)+group(127,143,29,1.11,1,emboss(whole,0,0,73,106)+clip(whole,loop(7,i=>mark(`M-4-112Q${(i-3)*49} 0 1 108`,i%2?shade:light,3.41,.86))))+
      group(276,156,-18,1,1,path(d,colour,shade,1.73)+group(0,0,0,.88,.9,path(d,pith,light,3.5)+stipple(0,0,32,31,64))+group(0,0,-18,1,1,five))
  }
  function arils(){
    const d='M-9-29L18-18Q26-12 23 8Q16 29-9 26Q-32 20-23-4L-19-22Q-15-30-9-29Z'
    const fresh=item.role==='鲜'
    function gem(x,y,a,s,i){
      const seed=group(2,3,-12,.21,.19,path('M-9-73Q57-91 51 15Q44 76-3 81Q-46 71-57 5Q-63-63-9-73Z',pith,shade,2.1,i===14?1:.45))
      const r=fresh?d:ring(0,0,22,28,29,()=>jig(.12))
      return group(x,y,a,s,s,emboss(r,0,0,26,34)+seed+(fresh?mark('M-12-9Q-19-1-13 11',white,4.43,.8)+oval(9,-9,3.5,4,white,'none',0,.89):
        clip(r,loop(5,j=>mark(`M${(j-2)*9} -31q19 16 1 40`,light,1.27,.67)))))
    }
    return shadow(208,243,137,17)+loop(15,i=>gem(198+((i%5)-2)*54+jig(11),99+(i%3)*4+Math.floor(i/5)*51+jig(12),jig(93),1.25+jig(.19),i))
  }
  function gills(){
    const dried=item.role==='干'
    const cap='M-83 12C-97-23-45-86 12-73C66-75 107-23 86 10C46 33-56 38-83 12Z'
    const stalk='M-22-16Q-19 39-29 85Q-5 104 16 92Q21 54 10-14Z'
    const top=emboss(stalk,-4,44,24,60,pith)+clip(stalk,loop(8,i=>mark(`M${i*8-28}-10l-8 100`,shade,1.1,.72)))+
      emboss(cap,0,-27,90,53)+clip(cap,loop(dried?16:9,i=>mark(`M${(i-6)*13} -75l-9 12 6 11 -10 21 7 15 -6 14 6 6`,light,dried?2.7:1.3,.74)))
    const back=oval(0,0,94,83,colour,shade,1.53)+oval(0,0,78,69,pith,shade,1.15)+loop(79,i=>{
      const a=i*2*PI/79
      return mark(`M0 0Q${f(51*cos(a+.032))} ${f(50*sin(a+.03))} ${f(78*cos(a))} ${f(69*sin(a))}`,shade,.89,.76)
    })+oval(1,0,22,18,inner,shade,2.14)+stipple(1,0,19,15,34)
    return shadow(205,230,147,12)+group(133,129,-15,1.03,dried?.73:1.16,top)+group(263,167,38,1.08,dried?.86:1.07,back)
  }
  function seedlings(){
    const bean=(x,y,a,l)=>{
      const arc='M-6-61C-22 2 56 26 3 64Q-22 83-16 109'
      const bud='M0 0C-13-20-44-40-49-24C-56-2-32 1 0 0Z'
      return group(x,y,a,l,l,mark(arc,shade,10)+mark(arc,inner,8.2)+mark('M-14 102q8 4 8 22M5 65l2 17M-5 78l-22 8',shade,1.02)+
        group(-6,-60,45,.85,.78,emboss(bud,-22,-15,36,29))+group(-6,-60,-22,-.85,.77,emboss(bud,-22,-15,36,29)))
    }
    return loop(6,i=>bean(92+41*i,154+jig(24),i*11-29,.88+jig(.11)))
  }
  function aperture(){
    const d='M-66 21Q-54-39-27-81Q-15-99 2-88C52-101 72-52 78-19Q91 40 47 68Q-31 122-66 21Z'
    const soft='M-37-37C-19-76 20-61 23-41C34-25-8-15 33 3Q77 38 24 52Q-7 20-29 51C-61 49-39-15-37-37Z'
    const rings=loop(6,i=>group(9,-5,0,.98-i*.09,.98-i*.09,mark(d,i%2?light:shade,2.28,.84)))
    return shadow(200,244,139,12)+group(119,145,-19,1.09,1.23,emboss(d,0,0,87,93)+clip(d,rings))+
      group(274,151,17,1.06,1.2,path(d,colour,shade,1.2)+group(6,-6,0,.9,.91,path(d,'#efe9db',shade,1.2))+
        (shape==='蚝'?emboss(soft,0,0,54,71,pith)+clip(soft,mark('M-23-39Q-1-44 5-31Q-11 3 11 12Q31 27 1 47',shade,4.91,.43)+stipple(6,2,55,46,203,1.36)):
        oval(-22,-6,23,16,'#b4a99d',shade,1.15,.69)))
  }
  function nerve(){
    // Contrasting left/right tooth rows, a shallow sinus at the base.
    const d=ring(0,0,83,75,126,(i,a)=>.065*cos(a*7)+(i%2?-.046:.008))
    const veins=loop(11,j=>group(0,19,32.7*j,1,1,mark('M0 0Q-2-41 1-94',light,1.78)+loop(7,i=>mark(`M0 ${-11-i*12}l13-13m-13 13l-13-13`,light,.83))))
    return group(186,129,-14,1.36,1.04,emboss(d,0,0,93,82)+clip(d,veins)+path('M-21 80Q-19 68 0 20L14 83',paper,shade,1.12)+mark('M0 20Q-8 76 31 141',shade,4.61))
  }
  function seedSplit(){
    const wing='M2 89C-12 55-42 2-47-46Q-11-98 38-71Q63-3 2 89Z'
    const r=loop(8,i=>group(0,0,45*i,.74,.9,group(0,-44,0,1,.84,emboss(wing,0,-16,58,95)+mark('M-4 51Q-21 13 1-69',light,2,.69))))
    return group(199,147,-22,1.16,1.17,r+oval(0,0,33,31,pith,shade,1.3))
  }

  function scutes(){
    // Tiny patch of dorsal skin. The size of the swatch has no taxonomic significance.
    const band=shape==='斑'
    const strip='M-157-69Q-113-99 -13-83T157-79L157 73Q74 87 15 78T-157 71Z'
    const patches=band?loop(7,i=>{
      const x=-133+i*44,y=i%2?34:-34
      return path(ring(x,y,35,30,32,()=>jig(.074)),shade,ink,2.5)+oval(x,y,18,20,raw,'none',0,.55)
    }):loop(4,i=>mark(`M-162 ${i*28-49}q62-11 144-1t181 0`,inner,8,.75))
    const rows=loop(15,j=>loop(12,i=>{
      const x=-175+i*31+(j%2?16:0),y=(j-7)*13+7*sin(x/55)
      const keeled=band||Math.abs(j-7)<2
      return group(x,y,7*cos(x/55),1,1,
       path('M-16 0Q-2-16 15-2Q19 0 15 2Q-2 16-16 0Z',white,ink,1,.24)+
       mark('M-12-2Q-3-10 11-4',white,1,.42)+
       (keeled?mark('M-13 0L13 0',ink,2.3,.77)+mark('M-9-1L11-1',light,1.2,.75):''))
    }))
    return group(200,148,-7,1,1,emboss(strip,0,0,152,89)+clip(strip,patches+rows))
  }
  function arrowLeaf(){
    const d='M0-112C18-99 41-53 50-8Q59 35 79 68Q45 65 0 38Q-39 65-78 72Q-51 32-47-5C-41-55-26-83 0-112Z'
    const main=mark('M0-108Q-5 19 1 39L7 130',shade,5.6)+mark('M0-108Q-5 19 1 39L7 130',light,3.7)
    const veins=[-1,1].map(dx=>group(0,0,0,dx,1,loop(9,i=>{
      const y=i*15-78
      return mark(`M0 ${y}q36 ${-26+i*4} 75 ${-45+i*9}`,light,1.25)
    }))).join('')
    return group(196,144,16,1.33,1.06,emboss(d,0,-18,75,103)+clip(d,veins)+main)
  }
  function stigmaDisc(){
    const d='M-56-68C-126-6-74 63-21 77L-14 86H14L21 77C95 40 104-29 56-68Z'
    const veins=loop(13,i=>{
      const x=(i-6)*9
      return mark(`M${x}-70Q${x*2.6} 0 ${x*.19} 79`,shade,1.6,.58)
    })
    const plate=group(0,-69,0,1,.55,path(ring(0,0,67,58,96,(i,a)=>.1*cos(a*12)),inner,shade,2.7)+
      loop(12,i=>group(0,0,i*30,1,1,path('M-2 1L-5-35L0-62L6-33L2 1Z',shade,shade,.7)+mark('M0-5L0-56',light,1.57))))
    return group(200,143,-13,1.11,1.11,mark('M-4 77L-3 120',shade,14)+mark('M-6 76L-5 120',light,4)+emboss(d,0,0,91,79)+clip(d,veins)+plate)
  }
  function headBracts(){
    const bract='M1 78Q-48 8-6-99Q2-107 3-95Q19-37 26 0Q39 47 1 78Z'
    const face=()=>emboss(bract,0,-11,38,87)+clip(bract,loop(7,i=>mark(`M2 73Q${(i-3)*16} 10 0-99`,shade,1,.51)))
    return group(211,142,-14,1,.99,mark('M0 57Q-8 88-5 122',shade,12)+
      loop(6,i=>group((i-2.5)*12,i%2?8:-7,i*14-35,.96,1,face()))+
      loop(23,j=>{
        const y=j*6-71,x=17*sin(4*j)+jig(3)
        return group(x,y,jig(80),.82,1.2,oval(0,0,8,14,pith,shade,1.12)+stipple(0,0,7,13,18,1.1,shade))
      })+group(-11,30,-41,.99,.67,face())+group(14,33,45,.9,.7,face()))
  }
  function tuft(){
    const stem=mark('M0 8Q-31 31-52 151',shade,8)+mark('M1 7Q-27 29-51 152',colours.青,5)
    return group(210,101,15,1.15,1.1,stem+oval(0,0,59,52,colour,shade,1.2)+loop(139,i=>{
      const r=Math.sqrt(i/140),a=2.4*i,x=r*cos(a)*58,y=r*sin(a)*53
      return oval(x,y,5.9,5.6,colour,shade,.84)+oval(x-1,y-.88,1.67,1.44,inner,shade,.54)
    }))
  }

  function driedOyster(){
    const flesh='M-33-70C18-121 63-69 47-31Q71-13 50 19C51 88-14 108-48 53Q-68 31-49 0Q-66-39-33-70Z'
    const folded='M-28-36Q10-76 23-45C60-22 2 3 11 29C10 53-24 49-24 35Q-44 3-28-36Z'
    const body=()=>emboss(flesh,0,0,66,81)+clip(flesh,
      loop(13,i=>group(-4,-4,0,1-i*.06,1-i*.04,mark(flesh,i%2?shade:light,i%2?2.55:1.34,.84)))+
      path(folded,pith,shade,1.52)+stipple(0,0,48,69,179,1.56))
    return shadow(205,224,148,13)+group(110,133,-22,1.01,1,body())+group(291,137,22,1,1,body())+group(197,162,-8,1,1.12,body())
  }
  function rhizomeBud(){
    const s='M-133-12Q-124-76-68-46C-28-29-17-62 9-56Q32-49 66-40C145-65 148 33 85 42Q-26 22-44 39Q-140 66-133-12Z'
    const budding=(x,y,a,w)=>group(x,y,a,w,w,
      path('M-16 9Q-37-19-9-56Q4-30 14-4Z',inner,shade,1.37)+
      path('M-17-3Q-4-40 12-74Q33-55 14-6Q14 16-17-3Z',colours.嫩,shade,1.48)+
      mark('M-13-4Q16-29 12-74',white,1.14,.8))
    return shadow(200,227,124,12)+group(199,170,6,1.1,1.08,
      budding(-74,-36,-17,.95)+budding(4,-43,4,1.17)+budding(85,-39,30,.63)+
      emboss(s,0,-6,136,61)+clip(s,loop(9,j=>group(-127+j*30,0,0,1,1,
       mark('M9-77Q-23-29-4 20Q1 42-3 61',shade,3,.77)+mark('M10-62Q-15-29 0 23',light,1.8)))))
  }
  function cormlets(){
    const d='M-81 11C-85-38-24-38-4-78Q12-55 54-33C94-8 91 37 48 55Q0 67-55 53Q-75 49-81 11Z'
    const corm=(x,y,angle,size)=>group(x,y,angle,size,size,mark('M-3-58Q-7-77 0-98',inner,7)+
      loop(20,i=>mark(`M${i*6-55} 48q${f(jig(15))} 13 ${f(jig(17))} ${f(28+jig(14))}`,shade,1.14))+
      emboss(d,0,-3,81,71)+clip(d,
       loop(55,i=>mark(`M-6-68Q${f((i-27)*4.9)} -22 ${f((i-27)*3.5)} 65`,i%2?light:shade,1.26,.87))+
       loop(14,i=>mark(`M-98 ${i*9-77}q106 42 193 8`,shade,.96,.58))))
    return shadow(205,231,143,12)+corm(128,157,-12,1.16)+corm(261,180,19,.76)+corm(297,107,25,.54)
  }
  function lacquerCap(){
    const d='M-116 26Q-139-49-46-74C27-90 122-46 118 18Q119 70 73 68C37 74 29 30 0 38C-50 25-85 96-116 26Z'
    const stem='M-20-6Q34 33-7 119L24 126Q71 21 13-9Z'
    return shadow(222,249,61,7)+group(202,118,-6,1.24,1.08,
     group(0,1,0,1,1,emboss(stem,21,61,42,72)+mark('M7 0Q47 43 9 116',light,4.22,.29))+
     emboss(d,0,-7,121,84,pith)+loop(12,i=>group(0,3,0,.946-i*.061,.919-i*.067,path(d,colour,i%3===0?inner:shade,i%3===0?2.86:1.4,.65)))+
     clip(d,mark('M-92-29Q-63-63-23-56M54-45Q102-29 99 17',white,4,.68)+stipple(-1,-10,118,80,419,1.45,shade)))
  }
  function sclerotium(){
    const skin=ring(0,0,109,87,50,()=>jig(.071)),cut=ring(0,0,83,62,36,()=>jig(.034))
    const dense=loop(96,i=>mark(`M${f(jig(106))} ${f(jig(82))}l-3 8l8 7l-2 9`,shade,1.4,.69))
    return shadow(207,236,137,15)+group(150,126,-11,1,1,emboss(skin,0,0,113,87)+clip(skin,dense))+
     group(269,168,24,.98,1.08,emboss(cut,0,0,90,68)+group(0,-3,0,.89,.91,emboss(cut,0,0,81,57,pith)))
  }
  function motile(){
    const cell=(x,y,a,z)=>group(x,y,a,z,z,
     mark('M5-12C-50-138-124-17-130-53M8 1C78 130 94 6 137 51',shade,2.1)+
     oval(0,0,25,32,colour,shade,1.35)+oval(-4,6,14,16,pith,shade,1.1)+stipple(0,0,23,30,73))
    return cell(169,101,12,1.05)+cell(225,198,-25,.87)
  }
  function clearSpores(){
    const d='M-31-47C-32-81 19-98 26-51Q16-9 27 41C33 75-11 84-22 61Q-38-3-31-47Z'
    return loop(5,i=>group(70+i*65,133+36*sin(i*4),jig(45),.82,.9,
      path(d,raw,shade,1.5,.9)+clip(d,mark('M-21-49L-16 44',white,5,.89)+stipple(0,0,29,71,52,1.24))))
  }

  function pleurotus(){
    const dry=item.role==='干'
    const d='M-33 43Q-81 42-94-11C-99-35-62-72-10-77C24-79 73-75 89-49Q111-20 86-4Q75 29 32 44L22 88Q-13 103-37 81Q-17 57-33 43Z'
    const ribs=loop(59,i=>{
      const a=i*3.34/58
      return mark(`M${f(-5+((i-29)*.55))} ${f(67+jig(5))}Q${f(50*cos(a))} -11 ${f(121*cos(a))} ${f(-101*sin(a)+8+jig(5))}`,shade,i%3===0?1.67:.92,.76)
    })
    const top=group(118,134,-23,.96,dry?.79:1.12,emboss(d,0,2,102,97)+clip(d,
      loop(dry?11:4,j=>mark(`M${j*17-79}-85q-6 13 13 22l-11 21`,shade,1.17,.31))))
    return shadow(182,234,157,10)+top+group(260,149,39,1,dry?.87:1.22,emboss(d,0,0,104,85,pith)+clip(d,ribs))
  }

  function fineRoots(x,y,n,width,len){
    return group(x,y,0,1,1,loop(n,i=>{
      const u=((i+.5)/n-.5)*2,dx=width*u,h=len*(1-u*u*.52+jig(.13))
      const a='M0 0Q'+f(dx*.4)+' '+f(h*.25)+' '+f(dx*.37)+' '+f(h*.53)+'T'+f(dx)+' '+f(h)
      return mark(a,'#776033',2.6)+mark(a,'#e3cf9f',1.28)+
        (thumbnail?'':loop(3,j=>mark('M'+f(dx*(j*.07+.35))+' '+f(h*(j*.10+.46))+'q'+f(jig(14))+' 16 '+f(jig(18))+' 22','#876940',.72,.77)))
    }))
  }
  function slips(){
    const m=shape==='篾'?1.52:1
    return shadow(194,221,120,9)+loop(3,i=>{
      const leaves=loop(5,j=>{
        const broad=(j-2)*17
        const blade='M-6 0Q-10-84 6-167Q6-89 6 0Z'
        return group(0,0,broad,1.17*m,.80+.15*rand(),
          path(blade,j===2?light:colour,shade,1.19)+mark('M1 0Q-2-84 6-164',light,1.2))
      })
      return group(107+i*92,201-i%2*23,(i-1)*7,.91,.86,
        fineRoots(0,5,10,45,73)+leaves+path('M-10 3L-16-48Q3-28 15-47L9 1Q0 13-10 3Z',pith,shade,1.1)+mark('M-8 1Q0-5 12-43',shade,1.6,.59))
    })
  }
  function cutting(){
    const alternate=shape==='蔓'
    const slim=shape==='狭'
    const wide=shape==='肥'
    const layer=shape==='压'
    const angle=alternate?42:wide?75:slim?55:62
    const d=layer?'M-5-69Q28 15-39 74L-103 102L-104 110Q-23 97 6 28Q22-6 4-70Z':'M-5-79L-6 64L5 72L4-78Z'
    const stems=emboss(d,0,0,layer?99:14,100,pith)
    const pair=(x,y,size)=>group(x,y,0,size,size,
      oval(0,1,7,3.7,inner,ink,1)+loop(2,j=>alternate&&j===(y<0?1:0)?'':group((j?1:-1)*62,-29,(j?1:-1)*angle,wide?.96:.81,.67,leaf(1,wide,wide?1.24:slim?.46:.90))))
    return group(197,151,layer?16:-9,1,1,
        (layer?fineRoots(-42,79,10,50,65):fineRoots(0,37,10,68,87))+
        stems+pair(layer?1:0,31,1)+pair(layer?5:0,-23,.96)+pair(0,-64,.62)+
        group(-3,-90,-20,.34,.32,leaf(1,wide,slim?.62:1.12))+
        group(8,-86,18,.29,.28,leaf(1,wide,slim?.6:1)))
  }
  function budRoot(){
    const horse=shape==='插'
    const tuber=horse?'M-75-18Q9-43 73-24L80 22Q12 44-76 29Z':'M-85-41Q-59-62-41-35Q-9-47 16-25Q57-48 84-4Q99 46 33 39Q-12 44-52 30Q-98 18-85-41Z'
    const spots=loop(4,i=>mark(`M${i*40-68}-53q19 50 -4 100`,shade,1.7,.6))
    const green=path('M-13 0Q-23-37 0-75Q3-37 19-21Q21 2-13 0Z','#91a453','#49531d',1.44)+mark('M-11-6Q15-7 0-70','#405832',1.6)
    return shadow(196,234,127,12)+group(196,151,-16,1.38,1.26,
      fineRoots(17,19,8,39,66)+group(-39,-20,-19,.9,1,green)+
      (horse?'':group(44,-12,35,.75,.78,green))+emboss(tuber,0,0,100,58)+clip(tuber,spots)+
      oval(74,-1,horse?12:18,horse?24:30,pith,shade,2.3)+oval(74,-1,horse?8:13,horse?19:23,'none',shade,.85,.56))
  }
  function whiteAril(){
    const piece=(x,y,s,a)=>{
      const strips=loop(11,i=>group(0,33,12*i-61,.97,.75+.35*rand(),
       path('M-8 20Q-30-18-13-82Q-1-26 15 3L11 19Z',pith,'#a29671',1.2,.89)))
      return group(x,y,a,s,s,oval(0,3,70,89,pith,shade,1.7)+
       group(4,-16,0,.86,.89,grain('卵'))+strips)
    }
    return shadow(180,240,147,13)+piece(118,155,.96,-28)+group(283,137,29,.86,.95,grain('卵'))
  }

  function budGraft(){
    function graft(open){
      const wood='M-23-118L18-118Q16-19 24 107L-19 108Q-22-15-23-118Z'
      const skin=emboss(wood,0,0,24,118)+oval(-2.5,-118,20.5,5,pith,shade,1.4)
      const slot=mark('M-18-36H14M-4-35V36',shade,3)+mark('M-13-34H10M-2-34V30',light,1.3)
      const bud=path('M-18 34Q-29-5-24-56L13-58Q20-13 0 34Z',pith,shade,.95)+
        path('M-15-11Q-19-33-3-38Q14-30 7-7L-5 7Z','#567237',ink,1.22)+
        mark('M-9-13L-4-34',light,1.8)
      const shoot=path('M-10 7Q-16-24 28-63L34-59Q3-24-1 7Z',colour,shade,1.24)+group(50,-79,43,.45,.39,leaf())+group(10,-63,-14,.33,.34,leaf())
      return group(open?108:268,151,open?6:-3,1,1,skin+slot+
        (open?group(57,-11,10,.73,.83,bud):group(4,3,0,.48,.69,bud)+shoot))
    }
    return graft(true)+graft(false)
  }
  function feathery(){
    function seed(x,y,s,angle){
      const style=loop(47,i=>{
        const dir=i%2===0?1:-1
        const h=-i*3
        return mark(`M${f(8*sin(i/9))} ${h}q${f(14*dir)} -3 ${f((15+rand()*25)*dir)} ${f(-16-rand()*34)}`,i%3?raw:shade,1,.79)
      })
      return group(x,y,angle,s,s,style+mark('M0 13Q20-45-6-95T-3-144',shade,2.3)+group(0,46,4,.46,.51,grain('粒')))
    }
    return seed(113,187,1.02,-17)+seed(212,193,.86,12)+seed(298,187,.68,35)
  }
  function wingedPair(){
    const one=(x,y,a,s)=>{
      const wings=loop(2,i=>group(0,0,0,i?1:-1,1,
        path('M-3-65Q109-64 85-2Q76 44 4 62Z',pith,shade,1.3)+
        loop(22,j=>mark(`M0 ${j*4-42}q39 -29 ${f(74-((j-8)**2)/5)} ${j*1.5-30}`,shade,.6,.46))))
      return group(x,y,a,s,s,wings+group(0,0,-4,.46,.76,grain('卵'))+mark('M0 52Q-2 64 3 79',shade,2))
    }
    return one(114,139,-21,1.06)+one(292,153,54,.86)
  }
  function fiveChambers(){
    const sepals=loop(5,i=>group(0,0,i*72,1,.97,path('M0 7Q-57-63 0-105Q59-62 0 7Z',colour,shade,1.45)+
      (i%3===0?mark('M0-4Q-7-35 0-97',light,2.1):oval(1,-54,22,38,pith,ink,1.08))))
    return group(132,145,-25,1.04,1.05,sepals+oval(0,0,12,12,raw,ink,1.25))+
      group(310,123,37,.59,.61,grain('卵'))+
      group(262,213,22,.48,.44,grain('卵'))
  }
  function yeast(){
    const cell=(x,y,rot,s,child)=>{
      const vac=oval(-1,6,15,17,light,shade,.8,.86)
      const wall=oval(0,0,30,39,colour,shade,2.2)+oval(-.7,0,27.2,36,'none',light,.82)
      const bud=child?group(11,-40,21,.63,.57,wall+stipple(0,0,21,31,50)): ''
      return group(x,y,rot,s,s,wall+stipple(0,0,25,31,104)+vac+bud)
    }
    return cell(101,121,-38,1.2,true)+cell(133,220,137,.99,false)+cell(216,103,21,1.34,true)+
      cell(307,121,47,.94,false)+cell(230,222,-102,.86,true)+cell(319,206,141,.9,true)
  }

  function seedRows(){
    const pod='M-9-117Q25-116 24-39Q20 63-6 104Q-21 126-36 89Q-22 1-32-54Q-34-90-9-117Z'
    const rows=loop(8,i=>loop(2,j=>oval(-15+23*j+6*sin(.54*i)-1.17*i,-80+23*i,9.4,10.6,colour,shade,.92)))
    return group(139,154,20,1.39,1.07,emboss(pod,0,0,30,115,pith)+clip(pod,rows))+
      group(283,118,-19,.79,.77,grain('球'))+group(269,223,11,.46,.52,grain('球'))
  }
  function pandan(){
    const one=(x,y,a,s)=>{
      const segment='M-62-62Q-64-91-20-95L14-98Q76-95 66-49Q50 0 11 97Q0 112-17 86Q-32 40-62-62Z'
      const striations=loop(38,i=>mark(`M${f(-67+i*3.57)} -83L${f(-17+i*.88)} 115`,i%3?shade:white,.81,.59))
      const tips=loop(8,i=>group((i%4)*29-45,Math.floor(i/4)*23-84,0,.96,.92,
        path('M-16-2L-10-13L6-16L20-6L12 11L-5 12Z',pith,shade,1.33)+mark('M2-6l-2 8 7-6',shade,1.87)))
      return group(x,y,a,s,s,emboss(segment,0,0,79,112)+clip(segment,striations)+tips)
    }
    return one(104,126,-31,.87)+one(249,158,20,1.12)
  }
  function mintNutlets(){
    return loop(4,i=>group(202,149,90*i+11,1,1,
     group(0,63,7,.69,.61,grain('卵'))))
  }

  function relish(){
    const coarse='酱丁浆拌馅'.includes(shape)
    const oily='拌油汁'.includes(shape)
    const viscous='膏酱浆馅酪'.includes(shape)
    const glaze='#eff0e2',deep='#555b4f',rim='#6f8575'
    const bowl='M-116-21Q-106 49-50 74Q0 90 50 74Q106 50 116-21Z'
    const angle=jig(20),sx=.95+rand()*.19
    const dish=path(bowl,'#d2d4c1',deep,1.42)+clip(bowl,
      loop(54,i=>mark(`M-118 ${i*1.82-42}Q-14 ${i*1.76+81} 117 ${i*1.78-45}`,i%3===0?'#635b47':white,.91,.32))+
      loop(90,i=>mark(`M${i*2.9-125} -44l${f((i-42)*-.66)} 144`,deep,.67,.21)))+
      oval(0,-21,116,74,glaze,deep,1.4)+oval(0,-21,110,70,'none',rim,1.2)+oval(0,-21,102,64,'#d5d4c4',rim,.93)
    const body=oval(0,-14,100,58,colour,shade,1.1)
    const swirl=loop(7,i=>mark(`M${f(-69+i*3)} ${f(-31+i*6.3)}q${f(18+i*3)} ${f(-25+i*2)} ${f(57+i*7)} ${f(-21+i)}t${f(80-i*6)} ${f(24-i*1.9)}`,i%3?light:shade,i%2?2.13:1.12,i%3?.57:.24))
    const specks=loop(thumbnail?33:oily?48:141,i=>{
      const r=Math.sqrt(rand()),t=i*2.399
      const x=87*r*cos(t),y=-14+49*r*sin(t)
      const col=i%7===0?inner:i%3===0?light:i%2===0?raw:shade
      if(shape==='油')return oval(x,y,1.7+rand()*2,1.8,col,light,.61,.57)
      if(shape==='汁')return oval(x,y,2+rand()*7,1.2+rand()*1.7,inner,shade,.76,.71)
      if(shape==='浆')return oval(x,y,3+rand()*3,2.5,col,shade,.65,.63)
      const sc=shape==='馅'?1.04:shape==='丁'?1.32:.78
      return group(x,y,rand()*190,.54+sc*rand(),.58+sc*rand(),path('M-7-3L4-6L8 1L5 5L-3 6Z',col,shade,.65,.84))
    })
    const smear=viscous?path('M-68 1Q-11-8 8-46Q6-31 29-34Q86-14 74 6Q64 31 20 33Q-58 31-68 1Z',colour,shade,1,.52)+
      mark('M-47 2Q-7 6 18-26M-37 6Q8 7 28-23M-14 13Q18 14 38-12',light,1.93,.71):''
    const texture=(coarse||oily)?specks:stipple(0,-11,84,47,104,1.21)+stipple(8,-20,69,34,86,.88,white)
    const shine=mark('M-77 -42Q-31-78 22-65M56-51l13 8',white,3.35,oily?.85:.54)+mark('M-61 23Q-22 46 31 33',light,2.11,.76)
    return shadow(202,239,110,14)+group(201,151,0,sx,1.09,dish+body+group(0,-5,angle*.38,1,.92,swirl+smear+texture)+shine)
  }
  function mixedSpice(){
    const deep='#775334',rim='#bc9b63'
    const coarse='杂散碟'.includes(shape)
    const bowl=oval(198,152,143,129,'#a68b5b',deep,1.3)+oval(198,146,139,127,'#e6d6a9',deep,1.2)+
      loop(5,i=>oval(198,146,135-i*3,123-i*3,'none',i%2?white:rim,.88,.87))+
      oval(198,146,120,109,colour,shade,1.08)
    const bits=loop(thumbnail?65:238,i=>{
      const r=Math.sqrt(rand()),a=i*2.399
      const col=i%5===1?inner:i%6===2?light:i%3===0?shade:raw
      const piece=shape==='碟'&&i%4===1?oval(0,0,6,3.7,inner,shade,.8):
       shape==='杂'&&i%3===1?path('M-3-7Q1-9 3 1L3 6Q1 8-3 4Z',col,shade,.69):
       path('M-8-2L-3-5L4-4L9-1L5 5L-5 3Z',col,shade,.63)
      return group(198+r*cos(a)*110,146+r*sin(a)*97,jig(181),rand()+.45,rand()+.57,piece)
    })
    const fine=stipple(198,146,114,102,1526,1.11)+stipple(198,145,114,102,1033,1.35,white)+
      loop(12,i=>mark(`M${f(124+i*3.7)} ${f(98+i*6.6)}q34 -26 92 -38t65 18`,i%2?shade:light,1.08,.49))
    return shadow(215,263,121,8)+bowl+(coarse?bits:fine)
  }
  function bottle(){
    const oil=shape==='层'
    const foot='M-27-100L-27-63Q-27-52-62-38Q-79-28-78-7L-74 94Q-74 122 0 123Q74 121 74 94L78-7Q80-28 62-38Q27-49 27-63L27-100Z'
    const glass=path(foot,'#f8f7ec','#4d5649',1.68)
    const base=path('M-73-20L-68 93Q-67 116 0 117Q67 115 69 93L73-20Z',colour,shade,1.3)+oval(0,-20,73,17,colour,shade,1.1)
    const layer=oil?path('M-73-18L-71 32Q2 54 71 32L73-18Z',pith,shade,.97,.98)+oval(0,33,71,14,raw,shade,.7,.58)+
     oval(0,-20,73,17,pith,shade,1.12)+loop(17,i=>oval(jig(64),39+jig(12),rand()*2.4+.94,1.55,inner,shade,.66,.8)):''
    const lip=path('M-30-115L-28-91Q-3-80 28-91L30-115Z','#a38a5f',shade,1.1)+oval(0,-114,30,8,'#c8ac76',shade,1.1)+
     loop(9,i=>mark(`M${i*5.6-23} -108v15`,shade,.74,.61))+oval(0,-88,33,8,'#fffcf0',shade,.92,.8)
    return shadow(203,264,99,11)+group(201,141,0,1.11,1,glass+base+layer+lip+
      mark('M-21-71q2 29-40 39L-58 72',white,5.41,.81)+
      mark('M19-73Q16-49 62-31L61-5M-43-24Q-53 35-46 93M52 8L49 71',white,2.67,.51)+
      mark('M-61 93Q-7 122 60 98',light,1.21,.77))
  }
  function crystals(){
    const needles=shape==='晶'
    const item=(x,y,a,s)=>{
      const point=needles?61:24
      const d=`M-20-15L0-27L20-15V${point}L0 ${point+13}L-20 ${point}Z`
      return group(x,y,a,s*(needles?.27:1),s,
        path(d,colour,shade,1.5)+path(`M0-1L20-15V${point}L0 ${point+13}Z`,shade,shade,1.03,.3)+
        path('M-20-15L0-27L20-15L0-1Z',white,shade,1.21,.83)+
        mark(`M-15-10L-15 ${point-3}`,white,2,.81))
    }
    return shadow(198,221,126,12)+loop(needles?49:21,i=>{
      const u=rand(),h=i*2.399,r=Math.sqrt(u),y=r*sin(h)
      return item(200+r*cos(h)*126,143+y*72,needles?jig(125):jig(39),.51+.62*rand())
    })
  }

  function pumpkinSeed(){
    const kernel='M-7-99C17-90 59-30 52 31C50 68 29 91-5 91C-53 91-66 48-54-9C-43-56-17-92-7-99Z'
    const hull=emboss(kernel,0,0,61,103)+group(0,0,0,.86,.91,path(kernel,'none',shade,1.7,.52))+
      group(0,0,0,.9,.94,path(kernel,'none',light,2.8))+mark('M-8 -80L-6-62',shade,1.34)
    const bare=emboss(kernel,0,0,57,103,pith)+clip(kernel,loop(42,i=>
      mark(`M-6-99Q${f(jig(139))} 28 ${f(jig(70))} 98`,'#254934',.7,.26)))+
      mark('M-6-87Q-15 16-8 83',inner,2.1,.8)
    return shadow(202,230,135,9)+group(115,144,26,1.18,1,hull)+group(270,144,-31,1.02,.85,bare)
  }

  // Distinct whole ingredients, enlarged individually to show their outlines.
  function spiceSamples(){
    const pieces={
      fennel:()=>path('M-33 0 Q-31 -12 6 -10 Q32 -9 36 -1 Q24 12 -8 10 Q-32 8 -33 0Z','#acac59')+
        mark('M-29 0Q-2 -7 33 -1 M-28 3Q4 1 33 -1 M-24 6Q8 7 30 2','#5b5625',1.25)+
        mark('M-29 -3Q0 -12 29 -4 M-26 1Q-4 -4 29 0','#e5d38d',2),
      cumin:()=>path('M-36 -1Q-4 -17 33 -2L37 0Q-10 14 -36 -1Z','#b48950')+
        mark('M-31 -1Q1 -9 32 -1 M-32 0Q3 -3 31 -1 M-28 1Q0 5 31 0','#67462b')+
        mark('M-29 0Q-3 -5 32 -1 M-27 2Q-1 2 28 0','#f5ce88',1.3),
      fenugreek:()=>path('M-20 -4L-15 -19Q-12 -23 1 -20L21 -16Q27 -14 20 -2L13 16Q9 20 -17 12Q-22 9 -20 -4Z','#ca882e')+
        path('M-14 12L-6 -5Q-4 -12 10 -19 L3 -19Q-9 -17 -16 10Z','#825226','none')+
        mark('M-15 6L-18 -4 -13 -16 -2 -18M-6 11Q-5 1 7 -16','#f4c969',2.3)+stipple(10,0,6,12,16,.6),
      black:()=>path('M-7 -17L11 -9Q17 3 11 13L-10 14 -15 8Z','#272529')+
        mark('M-6 -13L4 6 -8 11M4 5L12 10','#635b51',1.45)+stipple(1,3,9,10,26,.86,'#887e70'),
      mustard:()=>oval(0,0,13,12,'#522f22')+oval(-2,-2,10,9,'#663c24','none')+
        mark('M-9 2Q-9 -10 2 -10','#ba7e49',1.4)+stipple(0,0,10,9,20,.9,'#b58358'),
      clove:()=>path('M-8 -26L-16 -40 -6 -37 9 -38 17 -41 7 -26 4 38Q-2 45 -5 37Z','#66381f')+
        oval(-1,-41,13,12,'#925832')+mark('M-4 -23L-1 29 M-12 -38L-2 -32 14 -37','#b17a51',2.4)+
        stipple(-1,-43,9,9,22,1.19,'#582f20'),
      cardamom:()=>path('M0 -47C40 -25 29 17 1 48C-28 29 -38 -21 0 -47Z','#969c54')+
        mark('M0 -44Q-18 -4 1 45M0 -44Q-35 0 1 45 M0 -44Q28 -1 1 45','#505b2b',1.4)+
        mark('M-1 -38Q-12 0 2 34M6 -37Q38 -4 5 35','#c9c98b',2.3)+stipple(1,-4,21,28,26,.66),
      quill:()=>path('M-22 -93L22 -90L25 87Q22 99 -2 100Q-26 99 -23 88Z','#a56336')+
        path('M-21 -91Q4 -104 23 -92Q4 -80 -21 -91Z','#552e1a')+
        loop(11,i=>mark(`M${-20+i*4} -84q${f(jig(5))} 70 ${f(jig(2))} 165`,i%2?'#e19b5e':'#65341c',1.16,.63))+
        oval(0,87,24,11,'#623219')+mark('M-21 86C-22 76 12 72 20 84S-16 99 -15 87S13 79 8 86L-3 88','#e6a35c',3.4),
      pepper:()=>path('M12 -80Q-27 -23 -26 27Q-25 71 -71 105Q-83 124 -27 101Q24 84 22 12L35 -49Q36 -76 12 -80Z','#a22e1b')+
        path('M14 -77L20 -103L27 -105L20 -78L33 -71L38 -54L13 -65L-4 -56L5 -72Z','#71743a')+
        mark('M5 -54Q-16 -26 -12 23L-18 58Q-29 85 -52 94 M7 -42Q1 -21 6 13 M25 -54Q8 44 16 47','#e57242',3)+
        mark('M1 -24L-8 0L-7 13 M-6 34Q-8 64 -28 77 M12 -47L13 -19','#672517',2),
      coriander:()=>oval(0,0,19,19,'#ba8f54')+
        loop(5,i=>mark(`M0 -19Q${(i-2)*16} 2 0 19`,'#744324',1.16))+
        mark('M3 -17Q26 -1 3 17M-3 -17Q-19 -2 -3 17','#e5c182',1.9)+oval(0,-17,3,2,'#633b20'),
      lentil:()=>oval(1,2,18,16,'#ba7223')+oval(0,0,17,15,'#eab449')+mark('M-13 0Q-11 -12 3 -12','#ffd77d',2.1)
    }
    const layout=shape==='五'?
      [['fennel',80,68,18],['fennel',120,104,-23],['fennel',54,109,39],['cumin',243,68,12],['cumin',315,66,-41],['cumin',272,109,26],
      ['black',85,195,30],['black',115,235,-42],['black',83,243,-15],['black',126,187,52],
      ['fenugreek',180,207,12],['fenugreek',223,230,-35],['fenugreek',215,174,50],
      ['mustard',285,192,8],['mustard',310,224,42],['mustard',329,192,-5],['mustard',290,251,26]] :
      shape==='饭'?[['quill',90,150,19],['quill',162,157,8],['clove',235,89,-14],['clove',316,93,39],['cardamom',250,212,26],['cardamom',327,206,-19]] :
      [['pepper',85,149,1],['coriander',164,70,-23],['coriander',221,58,42],['coriander',207,109,83],
       ['fenugreek',310,76,23],['fenugreek',283,125,-15],['fenugreek',345,138,26],['lentil',175,216,-6],
       ['lentil',222,186,30],['lentil',272,225,16],['lentil',329,217,6]]
    return layout.map(([kind,x,y,angle])=>group(x,y,angle,1,1,pieces[kind]())).join('')
  }

  function curculigo(){
    const outline='M0-93C39-94 65-29 63 14C60 64 33 92 1 92C-43 92-66 49-64 8C-60-45-33-93 0-93Z'
    const down=loop(thumbnail?24:135,i=>{
      const a=2*PI*rand(),d=i%3?1:rand()*.9
      const x=d*(63+sin(a)*8)*cos(a),y=92*d*sin(a)
      return mark(`M${f(x)} ${f(y)}q${f(2*cos(a))} 2 ${f(5*cos(a)+jig(3))} ${f(5+2*sin(a)+jig(1.2))}`,shade,.9,.64)
    })
    const fruit=emboss(outline,0,0,65,93)+mark('M-48-27Q-38-58-19-67',white,5,.77)+down
    const shown=loop(13,i=>{
      const angle=i*2.4,x=10*Math.sqrt(i)*cos(angle),y=17*Math.sqrt(i)*sin(angle)
      return group(x,y,20*i+36,1,1,oval(0,0,6.7,9.8,pith,ink,.75)+mark('M-3-5L-4-2',white,1.3,.63))
    })
    const section=path(outline,light,shade,1.45)+group(0,-1,0,.946,.956,path(outline,'#f3e8c8',shade,.75,.82))+stipple(0,0,52,80,85,.6)+shown
    return group(110,146,19,1.05,1.05,fruit)+group(282,156,-10,1,1,section)
  }

  // Alternate leaves and the wing visible just below each leaflet.
  function ichangLemon() {
    function bough(x,y,a,s) {
      const wing='M-2 -1Q-20 -17 -18 -27Q-17 -39 0 -33C17 -47 29 -26 2 -1Z'
      return group(x,y,a,s,s,
        group(0,-84,0,.53,.63,leaf(1,false,.81))+
        emboss(wing,1,-20,18,18)+mark('M0 2L0-39',light,1.55)+
        mark('M-2 -34Q0-33 3-34',ink,1.6))
    }
    const skin=ring(244,191,78,79,106,(_,a)=>.013*sin(8*a)+jig(.009)+.088*Math.pow(Math.max(0,sin(a)),88))
    return bough(154,93,-52,.9)+
      mark('M63 195Q140 78 217 83','#52452a',6)+
      mark('M64 193Q140 75 217 81','#ad9a6b',2.2)+
      bough(115,129,-151,.85)+bough(194,83,-37,.56)+bough(217,83,78,1.05)+
      mark('M211 83Q235 89 241 119','#544826',5)+
      mark('M211 82Q235 88 241 119','#8c8c4e',2)+
      shadow(248,276,59,7)+emboss(skin,244,192,79,79,pith)+
      clip(skin,stipple(244,191,78,79,370,1.4,'#896532')+
        stipple(229,174,66,56,135,1.3,white))+
      path('M225 119L233 113L232 108L240 110L247 106L250 111L259 116L247 116L243 122L236 116Z',colour)
  }
  const table=[
    ['鲜','舟',boatFruit],
    ['株','檬',ichangLemon],
    ['鲜','茅',curculigo],
    ['源','五饭汤',spiceSamples],
    ['部','瓜',pumpkinSeed],
    ['制','酱丁浆拌馅油汁膏酪',relish],['粉干制','碟撒杂散',mixedSpice],['制','瓶层',bottle],['制粉干','盐晶',crystals],
    ['籽','列',seedRows],['部核','聚',pandan],['籽','瓣',mintNutlets],
    ['芽','接',budGraft],['籽','羽',feathery],['籽','双',wingedPair],['籽','室',fiveChambers],['源','酵',yeast],
    ['芽','丛篾',slips],['芽','扦肥蔓压狭',cutting],['芽','茎插',budRoot],['籽','衣',whiteAril],
    ['鲜干','扇',pleurotus],
    ['干','蚝',driedOyster],['芽','姜',rhizomeBud],['芽','球',cormlets],['鲜','灵',lacquerCap],['鲜','块',sclerotium],['孢','游',motile],['孢','透',clearSpores],
    ['源','纹斑',scutes],['叶鲜','箭',arrowLeaf],['果','盖',stigmaDisc],['花部','苞',headBracts],['花','纽',tuft],
    ['鲜果干','杨',starfruit],['鲜干籽','榴',arils],['鲜干部','菌',gills],['芽','苗',seedlings],
    ['壳鲜','蚝壳',aperture],['叶鲜','肾',nerve],['果','轮',seedSplit],
    ['果','约',capsuleWithSeeds], ['叶鲜','心',heartLeaf], ['果','翅',shield], ['部鲜干','洛',roselle],
    ['部鲜','衣网',mace], ['果','龙',dipterocarp], ['籽','瓣裂',cotyledons],
    ['鲜叶干株','羽苜芥',sprigs], ['干鲜花部','盏耳',earSpice], ['果鲜','绒',milky],
    ['干鲜果','棒',pepperSpike], ['鲜','空柄',petioles],
    ['芽','胎',mangrove], ['鲜干制源','脂泪',resin], ['籽果','螺',tailseed], ['籽果','松',pineSeed], ['株','二三轮',woody],
    ['鲜果','可',cacao],
    ['鲜干果部','香',curedPod],['干鲜果部','尾冠',spines],
    ['鲜果干部','辣铃椒',pepper],['干','卷',quills],['鲜干花果','塔',cone],
    ['鲜干叶株','三双',midrib],['鲜干叶','针剑',fragrant],['籽干果','纬',ribbedSphere],
    ['鲜干制','环',rings],
    ['籽','伞',plumed],['鲜','麟',scales],['鲜花','柱',styles],
    ['干鲜部源','梭纺',pointedRoots], ['芽','鳞',sprout],
    ['芽','麦',malt], ['鲜干部源','鳞葱',bulb], ['鲜干源','藻裙',tangles],
    ['叶鲜','荷',lotus], ['籽部','胚',germ], ['干鲜果','桑',flowerHead],
    ['籽孢','尘孢',spores],
    ['干','棱粒',grains], ['鲜干制', '卵球豌仁沟咖扁角',grains], ['籽核', '卵滴扁豆豌菱角三仁线粒节镰棱盘芒翼糙皱球圆翅网沟咖', grains],
    ['粉', '堆粗', powder], ['叶鲜干株部', '叶齿柳', leaves], ['叶', '圆',leaves],
    ['干鲜部制', '根片',slices], ['鲜干部源', '薯歧须',root],
    ['鲜干部', '姜',ginger], ['干部鲜', '节茎',stem], ['干鲜部', '桂',bark],
    ['干鲜制部壳', '碎切',chips], ['鲜干果部', '柑仁桃长椭圆梨核红萼扁',fruit],
    ['干鲜果部制', '穗珠瓣',berries], ['干鲜花部', '丁',clove],
    ['干鲜果部', '星',star], ['干鲜果部壳', '条豆',pods], ['干鲜果部', '荚囊刺',capsule],
    ['干鲜花部', '菊桂梅莲钟玫百',blossom], ['干鲜花部芽制', '蕾管',buds],
    ['干鲜制部', '丝带',strand], ['干鲜制壳部', '皮',peel], ['干制部', '块',block],
    ['制源部鲜', '液',liquid]
  ]
  const render=table.find(([roles,forms])=>roles.includes(item.role)&&forms.includes(shape))?.[2]
  if(!render)throw Error('未知绘图组合 '+item.role+item.shape)
  const picture=render()
  return `<defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${picture}</g>`
}
