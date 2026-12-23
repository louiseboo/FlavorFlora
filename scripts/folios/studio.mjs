// Deterministic illustration primitives. All coordinates use a 860 x 540 plate.
import sharp from 'sharp'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'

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
export { sin,cos,PI,sqrt,round,repeat,random,choose,color,paint,dot,move,wash,clip,ink,common,shadow,speckle,hatch }

export async function render(prefix, plates) {
  const directory = process.argv[2] || 'public/cabinet'
  await mkdir(directory, {recursive:true})
  const selected=new Set(process.argv.slice(3))
  for(const name of selected) if(!Object.hasOwn(plates,name)) throw new Error('Unknown drawing '+name)
  for (const [name,draw] of Object.entries(plates)) {
    if(selected.size && !selected.has(name)) continue
    seed = Array.from(name).reduce((s,l) => s * 31 + l.charCodeAt(0), 410)
    const scene=draw()
    const grain=speckle(7800,430,270,555,378,['#846940','#3e3729','#fff'],.98,.105)
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1080" viewBox="0 0 860 540">
      <defs>${common.join('')}</defs>
      <rect width="860" height="540" fill="url(#paper)"/>
      <g stroke-linecap="round" stroke-linejoin="round">${scene}${grain}</g></svg>`
    await sharp(Buffer.from(svg)).resize(1000).webp({quality:89,effort:5})
      .toFile(join(directory, prefix+name+'.webp'))
  }
}
