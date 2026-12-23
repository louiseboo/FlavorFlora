// Original food studies for the atlas. Read the shape, ingredients and
// sources on the named folios. No scale or photographic provenance implied.
// Regenerate with node scripts/folios/pastry.mjs [output directory].
import { sin, cos, PI, round, repeat, random, choose, paint, dot, move, wash, clip, ink, common, shadow, speckle, hatch, render } from './studio.mjs'

// A cut face with a narrow, uneven ring of dough and granules of bean paste.
function cut(id, outside, filling, size, edge='rice', center='anko') {
  return paint(outside,edge,'#7e693b',1.4)+
    paint(filling,center,'#643827',1.1)+
    clip(id,filling,
      hatch(74,-105,-125,215,295,23,'#3b1715')+
      speckle(1230,0,0,size,size*.88,['#471615','#edb9a0','#ffd6b7','#492023'],1.6,.46))+
    paint(filling,'none','#51211b',1.2,.7)
}
// B785. A pinched oval dusted with roasted green soy flour. A second piece
// is opened to show rice dough around adzuki, not a green filling.
function uguisu() {
  const outer='M-226 9Q-218 -6 -179 -24C-121 -101 -60 -120 26 -117Q122 -114 191 -46L229 -24Q252 -8 217 10C169 64 146 75 95 94C17 119 -62 110 -123 87Q-175 70 -205 32Q-226 19 -226 9Z'
  const fine=['#6b6528','#938245','#f8efb2','#ffffcb','#625c1b']
  const whole = paint(outer,'soy','#737631',1.6)+clip('whole',outer,
    hatch(175,-167,21,340,165,-17,'#696125')+
    speckle(6700,0,0,248,139,fine,1.84,.64)+
    paint('M-213 13Q-148 -36 -137 -55 M148 -31Q188 -4 230 -15','none','#876e29',2,.45))
  const skin='M-136 -6Q-133 -73 -69 -107C-2 -138 99 -111 154 -66Q194 -23 174 23Q152 81 70 96L-15 111Z'
  const end='M-126 -39Q-93 -104 -7 -98C73 -92 107 -28 100 26Q100 79 33 101C-60 124 -135 77 -137 15Q-139 -16 -126 -39Z'
  const core='M-103 -23C-89 -67 -44 -78 -9 -74Q35 -69 59 -40L74 -10Q85 27 66 50C39 84 -60 106 -103 43Q-121 6 -103 -23Z'
  const piece=paint(skin,'soy','#74732a',1.4)+clip('skin',skin,speckle(3900,37,-12,178,139,fine,1.6,.56))+
    cut('crumb',end,core,133)+
    paint('M-132 40C-105 132 140 155 179 -7','none','#6b6528',2,.25)
  return shadow(322,308,233,38)+shadow(607,389,180,42)+
    speckle(1890,416,360,341,90,fine,1.7,.63)+
    move(313,211,-8,whole)+move(589,304,7,piece)
}

// B788. Candied adzuki layered around a filling. The glossy coat holds the
// beans together. The section shows one mochi-centred interpretation.
function sweetBean() {
  const outline='M-29 -3 C-27 -21 -9 -22 1 -17C18 -24 31 -12 30 1Q28 24 -4 21C-20 20 -31 12 -29 -3Z'
  return paint(outline,'bean','#40181c',1.3)+
    paint('M-22 -8Q-17 -16 -5 -13 M-26 2Q-24 8 -21 10','none','#ffe6ce',2.75,.65)+
    paint('M21 -7Q29 7 15 13','none','#f6c0a4',.84,.52)+
    dot(-16,-11,4,1.6,'#fff4ca',.67,-28)+
    (random()<.48 ? paint('M-9 -14Q-1 -10 8 -13','none','#fdc99a',2,.77):'')+
    speckle(13,0,1,24,14,['#551613','#ffdfb4'],1.14,.4)
}
function kanoko() {
  const rim='M-149 27Q-163 -68 -84 -120C-21 -159 80 -139 121 -74Q172 -6 140 64Q112 128 5 130Q-117 132 -149 27Z'
  let beans=''
  for (const [y,n] of [[-129,2],[-105,4],[-69,5],[-31,6],[11,6],[52,5],[87,4],[117,2]]) {
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)*.5)*(n===5?56:50)
      beans+=move(x+5*random(),y+random()*14,-30+random()*59,sweetBean(),
        1+random()*.14, .93+random()*.28)
    }
  }
  const ring=repeat(16,i=>{
    const a=(i/16)*PI*2
    return move(154*cos(a),133*sin(a),i*22.5+75+random()*31,sweetBean(),.96,.9)
  })
  const center='M-75 -8C-73 -54 -30 -66 8 -65Q58 -63 70 -15C85 48 39 62 -15 60Q-84 59 -75 -8Z'
  const part=paint(rim,'anko',ink,2)+clip('fill',rim,
    speckle(1970,0,0,157,157,['#39181c','#e7a98e','#ffcfbb'],2,.38)+hatch(90,-156,-167,312,353,-32))+
    ring+paint(center,'rice','#4d2222',1.6)+
    clip('soft',center,speckle(430,0,0,82,80,['#a59173','#fffef1'],.9,.3))
  return shadow(266,373,183,46)+shadow(596,401,163,39)+
    move(259,233,2,paint(rim,'bean',ink,2)+beans,1.13)+move(601,275,-4,part,.92)
}
// B805. Thin tea-flavoured dough browned on the top and bottom.
// The finish retains a few intact sencha leaves.
function sencha() {
  return paint('M-49 0Q-17 -4 1 -3T53 -8C30 -1 23 -2 0 2Q-12 4 -49 0Z','#26391a','#263319',1)+
    paint('M-36 0Q-19 -3 -1 0T38 -5','none','#b8ad5e',1.1,.7)
}
function chatsu() {
  const side='M-193 -10C-192 -61 -113 -85 3 -85C139 -85 198 -37 192 0L191 24C178 81 101 101 1 100C-116 99 -186 62 -193 25Z'
  const top='M-178 -31C-145 -102 113 -114 170 -46C202 -13 170 41 88 58C-28 83 -207 49 -178 -31Z'
  const disk=(id)=> paint(side,'tea','#66542b',2)+
    clip(id+'side',side,speckle(1946,0,15,211,104,['#463822','#d4d16a','#f9dc80'],1.5,.57)+hatch(136,-203,2,408,145,6))+
    paint(top,'roast','#764320',1.35)+
    clip(id+'roast',top,speckle(4600,0,-10,186,85,['#68320e','#7c4619','#ebc86e','#feea95'],1.73,.65))+
    move(15,-13,-9,sencha())+move(-28,-30,19,sencha(),.83)+move(-12,8,-35,sencha(),.52)
  const body='M-185 15C-185 -36 -90 -111 38 -95Q170 -82 180 9L167 39Q10 100 -185 49Z'
  const face='M-182 13Q-180 -29 -103 -33Q8 -41 119 -29Q201 -11 168 40Q148 65 67 63L-128 61Q-185 55 -182 13Z'
  const paste='M-154 17Q-154 -7 -92 -9C-40 -13 134 -19 149 10Q164 34 101 39L-101 40Q-156 43 -154 17Z'
  const half=paint(body,'roast',ink,1.3)+clip('brown',body,speckle(2366,0,-35,201,85,['#6b3716','#ffda8e'],2,.53))+
    move(-14,-55,-12,sencha(),.79)+move(-26,-67,27,sencha(),.55)+
    cut('paste',face,paste,183,'tea')+
    speckle(21,0,16,138,20,['#f9e3b4','#391d1b'],2.2,.9)+
    paint('M-163 53Q-81 69 129 57','none','#8c4b21',4)
  return shadow(294,304,210,48)+shadow(563,401,216,35)+
    move(292,208,-6,disk('cake'),1.15)+move(566,342,6,half,1.09)
}

