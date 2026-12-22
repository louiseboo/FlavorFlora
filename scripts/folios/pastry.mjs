// Original food studies for the atlas. Read the shape, ingredients and
// sources on the named folios. No scale or photographic provenance implied.
// Regenerate with node scripts/folios/pastry.mjs [output directory].
import sharp from 'sharp'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

const directory = process.argv[2] || 'public/cabinet'
await mkdir(directory, {recursive:true})
const { sin, cos, PI, sqrt } = Math
const round = v => Math.round(v * 100) / 100
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
let seed
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const choose = a => a[Math.floor(random() * a.length)]
const color = hue => hue[0]==='#' || hue==='none' ? hue : `url(#${hue})`
const paint = (d, fill, edge='none', width=1, opacity=1) =>
  `<path d="${d}" fill="${color(fill)}" stroke="${edge}" stroke-width="${width}" opacity="${opacity}"/>`
const dot = (x,y,r,h,c,a=1,angle=0) =>
  `<ellipse transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})" rx="${round(r)}" ry="${round(h)}" opacity="${a}" fill="${color(c)}"/>`
const move = (x,y,a,marks,sx=1,sy=sx) =>
  `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(a)}) scale(${round(sx)} ${round(sy)})">${marks}</g>`
function wash(id, colors, radial=false, spread=0.84) {
  const stops = colors.split(' ')
  const inside = stops.map((col,i) =>
    `<stop offset="${i/(stops.length-1)}" stop-color="#${col}"/>`).join('')
  return radial
    ? `<radialGradient id="${id}" cx=".33" cy=".24" r="${spread}">${inside}</radialGradient>`
    : `<linearGradient id="${id}" x1="0" y1="0" x2=".08" y2="1">${inside}</linearGradient>`
}
const clip = (id,d,marks) =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${marks}</g>`
const ink = '#543a2b'
const common = [
  wash('paper','fffdf3 faf7ee f4efe3',true,1.2),
  wash('anko','ab7366 8d514a 63302f 4c2328',true),
  wash('rice','fffbed f3e8d1 d7c2a0 b29c77',true),
  wash('bean','bd7662 934339 703029 501f20 32171a',true),
  wash('tea','c2b264 b5a556 888340 605f32 423c1b'),
  wash('roast','e4b76b cc9041 b7762f 925022 6c3619',true),
  wash('soy','e8e8aa dbdb8a bdc066 9fa355 818843 676e36',true),
  wash('sugar','fffef6 f9f5e3 dcd2bb ae9982',true),
  wash('shadow','6b573c 817056 c7bfa5',true),
  '<filter id="blur" x="-25%" y="-80%" width="160%" height="250%"><feGaussianBlur stdDeviation="10"/></filter>'
]
const shadow = (x,y,w,h) =>
  `<g filter="url(#blur)">${dot(x+10,y,w,h,'shadow',0.27)}</g>`+
  dot(x,y-7,w*.78,h*.49,'#584225',.13)
function speckle(n, x,y,w,h, palette, scale=1, strength=0.4) {
  return repeat(n, () => {
    const a = random()*2*PI, r = sqrt(random()), size=scale*(random()*1.3+.3)
    return dot(x+cos(a)*r*w, y+sin(a)*r*h,size,size*(.3+.6*random()),
      choose(palette),round(strength*(.22+random()*.78)),random()*180)
  })
}
function hatch(n,x,y,w,h,angle=-33,stroke=ink) {
  const lines=repeat(n,i => {
    const xx=round(x+i*w/n)
    return `M${xx} ${round(y+random()*5)}v${round(h*(.82+random()*.19))}`
  })
  return move(0,0,angle,paint(lines,'none',stroke,.86,.25))
}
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

const plates = {uguisu,kanoko,chatsu,taro,yam,phoenix,radish,waterroll}
for (const [name,draw] of Object.entries(plates)) {
  seed = Array.from(name).reduce((s,l) => s * 31 + l.charCodeAt(0), 410)
  const scene=draw()
  const grain=speckle(7800,430,270,555,378,['#846940','#3e3729','#fff'],.98,.105)
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1080" viewBox="0 0 860 540">
    <defs>${common.join('')}</defs>
    <rect width="860" height="540" fill="url(#paper)"/>
    <g stroke-linecap="round" stroke-linejoin="round">${scene}${grain}</g></svg>`
  await sharp(Buffer.from(svg)).resize(1000).webp({quality:89,effort:5})
    .toFile(join(directory, 'vpastry'+name+'.webp'))
}
