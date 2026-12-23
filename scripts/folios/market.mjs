// Cutaway studies based on the cited recipes and sample ingredient lists.
// The drawings illustrate textures and ingredient placement, not measured
// proportions, species identification, package appearance or nutrition.
// node scripts/folios/market.mjs [directory] [plate names ...]
import { sin, cos, PI, round, repeat, random, choose, paint, dot, move,
  wash, clip, ink, common, shadow, speckle, hatch, render } from './studio.mjs'

common.push(
  wash('yolk','fff2b6 fcd663 f4b533 d88217 b9590c',true),
  wash('curd','ffffe9 faf2d7 e5d6ab c4ac80 9d825b',true),
  wash('sea','fffef4 f1e9cf d7cbaf ada082 877359',true),
  wash('soySheet','ffe4a0 e6b24f d18727 a25316 854016',true),
  wash('veal','eca287 b7684b 794034 602929',true),
  wash('clam','efe8cf c8ba9d 95947e 706c57 494239',true),
  wash('roe','fff5a6 f7a32e d45519 983407',true),
  wash('peach','ffdcc5 fcb798 e8855c c0644b 914734',true),
  wash('pea','d7de86 a7b451 84933e 435531',true),
  wash('tender','fffbea f3d8c5 d5ad95 b57f67 87553e',true),
  wash('palm','eeebc1 b6ac60 897934 4e4c2d',true),
  wash('peel','919258 576632 344320 332c16',true),
  wash('crust','ffd688 eeab55 d97f31 a65017 6c381d',true),
  wash('soup','dfaf62 b97632 8c4d20 672a15',true),
  wash('azure','f8faf4 eef0e9 b8c8c0 91aba5 677872',true))