// B815, B817. A thin, pale shell for Beipu root-filled pastries. The open
// side shows the colour of plain taro or sweet potato paste, not a brand.
function beipu(taro) {
  const caseD='M-195 -3Q-198 -72 -73 -99C35 -119 179 -89 192 -23L195 6Q202 73 55 101Q-72 115 -163 69Q-196 48 -195 -3Z'
  const topD='M-182 -24C-172 -96 40 -128 135 -79C191 -49 207 -16 142 21Q57 62 -75 45Q-180 29 -182 -24Z'
  const pale=['#cba984','#fcefcd','#b08851','#f9e6c9']
  const outer=paint(caseD,'rice','#987348',1.7)+
    clip('side',caseD,speckle(1900,0,21,209,114,pale,2,.62)+hatch(166,-179,23,347,98,-8,'#b57d4f'))+
    paint(topD,'sugar','#d6b789',1.4)+
    clip('topD',topD,speckle(3022,0,-14,205,103,pale,1.55,.59))+
    repeat(5,i=>{
      const x=(i-2)*26,y=-12+10*sin(i*1.6)
      return dot(x,y,2.5,1.2,'#927146',.77)+dot(x-1,y+2,3,.9,'#fffced')
    })+
    repeat(28,()=>{const x=random()*287-150,y=random()*27+52*cos(x/100)
      return paint(`M${x} ${y}q7 4 21 0`,'none','#fef7e1',1.8,.67)})
  const filling='M-171 3C-163 -12 -109 -14 -29 -17Q82 -18 137 -14Q176 -13 174 11C174 34 156 46 109 46L-129 51C-171 50 -181 34 -171 3Z'
  const middle=taro?['#93715e','#775245','#f5e0ca','#f3dbba']:['#8f5510','#b86a14','#fff1a5','#edaa43']
  const section=paint('M-197 21Q-199 -66 -49 -92Q138 -118 194 -15L198 20Z','rice','#a98654',1.6)+
    paint('M-199 17Q-193 -27 -150 -31L152 -42Q200 -36 198 20Q190 56 125 62L-130 68Q-196 70 -199 17Z','sugar','#986938',1.4)+
    paint(filling,taro?'#bd998a':'#de9c3f',taro?'#8c696a':'#a36b23',1.2)+
    clip('cross',filling,hatch(210,-235,-74,485,204,13,'#6e442a')+
      speckle(4282,0,12,227,59,middle,1.92,.69))+
    paint('M-170 54Q-135 66 17 58M83 54L158 51','none','#d2b485',1.6)
  return shadow(278,335,235,41)+shadow(552,405,223,35)+move(282,222,-7,outer,1.16)+
    move(553,333,6,section,1.12)+speckle(85,444,426,223,35,pale,2.36,.84)
}
const taro = () => beipu(true)
const yam = () => beipu(false)

// B824. A narrow rice-flour tea confection pressed in an eye-shaped mould.
function phoenix() {
  const body='M-169 -14C-42 -94 30 -102 167 -18L167 24Q-1 122 -169 28Z'
  const top='M-169 -14Q-56 -98 28 -73Q91 -60 167 -18Q35 58 -38 39Q-120 18 -169 -14Z'
  const flour=['#c1ab85','#e1d5b2','#fffefc','#bfa688']
  function biscuit(n) {
    return paint(body,'rice','#a18b69',1.4)+
      clip('side'+n,body,speckle(2848,0,11,169,102,flour,2.15,.48)+
        hatch(175,-170,7,340,100,-1,'#a49372'))+
      paint(top,'sugar','#b8a883',1.6)+
      clip('top'+n,top,speckle(1771,0,-11,172,71,flour,1.64,.35))+
      paint('M-145 -14 Q-9 -108 140 -18 M-134 -3 Q-5 70 142 -20','none','#fffef0',1.75,.95)
  }
  return shadow(255,265,147,43)+shadow(514,249,159,33)+shadow(473,418,177,38)+
    move(534,173,11,biscuit(0))+
    move(256,210,-19,biscuit(1),1.03)+
    move(463,344,4,biscuit(2),1.17)+speckle(112,542,419,135,35,flour,1.9,.9)
}

