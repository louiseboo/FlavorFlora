// Quantitative plates for market names with no verified species in the
// source. The squares encode water mass, not molecules, tissues or spores.
// The three bars each have their own labelled scale. They are not additive.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const read = async file => JSON.parse(await readFile(file, 'utf8'))
const rows = await read('public/data/local.json')
const water = await read('src/folios/water.json')
const colors = {
  E9900501:'#2b6248', E9900601:'#515f31', F0910101:'#814939',
  G9000101:'#765530', G9000301:'#58432d', G9000401:'#3c535b'
}
const text = (x,y,value,size,anchor='start',ink='#21372d',face='sans-serif',spacing=0) =>
  `<text x="${x}" y="${y}" fill="${ink}" font-size="${size}" text-anchor="${anchor}" font-family="${face}" letter-spacing="${spacing}">${value}</text>`
const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const line = (x,y,end,bottom,c='#c7bba4',w=1) =>
  `<path d="M${x} ${y}L${end} ${bottom}" stroke="${c}" stroke-width="${w}"/>`

function plate(uid, ink) {
  const row = rows.find(r=>r[0]===uid)
  const moist = water['local/' + uid]
  const matrix = seq(100,i=>{
    const x=73+i%10*32, y=426-Math.floor(i/10)*32
    // One square is 1 g. Clip horizontally for the last fraction of a gram.
    const width=Math.min(1,Math.max(0,Number(moist)-i))*22
    return `<rect x="${x}" y="${y}" width="22" height="22" fill="#dfd9c9"/>
      <rect x="${x}" y="${y}" width="${width}" height="22" fill="${ink}"/>`
  })
  const bars = [['PROTEIN',row[8],15],['FIBRE',row[11],45],['FAT',row[9],3]]
    .map(([label,value,top],j)=>{
      assert(value!=null && value>=0 && value<=top)
      const y=237+j*84
      return text(462,y,label,17,'start','#544d3f','sans-serif',1.9) +
        text(795,y,value+' g',23,'end',ink,'serif')+
        line(462,y+19,795,y+19,'#ddd6c3',5) + line(462,y+19,462+333*value/top,y+19,ink,5)+
        seq(4,i=>line(462+i*111,y+25,462+i*111,y+30,'#867654',1)) +
        text(795,y+47,top+' g',15,'end','#625842')
    }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 540" width="860" height="540">
    <rect width="860" height="540" fill="#f8f5e9"/>
    <rect x="23" y="23" width="814" height="494" stroke="#b5a789" fill="none"/>
    ${text(70,85,uid,32,'start',ink,'serif',1.1)}
    ${text(795,82,'COMPOSITION   /   100 g',18,'end','#695732','sans-serif',2)}
    ${line(68,104,795,104)}${matrix}
    <rect x="179" y="466" width="18" height="18" fill="${ink}"/>${text(211,482,'=  1 g',19,'start','#554e41','serif')}
    ${text(462,158,'WATER',18,'start','#544d3f','sans-serif',1.9)}
    ${text(795,168,moist+' g',56,'end',ink,'serif')}
    ${line(462,192,795,192)}${bars}
  </svg>`
}

for(const [uid,ink] of Object.entries(colors)){
  const file='public/cabinet/vassay'+uid+'.webp'
  const graphic = plate(uid,ink)
  await sharp(Buffer.from(graphic), {density:108}).webp({quality:91}).toFile(file)
}