const fine = '#8c683e'
function texture(layer,d,swatches,m=660,size=2.6,tone=fine) {
  return clip(layer,d,hatch(135,-220,-230,480,570,-34,tone) +
    speckle(m,0,0,296,209,swatches,size,.6))
}
const fried=['#fffbd2','#f9c657','#9e470d','#733707']
const dry=['#fbf2d6','#fff','#b2a290','#6c502c']
const white=['#fffadd','#ffeac2','#b9ac86','#8a6f41']
const pat = (d,c,w=1.4,a=.68)=>paint(d,'none',c,w,a)
function morsels(n,w,h,ingredients) {
  return repeat(n,()=>{
    const x=random()*w-w/2, y=random()*h-h/2
    const spec=choose(ingredients),r=10+random()*18
    const filling=spec==='roe' ? dot(0,0,8,7,'roe')+dot(-2,-2,2,1.5,'#fff6c1',.85):
      paint('M-10 -6 Q-5 -10 4 -7 L11 -2 Q12 4 7 8 L-8 6 Z',spec,'#6b4124',.63,.93)+pat('M-8 -4 L2 -6','#fff7de',1,.82)
    return move(x,y,random()*360,filling,spec==='roe'?1:r/17,spec==='roe'?1:r/23)
  })
}
// B1066-1071. Show one wrapper as a folded crescent and a second
// one in section. Folds in egg and rolled fish skins are different.
function dumpling(id,skin,core,fillers){
  const egg=skin==='yolk',fan=skin==='sea'
  const edge='M-202 25 Q-184 -76 -75 -122 Q2 -166 106 -113 Q178 -68 195 26 Q209 45 196 62 Q205 79 177 92 C61 136 -112 121 -187 80 Q-220 72 -202 25Z'
  const body='M-188 29 Q-133 -87 -6 -93 Q139 -80 187 28 Q202 69 175 78 C67 102 -102 101 -170 68 Q-200 61 -188 29Z'
  const pleats=repeat(15,i=>{
    const a=i*PI/15+.075,x=181*cos(a),y=48-170*sin(a)
    return move(x,y,87-a/PI*180,
      paint('M-10 -10 Q-18 9 -8 35 L12 38 Q2 12 10 -10 Z',skin,fine,1.1,.78)+pat('M-6 -8 Q-14 14 -6 29','#fffcdf',3),1,fan?1.29:1)
  })
  const whole=paint(edge,skin,fine,1.9)+texture('dough',edge,egg?fried:dry,920,2.7)+
    (egg?pat('M-189 21 Q-77 -232 111 -100 Q175 -52 186 22',fine,3):pleats)+
    paint(body,skin,fine,1.5)+texture('dumpling',body,egg?fried:dry,1620,2.45)+
    clip('doughlit',body,dot(4,15,130,64,core,.23,-3)+dot(-46,-52,64,10,'#fffde6',.43,-13)+
      repeat(8,i=>pat('M'+(-190+54*i)+' -108 q-18 53 -4 80','#fbebcf',4,.48)))+
    pat('M-181 57 Q-47 111 180 70',fine,2)
  const slice='M-159 44 C-142 -43 -107 -110 -6 -118 Q122 -120 156 36 Q173 67 139 75 C89 100 -85 108 -138 71 Q-169 63 -159 44 Z'
  const oval='M-137 42 C-111 -43 -87 -97 -5 -101 Q114 -92 136 41 Q140 64 109 64 Q-27 99 -126 54 Z'
  const side='M-157 41 Q-197 -89 -95 -168 Q29 -239 136 -30 L122 2Z'
  const half=paint(side,skin,fine,1.5)+texture('back',side,egg?fried:dry)+
    repeat(4,i=>pat('M'+(-119+i*38)+' -150 q46 20 49 75',fine,2,.46))+
    paint(slice,skin,ink,2)+texture('cut',slice,white)+paint(oval,core,ink,1.5)+
    clip('stuff',oval,morsels(186,284,182,fillers)+hatch(129,-196,-164,360,350,40)+speckle(820,0,-18,148,97,dry,1.7,.51))+
    pat('M-131 58 Q-27 88 54 78','#fff6c4',3)
  return shadow(312,330,222,59)+move(304,224,-10,whole,1.11)+shadow(594,425,181,48)+move(591,339,6,half,1.07)
}
// B1062-1064 and B1072. The open edge is rotated toward the reader.
function roll(skin,inside,fillers){
  const rough=skin==='soySheet', sw=rough?fried:white
  const flank='M-202 -83 Q-66 -109 191 -97 Q255 -82 260 11 Q263 91 195 105 Q-37 118 -196 99 Q-261 49 -251 -7 Q-245 -61 -202 -83Z'
  const outside=paint(flank,skin,fine,1.8)+texture('outer',flank,sw,4100,3.1)+
    clip('wrap',flank,
      repeat(rough?65:17,()=>{
        const x=random()*610-305,y=random()*200-100
        return move(x,y,random()*16-8,pat('M-29 -8 Q-8 8 21 1 L55 -3',choose(['#874612','#fff3c0','#d5a676']),random()*3+.45,.44))
      })+dot(-25,-65,195,14,'#fffce1',.26,0))+
    pat('M-236 44 Q-107 39 -64 26 C13 10 132 51 230 30',fine,2)+
    pat('M-228 38 Q-113 36 -64 23 C48 11 111 42 239 24','#fff1cf',4,.62)
  const end='M-106 -7 Q-113 -65 -63 -93 Q-27 -115 34 -100 Q97 -96 108 -14 Q103 78 44 98 Q-26 122 -85 64 Q-105 39 -106 -7Z'
  const cut='M-89 -10 C-95 -113 70 -127 88 -18 Q112 71 21 85 Q-78 99 -89 -10Z'
  const lip='M6 -104 L176 -116 Q258 -103 261 2 T214 86 L19 105 Q84 12 6 -104Z'
  const half=paint(lip,skin,fine,1.6)+texture('edge',lip,sw,2320,3)+
    pat('M1 29 Q94 45 157 23 T251 14',fine,2)+
    paint(end,skin,ink,1.7)+texture('tip',end,sw)+
    paint(cut,inside,fine,1.2)+clip('facing',cut,
      morsels(fillers[0]==='roe'?172:92,184,178,fillers)+hatch(88,-150,-140,272,232,31)+speckle(670,0,-5,99,87,sw,1.5,.58))+
    pat('M-88 -19 Q-74 -104 12 -91 Q90 -89 93 -13','#ffefd2',2.9)
  return shadow(346,313,270,50)+move(359,197,-12,outside)+shadow(565,422,206,44)+move(489,349,-14,half,1.03)
}