// B823. Lamination seen from the end, with a sliced roll to the right.
function radish() {
  const roll='M-192 14Q-198 -34 -153 -73Q-109 -111 -26 -110Q167 -110 195 -2C208 58 127 102 12 110Q-144 122 -192 14Z'
  const shell='M-155 8Q-141 -98 31 -121Q193 -119 172 -9Q150 80 -27 91Q-154 82 -155 8Z'
  const opening='M-150 13Q-137 -53 -36 -70Q86 -89 126 -36Q156 15 75 66Q-37 109 -126 65Z'
  const core='M-122 8Q-102 -29 -37 -41Q60 -64 95 -17Q121 29 19 53Q-44 71 -105 45Q-124 35 -122 8Z'
  const swirl = repeat(26,i=>{
    const r=1-i/27
    return move(i*.3,-32+r*29,0,
      paint(roll,'none',i%2===0?'#ffebb5':'#9c5928',2.6/r,.74),r,r*.93)
  })
  const skin=paint(roll,'roast','#96592d',2)+
    clip('outer',roll,swirl+speckle(3481,0,0,221,129,['#ffa955','#ffeeaf','#732e13'],1.6,.74))
  const strips=repeat(115,()=>{
    const x=212*random()-106,y=102*random()-48
    return move(x,y,47*random()-27,
      paint('M-46 3C-36 -14 -19 10 -6 0T39 -3L39 2Q31 -4 -6 6T-46 7Z',
      choose(['#a8683c','#6e7837','#f8dcac','#fff6ce','#fff2c6','#e0bc7e']),'#967449',.6))
  })
  const half=paint(shell,'roast',ink,1.95)+clip('wrap',shell,
    repeat(16,i=>move(i*4,-i*3,0,paint(opening,'none',i%2?'#fce8a9':'#9f6328',2,.77))))+
    paint(opening,'rice','#a66a3a',1.6)+
    repeat(7,i=>move(0,0,0,paint(opening,'none',i%2?'#ffefc9':'#a9763b',1.05,.68),1-i*.025))+
    paint(core,'#966c42',ink,1)+clip('cut',core,strips)
  return shadow(275,329,202,34)+shadow(568,393,162,26)+
    move(282,222,-11,skin,1.12)+move(590,321,5,half,1.15)
}

// B829. Wrapper around a translucent water-chestnut filling. This is a
// diagram of one wrapped version, not an identification of a packaged sample.
function waterroll() {
  const unit=(key,open)=>{
    const base='M-185 -32Q-173 -56 -134 -52L147 -57Q196 -54 185 -14L158 33Q141 52 113 51L-145 57Q-192 51 -185 -32Z'
    const parts=paint(base,'roast','#7c4522',1.7)+
      clip(key,base,speckle(1629,0,0,230,67,['#8c4212','#ffedbe','#fac557','#f9e8a1'],1.72,.63)+
      paint('M-166 54Q-19 47 98 -36 M-160 -45L-71 42','none','#894915',1.42,.7)+
      paint('M-165 55Q-19 48 98 -35 M-156 -46L-68 42','none','#f3c882',2,.62))
    if(!open)return parts
    const end='M-175 -44Q-121 -73 -80 -28L-82 17Q-115 66 -163 55Q-197 32 -175 -44Z'
    return parts+paint(end,'rice','#78411f',2.5)+move(-127,4,-8,
      dot(0,0,39,42,'#cfaf79')+speckle(85,0,0,36,36,['#ffeea7','#915f2a'],1.7)+
      repeat(10,i=>dot(22*cos(i*2.4),26*sin(i*2.4),9,5.5,'#fbf1ce',.95,i*37)))
  }
  return shadow(295,260,196,37)+shadow(525,401,182,38)+
    move(296,172,-13,unit('whole',false),1.18)+move(548,330,8,unit('part',true),1.19)
}

// Pressed rice flour with fragments of shiso. A shallow cherry-blossom
// impression is one regional variation, not a mould used by every maker.
function shiogama(){
  const crown='M-166 -31L116 -74Q127 -75 134 -68L180 10Q184 18 175 20L-109 68Q-118 70 -124 63L-171 -21Q-175 -29 -166 -31Z'
  const front='M-172 -23L-122 58L182 12L182 49Q182 56 174 57L-107 109Q-121 111 -124 101L-169 22Q-172 15 -172 7Z'
  const scatter=(n,w,h)=>{
    return speckle(n,0,8,w,h,['#ebdab8','#eff6db','#9f8f6b','#fff'],1.3,.71)+
      speckle(n*.085,0,10,w,h,['#394324','#627045','#69783a','#8e8949'],3.3,.9)
  }
  function pressed(id,blossom) {
    const flower=repeat(8,i=>{
      const leaf='M0 0C-18 -10 -29 -42 -10 -55L0 -48L9 -56C34 -46 19 -8 0 0Z'
      return move(0,0,i*45,paint(leaf,'none','#d0c4a2',3.7)+move(1,3,0,paint(leaf,'none','#fffef3',2.9)))
    })
    return paint(front,'rice','#826948',1.6)+
      clip(id+'Edge',front,scatter(1530,225,129)+hatch(155,-200,-8,460,150,-10,'#706147'))+
      paint(crown,'sugar','#a08e72',1.25)+
      clip(id+'Face',crown,scatter(1650,227,90)+
        (blossom?move(1,-3,-8,flower+dot(0,0,7,7,'rice'),1,.64):''))+
      paint('M-116 69L-115 105','none','#917850',1.2)
  }
  return shadow(328,225,204,53)+move(310,162,-12,pressed('shiob',true),1.2)+
    shadow(551,396,218,51)+move(555,319,16,pressed('shioa',false),1.19)+
    speckle(140,300,394,94,48,['#7f9054','#b09165','#ad9164','#8d9f66','#e5dabe'],2.6,.8)
}

// Show the roasted core of a single coated seed. The green beans below
// get their colour from aonori on the surface.
function mishima(){
  const skin='M0 -45C22 -49 47 -30 51 -7C59 30 31 51 -4 48C-29 48 -55 33 -52 2Q-50 -40 0 -45Z'
  function pearl(id,green=false,cutaway=false){
    const c=green?'tea':'sugar'
    const fill=green?['#607045','#eff0bb','#364b38','#787b35']:['#beaa90','#fbf9ed','#e9dec9','#967e6b']
    const inner='M-3 -34C27 -39 43 -11 38 11C34 29 11 39 -8 36C-34 32 -44 10 -37 -10Q-29 -35 -3 -34Z'
    return shadow(0,39,47,17)+paint(skin,c,'#856d4a',1.35)+
      clip('shm'+id,skin,speckle(420,2,1,64,58,fill,green?2.5:1.45,green?.78:.56)+
        (cutaway?paint(inner,'soy','#9b6e32',3)+
          paint('M-33 4Q-13 -10 7 -2T38 -3','none','#866037',2)+
          move(-8,3,3,dot(0,0,13,3.5,'#f3dfab')):''))
  }
  const row=[[244,119],[340,119],[490,122],[592,147],[177,206],[289,190],[392,187],[518,201],[645,226],
    [274,273],[386,270],[444,326],[603,314],[704,356],[181,375],[312,400],[516,420]]
  return row.map(([x,y],i)=>move(x,y,random()*28-14,pearl(i,[2,4,10].includes(i),i===16),[.92,1.09,1.02,1.11][i%4])).join('')
}