// B1056–1060. Texture-first illustrations. The crust is only included
// when the record actually describes an outer coating.
function cake(skin,center,contents,roundPatty=false){
  const crumb=skin==='crust', sw=crumb?fried:dry
  const base=roundPatty?'M-203 -8 Q-198 -136 -9 -147 Q190 -151 200 -26 Q217 73 123 121 C51 153 -196 151 -203 -8Z':
    'M-210 -104 Q-206 -135 -146 -138 L168 -127 Q216 -123 213 -73 L190 80 Q185 128 92 118 L-163 100 Q-234 98 -225 20 Z'
  const whole=move(0,39,0,paint(base,skin,fine,2))+
    clip('rimBack',base,texture('low',base,sw,620,2))+
    move(0,39,0,texture('rim',base,sw,3600,3.7))+
    paint(base,skin,fine,2)+texture('crumb',base,sw,4020,3.7)+
    clip('crumbs',base, repeat(crumb?760:83,()=>{
      const hue=crumb?choose(fried):choose(contents)
      return move(446*random()-223,286*random()-143,random()*360,
        paint('M-5 -4 L5 -2 6 2 -3 5Z',hue,'#a46a37',.76,crumb?.6:.45)+pat('M-3 -2 L2 -2','#fff9df',1),
        .45+random()*1.5)
    }))
  const slice='M-200 -43 L143 -66 Q175 -65 179 -33 L169 29 Q166 47 143 47 L-182 61 Q-217 51 -214 20 L-219 -21 Q-218 -41 -200 -43Z'
  const inn='M-191 -29 L139 -51 Q166 -55 163 -32 L157 26 Q158 33 139 34 L-174 49 Q-205 48 -200 26 L-206 -16 Q-203 -27 -191 -29Z'
  const top=roundPatty?'M-212 -30 Q-168 -193 77 -167 Q213 -147 181 -17 L112 -25Z':
    'M-213 -33 L-154 -148 Q-137 -173 -95 -167 L180 -161 Q224 -160 208 -112 L174 -10Z'
  const inside=paint(top,skin,fine,2)+texture('half',top,sw,3880,3.9)+
    paint(slice,skin,fine,1.6)+paint(inn,center,fine,1.4)+
    clip('shape',inn,morsels(126,416,110,contents)+hatch(167,-252,-244,520,510,22)+
      speckle(1903,-10,2,239,82,dry,1.6,.62))+pat(inn,'#fffae3',1.6,.88)
  return shadow(293,348,203,59)+move(302,207,-9,whole)+
    shadow(560,425,227,43)+move(579,366,7,inside,1.04)
}