// Cross-section through a rice-coated peanut, not a scaled section.
function onoroke(){
  const outer='M10 -123Q72 -132 116 -79C148 -30 149 29 107 84Q55 145 -11 127C-104 125 -163 50 -137 -29C-119 -91 -68 -126 10 -123Z'
  function ball(id,open){
    const inner='M-94 -31Q-86 -69 -37 -61Q6 -59 47 -64C83 -62 113 -31 108 -1C106 48 70 68 38 62Q7 54 -22 66C-72 73 -115 33 -94 -31Z'
    return shadow(0,114,127,30)+paint(outer,'roast','#915c2d',2)+
      clip('nut'+id,outer,speckle(1550,0,0,151,159,['#fce3b4','#824216','#fffad0','#4a220f'],1.78,.65)+
      (open?
        dot(-2,-6,124,110,'rice',1,-5)+speckle(1290,0,-6,116,103,['#ad7745','#f4ce86','#fff'],2.4,.52)+
        move(-4,-10,-22,paint(inner,'rice','#85411d',4)+
          paint(inner,'#e5b056','none',0,.37)+paint('M-92 2Q-70 -18 -25 -10Q15 -4 71 -13Q96 -15 105 -6','none','#896136',3)+
          paint('M-88 0Q-61 9 -56 30C-36 21 -17 13 -14 -3Z','rice','#b9996a',1.6)+
          speckle(630,2,0,105,54,['#7d5431','#ffe3c8','#ccb168'],1.4,.28)):
        hatch(130,3,-68,165,165,41,'#a04818')))
  }
  return move(269,216,-7,ball('left',false),1.04)+move(565,297,14,ball('right',true),1.18)
}

// Thin regional matsukaze and its plain reverse.
function matsukaze(){
  const face='M-188 -41L80 -103L186 32L-93 103Z'
  const piece=(id,seeds)=>{
    const grains=seeds ? repeat(380,()=>{
      const x=random()*370-184,y=random()*201-101,a=random()*180
      return move(x,y,a,dot(0,0,3.9,2.9,'#583f2a',.92)+dot(-.8,-.7,2.7,1.9,'#b1a893',.85))
    }):''
    return shadow(0,78,158,34)+move(0,9,0,paint(face,'#783d1b',ink,1.5))+
      move(0,5,0,paint(face,'#d29345'))+paint(face,'roast','#854820',2)+
      clip(id,face,speckle(3110,3,-2,223,131,['#713b1c','#f6d380','#fff0bf'],1.2,.53)+grains)
  }
  return move(311,176,-8,piece('mat1',false),1.18)+move(527,342,3,piece('mat2',true),1.24)
}

function maki(){
  const tube='M-197 -39L168 -56Q216 -56 224 -7Q226 27 193 46L-162 65Q-225 44 -197 -39Z'
  const wrap=(id,core)=>{
    const sugar=paint('M-196 -8L-180 -24L-163 -18L-151 -3L-149 29L-165 51L-190 43L-199 22Z','#dbac4e','#7e5426',1.3)+paint('M-196 -8L-176 -22L-160 -14L-188 26Z','#fff4c9','none',0,.7)+paint('M-179 42L-162 6L-157 24Z','#fff9cc','none',0,.78)
    return paint(tube,'roast',ink,1.5)+clip(id,tube,
      speckle(2440,0,0,271,76,['#ffc56c','#84381e','#f7dda0'],1.8,.45)+
      paint('M-174 44L212 24','none','#693920',3)+paint('M-174 47L212 26','none','#f8da8f',2))+
      dot(-173,12,42,56,'#693920')+dot(-173,12,40,54,'rice')+dot(-174,13,30,45,'#8d582a')+
      (core?sugar:dot(-174,13,24,39,'#573821'))+
      paint('M-190 -29C-135 -45 -137 54 -172 56 C-212 63 -230 -2 -196 -38','none','#cc853e',3)
  }
  return shadow(348,240,237,26)+move(346,175,-10,wrap('rolled1',false),1.18)+
    shadow(495,422,259,33)+move(500,344,-3,wrap('rolled2',true),1.25)
}


// Naturally uneven air cells on a sliced loaf or roll. The thin toasted rims
// are drawn separately from the interior so each filling keeps its own edge.
function cells(id, boundary, count, w, h) {
  const flecks=repeat(count,()=>{
    const x = random()*2*w-w, y = random()*2*h-h
    const rx = (random()**3*3.8+.6), ry=rx*(.66+random()*.96)
    const a = (x<0?-1:1)*(28+random()*57)
    return dot(x,y+.85,rx+.36,ry+.42,'#fffdf0',.68,a)+
      dot(x,y,rx,ry,'#b58248',random()*.33+.14,a)+
      dot(x+.43,y+.66,rx*.88,ry*.82,'#f1d590',.42,a)
  })
  return clip(id,boundary,flecks+speckle(1270,0,0,w*1.4,h*1.4,['#b58e4c','#fffee0','#a65f2e'],.99,.33))
}

// B870. A slice cut from the end of a sandwich loaf. Whole sweetened adzuki
// sit at varying depths in the crumb. The bean filling on ogura toast stays
// on the surface, as shown separately on the same folio.
function toastbean(){
  const rim='M-154 -160Q-127 -179 -88 -165 C-28 -157 93 -177 148 -158Q169 -151 160 -105C148 -27 160 71 157 141Q159 161 135 163L-137 162Q-161 161 -159 141C-150 43 -159 -64 -163 -121Q-168 -148 -154 -160Z'
  const slice='M-147 -151C-98 -164 -77 -144 -17 -151Q75 -161 144 -149C150 -126 144 -89 143 -41Q149 79 146 148Q116 158 -117 150Q-149 154 -148 139L-146 23Q-158 -120 -147 -151Z'
  const side='M145 -155L222 -187 Q241 -179 231 -110 L232 102Q231 115 212 123L147 161Z'
  const top='M-157 -153L-91 -192C-2 -208 76 -186 191 -193Q215 -193 227 -185L153 -148Q-19 -154 -157 -153Z'
  // The slice is irregular, so distribute the beans explicitly, then vary each
  // hilum, orientation and amount of exposed cotyledon.
  const positions=[[-110,-128],[-88,-118],[13,-124],[117,-120],[-23,-94],[8,-84],[41,-90],[53,-74],[-121,-51],[-84,-45],[-63,-51],[4,-25],[96,-31],[113,-43],[33,8],[-26,-4],[-124,13],[59,35],[114,12],[-79,32],[12,61],[1,79],[31,64],[80,97],[101,86],[-25,112],[-103,85],[-86,94],[-122,115],[-55,74],[118,120],[45,126],[-7,127]]
  const beans=positions.map(([x,y])=>{
    const r=.26+random()*.16
    return move(x,y,random()*165,dot(0,4,38,27,'#95532c',.4)+sweetBean()+
      (random()<.37?dot(-2,-1,20,13,'anko',.95)+paint('M-19 -2Q-5 3 17 0','none','#522726',1.6,.8):''),r)
  }).join('')
  return wash('toasted','d78637 b4561d 7c3c1a')+wash('crumb','fffcee fceecb f5d99c',true,1.15)+
    shadow(400,420,302,42)+move(329,237,-9,
      paint('M-153 -140L101 -170L231 -109L229 139L-145 180Z','toasted','#94501d',2)+
      paint(top,'roast',ink)+paint(side,'toasted',ink)+
      paint(rim,'roast','#9b5626',2.1)+paint(slice,'crumb','#c2864c',1.4)+
      cells('rearSlice',slice,920,161,161),.98)+
    move(461,291,7,
      paint(side,'toasted',ink)+clip('rightLoaf',side,
        speckle(1120,185,0,77,237,['#4d1e0d','#ecd39b','#ffefb7'],1.84,.45)+
        repeat(32,i=>paint(`M142 ${i*10-159}l105 -45`,'none','#4d1e0d',.6,.29)))+
      paint(top,'roast',ink)+clip('topLoaf',top,speckle(980,44,-165,255,55,['#743714','#f2a556','#ffe8ad'],2.2,.41))+
      paint(rim,'roast','#7b421c',2.4)+paint(slice,'crumb','#c2864c',1.6)+
      cells('frontLoaf',slice,1240,152,159)+beans,1.1)+
    repeat(28,()=>dot(246+random()*409,444+61*random(),1+random()*4,1.5,'#b46c2d',random()*.77,random()*77))
}

// B866 & B871. The cut face, not the closed bun, is what distinguishes a
// thin jacket of dough around chocolate cream from a granular milk filling.
function filledRoll(isChocolate){
  const dome='M-204 37C-215 -75 -102 -132 9 -130Q190 -134 208 29Q199 106 4 110Q-190 112 -204 37Z'
  const shell='M-216 34C-200 -53 -124 -101 -12 -103C120 -107 211 -45 216 46C197 94 57 101 -22 96Q-210 91 -216 34Z'
  const flesh='M-205 35C-198 -28 -131 -93 -14 -94C108 -99 204 -38 205 46Q197 87 -7 86Q-193 85 -205 35Z'
  const pocket=isChocolate?
    'M-183 25C-154 -60 -81 -66 9 -69C87 -72 158 -45 179 21Q192 65 5 62Q-192 60 -183 25Z':
    'M-163 35C-129 -2 -81 -28 -6 -24Q60 -35 153 24C175 55 59 55 19 56Q-131 59 -163 35Z'
  const marks=isChocolate?
    repeat(10,i=>paint(`M-147 ${19+i*6}Q-38 ${-69+i*8} 108 ${-23+i*12}`,'none','#3b160f',1.9,.16))+
    paint('M-148 0Q-114 -33 -53 -48M-39 -45L-24 -47','none','#e9b58b',3,.47):
    speckle(1145,0,25,185,67,['#994f15','#fff9d2','#ffd879','#fffadb'],2.87,.83)
  const crumb=clip('filling',pocket,marks+speckle(970,0,5,203,114,['#552413','#fff4ce','#854323'],1.16,.22))
  const crust=wash('bun','ffda79 dd892f ac4b14 843810 662309',true,1.03)
  const top=clip('shell',dome,
    dot(-9,-39,203,153,'bun')+speckle(3200,0,3,242,199,['#6d220a','#aa550d','#ffda91','#fff0ac'],1.5,.39)+
    paint('M-180 -5Q-149 -91 -25 -105Q-115 -88 -180 -5','none','#fff5d9',4,.34)+
    paint('M-201 51Q-29 155 205 35','none','#ffc96b',15,.75)+
    (isChocolate ? '' : repeat(3,i=>move(-49+i*66,-78+i*5,23,
      paint('M-19 -51Q-15 -6 -36 26Q-4 18 3 -45Z','roast','#b05c25',.9,.86)+
      paint('M-8 -43 Q-15 1 -34 23','none','#fff0b6',5,.77)))))
  return crust+wash('soft','fffae3 fbedbd eeb779',true,1.23)+
    wash('inside',isChocolate?'975231 743c24 552517 391810':'fff3a7 f4d477 d99b39 c37920',true)+
    shadow(311,289,235,37)+move(312,185,-12,paint(dome,'bun',ink,1.69)+top,1.02)+
    shadow(513,453,252,34)+move(522,328,9,
      paint('M-216 33Q-181 -159 1 -154C151 -152 233 -40 216 46Z','bun','#874016',2)+
      paint('M-189 -45Q-87 -179 70 -129','none','#fbd491',4,.61)+
      paint(shell,'roast','#82421e',1.76)+paint(flesh,'soft','#d49650',1.55)+
      cells('face',flesh,672,210,111)+
      paint(pocket,'inside',isChocolate?'#412115':'#c69138',2.4)+crumb,1.19)+
    repeat(41,()=>dot(203+random()*387,434+64*random(),random()*4+.66,1.7,'#b96627',random()*.66,random()*77))
}
const milksand = () => filledRoll(false)
const thinchoco = () => filledRoll(true)