// A translucent cup, some separated raw material, and a few whole grains.
function riceCup(){
  const vessel='M-132 -146 Q-14 -118 132 -146 L105 120 Q100 158 0 162 Q-97 158 -104 123 Z'
  const fill='M-125 -111 Q0 -142 124 -111 L100 116 Q89 145 0 149 Q-95 142 -98 120 Z'
  const cup=paint(vessel,'azure','#57675b',2,.43)+paint(fill,'rice','#a08e71',1.6)+texture('glass',fill,white,760,1.7)+
    clip('side',vessel,pat('M-108 -147 L-80 146','#fff',12,.59)+pat('M109 -147 L82 154','#fff',7,.5)+
      pat('M-100 122 Q-20 172 105 119','#92845d',2,.57))+
    dot(0,-110,124,32,'#fff4d5')+
    repeat(73,i=>dot(119*cos(i),-109+28*sin(i),1+random()*2,.7+random(),'#b69268',.42))+
    dot(0,-143,132,34,'#a3aa9a',.18)+pat('M-132 -146 A132 34 0 1 1 132 -146 A132 34 0 1 1 -132 -146','#6d7163',1.5)+pat('M-128 -146 A128 31 0 0 0 126 -150','#fff',4)
  const grains=repeat(105,()=>{
    const a=random()*PI*2, r=Math.sqrt(random())
    return move(524+162*cos(a)*r,386+58*sin(a)*r,random()*180,
      dot(2,4,11,4,ink,.28)+dot(0,0,12,4.8,'sugar')+pat('M-8 -1Q-2 -4 7 -1','#fff',1.5))
  })
  const nuts=repeat(12,i=>move(536+52*(i%4)+8*random(),248+42*(i/4|0)+9*random(),-82+149*random(),
    shadow(0,18,26,8)+paint('M-31 1 C-31 -21 -14 -21 -5 -16 C14 -27 33 -9 28 6 C25 20 13 23 -2 17 Q-28 25 -31 1Z','peach',fine)+
    pat('M-24 4C-13 -2 0 9 16 1','#994d2e',1.2)+pat('M-23 -5Q-21 -9 -14 -12','#fee6ba',4)))
  return shadow(314,412,142,45)+move(308,259,0,cup,1.08)+grains+nuts+speckle(47,619,384,89,42,['#8b5125','#6d4623'],2,.82)
}
function pickledSlices(){
  const slice=(x,y,a,n,w)=>{
    const p='M-93 5 Q-94 -39 -53 -62 Q-8 -86 36 -69 Q82 -54 92 -9 Q93 34 54 58 Q6 81 -48 61 Q-91 45 -93 5Z'
    return move(x,y,a,shadow(0,36,88,49)+move(2,24,0,paint(p,'peel',ink,2))+
      move(2,23,0,texture('rind'+n,p,['#eee881','#664326','#523f1d'],394,3))+
      paint(p,'peel',ink,1.9)+move(0,0,0,paint(p,'palm',ink),.91)+
      clip('cuke'+n,p,repeat(47,i=>move(0,0,i/47*360,pat('M-8 -80 Q-2 -58 3 -31','#614a1e',1,.49)))+
        speckle(582,0,0,96,77,['#d3bd65','#745920','#f3d368'],1.3,.65))+
      repeat(3,i=>move(0,0,120*i+10,dot(1,-21,23,28,'soup',.46)+
        repeat(5,j=>dot(-18+j*9,-29+7*cos(j*1.7),4,9,'#ddc883',.95,(j-2)*17))))+
      pat('M-73 -15 Q-49 -70 5 -58','#fcf1b1',3.5,.81),w)
  }
  return shadow(410,377,291,92)+slice(358,172,-21,0,1.37)+slice(537,169,18,1,1.33)+
    slice(238,291,-15,2,1.52)+slice(585,294,-6,3,1.5)+slice(411,332,9,4,1.52)
}
const plates={
  pancake:()=>roll('curd','roast',['rice','crust','roast','anko','curd']),
  riceCup, pickledSlices,
  cuttleSteak:()=>cake('crust','curd',['curd','rice','sea','curd','sugar']),
  tunaPatty:()=>cake('tender','peach',['tender','curd','peach','peach']),
  prawnCake:()=>cake('crust','curd',['peach','peach','pea','sea','curd'],true),
  scallop:()=>cake('curd','sea',['sea','curd','sugar','tender'],true),
  cuttleChunk:()=>cake('sea','curd',['sugar','curd','sugar']),
  oysterRoll:()=>roll('soySheet','clam',['pea','clam','clam','curd','pea']),
  fishRoll:()=>roll('crust','curd',['sea','curd','sugar']),
  prawnRoll:()=>roll('soySheet','tender',['pea','peach','peach','curd','roe','sea']),
  eggFold:()=>dumpling('egg','yolk','veal',['tender','veal','peach','veal']),
  fishFold:()=>roll('curd','tender',['tender','veal','peach']),
  cuttleFold:()=>dumpling('ink','curd','sea',['sea','clam','sugar','sea']),
  mushroom:()=>dumpling('cap','sea','tender',['veal','roast','tender','tender','curd']),
  snail:()=>dumpling('snail','curd','clam',['clam','clam','tender','sea']),
  yanRoll:()=>roll('tender','veal',['tender','veal','veal']),
  roeRoll:()=>roll('sea','roe',['roe','roe','roe','roe','tender']),
}
await render('vmarket',plates)