// A chilled pastry-cream pie, cut through to the tip. Ochre marks on the
// sloped wall are pastry flakes. The filling does not contain cake pores.
function vanillaPie(){
  common.push(wash('puffgold','f3cf84 d59a47 b7722e 945125',true),
    wash('creamCut','ead492 f8e6ac f9edc9 e8cf8e'),
    wash('swirl','fffef9 fffdf2 fcf6dc d7c299',true),
    wash('crumbcut','eca95d fdd992 dab176 ac6a32'))
  const base='M-248 49L228 41 Q239 40 243 48 L225 72 Q220 81 211 81 L-243 82 Q-251 78 -248 49Z'
  const wall='M210 76L250 2L282 -94L162 -141Q134 -166 85 -170L55 -145L192 -91Z'
  const face='M-243 -40L245 -53Q254 -50 251 -43L214 55L-244 59Q-250 27 -243 -40Z'
  const crown='M-247 -39L31 -158C93 -154 178 -120 247 -52Q164 -41 72 -45Q-60 -40 -247 -39Z'
  const ruffle=repeat(10,i=>{
    const a=(i/9)*1.25-.33
    const x=84+178*sin(a+.2),y=-168+116*(1-cos(a+.26))
    return move(x,y,8+54*(a+.23),
      paint('M-26 10Q-36 -21 -17 -34C-3 -43 6 -11 20 -8Q26 0 21 28L-25 36Z','puffgold','#9b6028',1)+
      paint('M-26 -10Q-20 -39 -8 -26Q-10 -16 -7 0M-17 -29Q-11 -24 -14 -20','none','#ffedb5',2.5,.67)+
      speckle(53,-5,-3,17,22,['#fff1bd',ink,'#914416'],1.43,.55))
  })
  const slice=paint(wall,'puffgold',ink,1.7)+
    clip('flute-wall',wall,speckle(1900,206,-53,128,168,[ink,'#ffe5a9','#ffe4b7'],1.9,.76))+
    ruffle+paint(base,'crumbcut','#a76629',1.7)+
    clip('flaky',base,speckle(1170,0,68,286,22,['#774019','#fff3c6','#ad6d28'],1.6,.73)+
      repeat(115,()=>move(-260+random()*520,51+random()*31,random()*15-7,
      paint('M0 0Q7 -1 17 0','none',choose(['#985326','#fff0b9','#a76430']),random()*1.7+.5,.64))))+
    paint(face,'creamCut','#b08653',1.3)+
    clip('smooth-cut',face,speckle(312,10,2,329,98,['#88501d','#faf6e6','#452817'],.74,.42)+
      paint('M-242 45Q-90 58 217 46M-240 -29 Q115 -28 234 -43','none','#fffde2',2,.6))+
    paint(crown,'swirl','#bda476',1.22)+
    clip('vanilla-top',crown,
      repeat(11,i=>move(-160+i*38,-52-i*5,10,
        paint('M-55 48C-62 2 -18 -57 63 -27Q-19 -40 -32 42Z','#dbc99c','none',1,.27))))+
    paint('M-245 -20 C-136 -17 -139 -33 -77 -24S72 -20 119 -35Q169 -26 238 -32L245 -58L-245 -41Z','swirl','#c7ac7c',1)
  const cream=repeat(6,i=>{
    const s=.63+i*.086
    return move(13+i*36,-139+6*i+1.62*i*i,5*i,
      dot(-4,8,43,11,'#b39879',.22)+
      paint('M-42 5Q-47 -12 -30 -21Q-30 -36 -9 -43Q4 -46 6 -60Q18 -54 19 -44Q32 -38 31 -27Q57 -6 36 5Q-3 25 -42 5Z','swirl','#c9b488',1.1)+
      paint('M-38 8Q-2 -12 6 -54Q1 -10 -11 13M14 -44Q37 -15 14 12Q28 -18 14 -44M-41 -11Q-19 -22 -12 -39Q-15 -18 -41 2Z','#e4d5ae','none',1,.8),s)
  })
  const crumbs=repeat(38,()=>{
    const x=465+random()*245,y=373+random()*65
    return move(x,y,random()*220,dot(2,3,3,3,'#553521',.12)+paint('M-5 -1L-1 -5L4 -1L4 3L-4 2Z','puffgold'),random()*.99+.2)
  })
  const pod=(x,y,a)=>move(x,y,a,paint('M-141 -1C-99 -13 59 -6 124 -3Q139 -5 143 -14Q151 7 123 10L-85 6Q-153 9 -141 -1Z','#583425',ink,1.5)+
    paint('M-135 -1Q-82 -8 120 1M-124 3Q44 1 114 7','none','#bd8864',1.42,.66))
  return shadow(432,397,294,42)+move(421,312,-6,slice+cream,1.13)+crumbs+pod(282,432,-11)+pod(313,438,3)
}

// The sheet is drawn pulled over a dark board. The grain of the board
// remains visible through the thin middle, with opaque folds at the rim.
function filo(){
  common.push(wash('backing','a66e45 976241 78462c'),
    wash('edge','efd8ae e6cc99 c8a66d ac854b'),
    wash('flour','f6e6c8 ebe1c3 f6eacf',true))
  const board='M-280 -98L92 -168L287 83L-123 174Z'
  const paper='M-259 -91Q-165 -120 -79 -123L84 -157 Q105 -142 124 -99L248 56 Q239 92 175 99L-113 148 Q-156 148 -173 85Q-248 10 -259 -91Z'
  let table=paint('M-280 -98L-280 -79L-125 190L289 99L287 83Z','backing',ink,1.2)+
    paint(board,'backing',ink,1.5)+clip('wood',board,
      repeat(168,i=>move(-300, -106+i*2.02,-11,
        paint('M0 0Q157 9 320 2T668 0','none',i%2?'#62351f':'#eaad79',.45+random(),.32)))+
      speckle(2455,25,0,380,197,['#efdab2','#fff4d5','#683923'],1.3,.50))
  const stack=repeat(11,i=>move(random()*6-1,-i*2.3,-.4+random()*2,
    paint('M-203 88L-97 53L-41 176Q-70 180 -93 187L-151 195Q-190 161 -203 88Z',i===10?'flour':i%2?'#e9d6a6':'#e2ca98','#99774d',.8)+
    paint('M-202 91Q-185 167 -150 194L-40 175','none','#f7e6c7',1.3,.84)))
  const pin=move(105,-140,25,dot(3,9,225,12,'#603312',.18)+
    paint('M-211 -8Q-221 2 -210 9L211 9Q223 0 210 -9Z','edge','#815531',1)+
    paint('M-202 -5L200 -6','none','#fff1bf',2,.58))
  const sheet=paint(paper,'flour','#ffe9c0',1.3,.83)+
    clip('phyllo',paper,
      repeat(28,i=>move(-306,-121+i*13,-10,
        paint('M0 0Q167 9 332 2T645 0','none',i%3?'#bb9063':'#fffef6',1,.20)))+
      speckle(2100,-17,0,329,183,['#80512c','#fffbe9','#bd8652'],.82,.25))+
    paint('M-114 148Q-177 117 -197 26Q-163 104 -108 129L243 61Q186 97 90 111Z','#fff3d8','#faf0d5',1,.8)
  const fold=paint('M-201 67Q-176 68 -146 134C-130 160 -66 172 -49 151L-64 99L-92 36Z','#fff4de','#ad8656',1.3,.94)+
    paint('M-200 66C-166 76 -160 152 -95 153L-141 77Q-152 57 -201 66Z','edge','#ab8b67',1.1)+
    paint('M-241 4C-164 93 -162 15 -99 41L-72 126C-137 87 -134 169 -218 106Q-204 75 -241 4Z','flour','#a5855a',.84,.95)+
    paint('M-231 41C-160 103 -133 34 -99 43L-92 71C-150 71 -156 116 -218 106Q-214 75 -231 41Z','#fff2d2','none',1,.68)+
    paint('M-239 8C-211 50 -212 82 -157 94C-197 93 -221 68 -239 8Z','#c9aa7f','none',1,.29)+
    paint('M-177 124Q-146 124 -126 105M-215 105C-159 159 -130 81 -78 126','none','#fff9ec',1.8,.92)
  return shadow(426,411,261,41)+move(454,274,-3,table+sheet+stack+fold+pin,1.13)
}

// Confectionery cross-sections. Form and ingredient relationships only.
// The composition tables provide ingredients, not proportions or a colour chart.
common.push(
  wash('malt','f4d995 eabe62 cc7e24 a4581d 723d1e',true),
  wash('nut','ffefb0 e3b568 b46927 7f391c',true),
  wash('walnut','fbdf9f eebd72 bf773d 9b542e',true),
  wash('date','995036 723323 522021 30120e 1f1010',true),
  wash('cocoa','975745 753a32 53241b 2d160e',true),
  wash('milk','fffef9 fdf4dc f0debc c5a67e a88a6f',true),
  wash('burst','fffadd fcd776 e89930 d2710d b64409 84370e',true),
  wash('mash','e6c889 d5aa69 c5914a 8b5c32',true)
)
function fragment(x, y, size, spin, filling) {
  const piece='M-36 -14 Q-28 -25 -15 -20 L4 -29 Q28 -23 29 -4 Q30 10 13 15 L0 22 Q-25 20 -36 -14Z'
  return move(x, y, spin,
    paint(piece, filling, '#6f432a',1.4) +
    paint('M-32 -11Q-14 -26 13 -20L3 -27 -15 -21 -27 -21Z','#fff8db','none',1,.6)+
    paint('M-25 3Q-11 -1 5 -14 M-14 8Q10 9 18 -12','none','#ab6b33',1.1,.5)+
    speckle(48,0,-2,23,15,['#934910','#faf1c0','#d1833a'],1.5),size)
}
function walnutSection(x,y,r,a) {
  let shell='M-53 3Q-48 -17 -33 -12 Q-43 -36 -19 -36 Q-12 -53 6 -37 Q29 -41 28 -24Q49 -32 45 -8Q59 -6 50 14Q46 27 31 22C31 37 13 39 5 22L-3 0Q-15 37 -37 25 Q-55 27 -53 3Z'
  let inner='M-44 9Q-39 -10 -29 -2 Q-29 -24 -15 -27 Q-14 -35 2 -29Q17 -34 16 -13Q36 -27 36 -6Q47 0 40 11Q40 17 25 12Q20 33 13 14L6 -4Q-1 -16 -9 -4Q-19 19 -32 12 Q-49 21 -44 9Z'
  return move(x,y,a,paint(shell,'walnut','#5c2a17',2)+paint(inner,'#f5d9a0','#fff0c9',1.3)+
    paint('M-51 7Q-42 3 -32 20M-31 -27Q-24 -28 -21 -16M-8 -34L3 -15M40 15L21 4M26 -21L19 -10','none','#8b461d',2,.86)+
    speckle(120,0,-4,42,25,['#fdf0b4','#784739','#fcf0db'],1.14,.56),r)
}
function nougatBlock(dark,slug,light) {
  const base=dark?'date':'mash'
  const rim=dark?'#461819':'#91633c'
  const side='M132 -25L179 -84Q188 -85 185 -71L181 37Q183 42 173 49L129 105Z'
  const top='M-173 -32L-124 -87Q-123 -95 -100 -92L175 -89Q191 -85 176 -72L134 -22Z'
  const face='M-175 -26L-167 -34L128 -30Q137 -31 137 -21L134 94L126 101L-167 96Q-179 95 -177 81Z'
  const paste=()=>speckle(2980,-7,5,240,151,dark?['#f2b568','#871a11','#fff0bf','#b2462b','#130d02']:['#fff7dd','#8e4e0f','#66250d','#faf1a4'],1.36,.5)
  const layers=(x,y,width,rows)=>repeat(rows,i=>{
    const v=round(y+i*4+random()*2)
    return paint('M'+x+' '+v+' q84 '+round(13*random()-9)+' 171 1t'+(width-171)+' 5','none',
      choose(['#fee0a6','#cf8d47','#652e0d','#fff0c2']),.4+random()*3,.72)
  })
  const bits=dark
    ? walnutSection(-145,44,1.03,-40)+walnutSection(-83,-20,.88,35)+walnutSection(-9,47,.97,-7)+
      walnutSection(71,10,.82,155)+walnutSection(120,78,.98,25)+walnutSection(-77,105,.75,55)
    : layers(-180,-39,350,39)+speckle(1740,-17,23,239,106,['#864422','#fcc47e','#fff4d2'],1.97,.59)
  const scuff=dark?'#f5cea4':'#fcf5c9'
  return paint(side,base,rim,1.3)+clip(slug+'side',side,paint(side,'#42200e','none',1,.33)+paste()+
      (dark?walnutSection(173,-12,.57,41):hatch(81,66,22,117,183,-31,rim)))+
    paint(top,base,rim,1.3)+clip(slug+'top',top,
      (dark?walnutSection(-76,-51,1.3,-2)+walnutSection(119,-80,1.13,15):
        layers(-183,-99,392,20)+speckle(1570,9,-62,245,56,['#8e511e','#fef4c1'],1.59,.63))+
      paint(top,scuff,'none',1,dark?.15:.31)+paste())+
    paint(face,base,rim,1.8)+clip(slug+'front',face,bits+
      (dark?'':repeat(92,()=>paint('M-181 '+round(random()*150-47)+'l332 5','none','#c17a42',.84,.34)))+
      paste()+paint(face,scuff,'none',1,light))+
    paint('M-160 -31L128 -26L178 -83 M-176 70 L-174 -23 L-142 -65','none',scuff,1.7,.79)
}
function walnutCake() {
  return shadow(453,331,328,73)+shadow(508,416,219,34)+
    move(331,199,-12,nougatBlock(true,'back',.15),1.17)+
    move(528,309,9,nougatBlock(true,'front',.02),1.1)+
    walnutSection(222,395,.74,28)+speckle(112,255,408,92,24,['#975732','#7d3f2c','#e7c382'],2,.61)
}
function peanutCake() {
  return shadow(412,323,288,71)+shadow(495,421,236,38)+
    move(362,224,-9,nougatBlock(false,'base',.04),1.21)+
    move(372,144,-9,nougatBlock(false,'upper',.04),1.21)+
    move(513,325,11,nougatBlock(false,'cut',.13),1.04)+
    repeat(18,i=>fragment(145+random()*157,353+random()*76,.06+random()*.12,i*12,'nut'))+
    speckle(344,230,393,144,62,['#e4c17c','#80441c','#b27035'],2,.64)
}
function boiledSweet() {
  const whole='M-143 23Q-151 -66 -64 -90C44 -127 144 -79 148 -23Q171 75 72 103C-53 135 -139 97 -143 23Z'
  const face='M-118 -32C-99 -101 91 -109 118 -29Q146 48 58 77C-58 116 -144 56 -118 -32Z'
  const filling='M-74 -16Q-50 -68 38 -45C91 -32 79 18 52 32Q27 53 -8 50C-56 47 -89 17 -74 -16Z'
  const glint=paint('M-120 -31Q-91 -94 28 -86 Q-45 -82 -77 -55L-107 -21Z','#fff5c8','none',1,.74)+
      paint('M-117 -44Q-66 -102 46 -93','none','#fff9cc',3.4,.91)
  return shadow(331,344,223,67)+shadow(581,383,192,58)+
    move(307,229,-26,paint(whole,'burst','#945423',1.4)+
      clip('amber',whole,glint+paint('M-148 37Q-29 160 162 16','none','#fff4c1',6,.42)+
      speckle(640,5,8,153,103,['#fff9c1','#9d4d09'],1.15,.38)),1.27)+
    move(545,291,10,paint('M-124 6C-142 -101 -14 -145 99 -118Q188 -96 154 -20L112 39Z','burst',ink,1.6)+
      paint(face,'malt','#b1581a',1.9)+clip('core',face,hatch(61,-192,-116,361,118,28,'#fffbd8')+
      speckle(740,0,0,129,93,['#fff4be','#cd8f30'],1.31,.69))+
      paint(filling,'cocoa','#65271a',1.62)+clip('chocolate',filling,
      speckle(820,0,0,88,60,['#3c1b0d','#da8a54','#52201d'],1.3,.52)+
      paint('M-62 14Q-35 -46 23 -22M-29 -27Q10 -47 47 -16','none','#eeb996',1.82,.49))+
      paint('M-115 -35Q-65 -99 42 -81 M-82 63Q1 113 84 59','none','#ffefc1',3.4,.87),1.23)+
    repeat(7,i=>fragment(333+random()*130,408+random()*33,.12+random()*.23,i*36,'malt'))
}
function pearl(skin,core,index) {
  const shape='M-81 2C-87 -51 -50 -83 6 -84C49 -84 83 -45 84 1Q81 78 8 83Q-69 88 -81 2Z'
  const line='#614028'
  const dust=()=>speckle(1490,0,0,101,94,['#f8e4a0','#492314','#fff9dc','#6c462b'],1.54,core?.68:.27)
  const inner='M-49 7C-54 -42 -15 -77 31 -70Q96 -58 93 7Q90 67 28 77Q-38 77 -49 7Z'
  return paint(shape,skin,line,1.1,.99)+clip('round'+index,shape,dust()+
      hatch(110,-65,6,186,94,-34,line)+
      paint('M-67 -21Q-46 -71 6 -74 M-59 -13Q-46 -60 -5 -67','none','#fffbe9',3.2,.54))+
    (core?paint(inner,core,line,1.22)+clip('fracture'+index,inner,dust()+hatch(114,-94,26,245,89,32,line)+
      speckle(592,26,3,78,81,['#fff2c6','#53271c','#f1da9e'],2.55,.5)):'')
}
function pearls(milk=false){
  const table=shadow(412,363,293,74)+shadow(609,394,166,33)
  const a=milk?'milk':'bean',b=milk?'sugar':'tea'
  return table+move(405,173,2,pearl(a,null,0),1.42)+
    move(224,279,-21,pearl(b,null,1),1.17)+move(604,252,11,pearl(b,null,2),1.24)+
    move(381,336,7,pearl(a,milk?'milk':'anko',3),1.4)+move(575,359,2,pearl(b,milk?'sugar':'soy',4),.94)+
    speckle(174,647,406,94,42,milk?['#b8a076','#bfa380']:['#987146','#97793b'],1.91,.69)
}
function milkDrops(){ return pearls(true) }
function beanDrops(){ return pearls(false) }
function herbCandy(){
 const form='M-126 -9 Q-123 -50 -64 -64 Q44 -93 111 -39 Q141 -7 118 41Q67 97 -37 78Q-125 67 -126 -9Z'
 const bonbon=(id,hue)=>paint(form,hue,'#663316',1.4)+
   clip(id,form,speckle(990,0,0,148,98,['#f3d289','#7a3e1d','#fff3ae'],1.3,.37)+
     paint('M-141 25Q-36 110 130 16','none','#f5bd6d',2.6,.67)+
     paint('M-111 -8C-101 -40 -70 -51 5 -61Q-45 -49 -68 -30L-96 0Z','#fff7dc','none',1,.7)+
     paint('M-87 -37Q-43 -77 60 -58M50 50Q109 42 123 16','none','#fffacc',3,.8))
 return shadow(447,332,315,83)+move(401,191,-15,bonbon('dark','date'),1.46)+
   move(292,301,14,bonbon('honey','burst'),1.36)+move(574,309,-28,bonbon('brown','malt'),1.31)
}

const plates = {walnutCake,peanutCake,boiledSweet,beanDrops,milkDrops,herbCandy,vanillaPie,filo,toastbean,thinchoco,uguisu,kanoko,chatsu,taro,yam,phoenix,radish,waterroll,shiogama,mishima,onoroke,matsukaze,maki}
await render('vpastry',plates)
