// Optional publisher artwork. Render our local type and specimens with Playwright.
import fs from 'node:fs'
import {chromium} from 'playwright'
import sharp from 'sharp'
import {engraving} from '../src/engraving.js'

const data = (path, type) => `data:${type};base64,${fs.readFileSync('public/' + path).toString('base64')}`
const type = ['serif', 'ink', 'corm', 'italic'].map(name =>
  `@font-face{font-family:f${name};src:url('${data('fonts/' + name + '.woff2','font/woff2')}')}`
).join('\n')
const food = (id, x, y, size, angle = 0) => `<img alt="" style="position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;object-fit:contain;transform:rotate(${angle}deg);filter:drop-shadow(2px 8px 7px #46260b29)" src="${data('art/' + id + '.webp', 'image/webp')}">`
const common = `
${type}
*{box-sizing:border-box}
body{position:relative;overflow:hidden;margin:0;background:#103e30;color:#faf6e9;font-family:fcorm,serif;width:100vw;height:100vh}
.frame{position:absolute;inset:27px;border:1.5px solid #bfc7aa85;pointer-events:none}
.engraving{position:absolute;width:555px;opacity:.16;color:#e1e6c0;stroke-width:.84}
.bough{left:-140px;bottom:-210px;transform:rotate(40deg)}
.umbels{top:-55px;right:-100px}
h1,h2,p{margin:0;font-weight:400}
.label{font:24px fcorm;letter-spacing:.225em;color:#d6dcbf;display:flex;align-items:center;gap:20px}
.label:before{content:'';width:52px;height:1px;background:currentColor}
h1{font:136px/1.08 fserif;letter-spacing:.055em;margin:29px 0 0 -6px}
h2{font:100px/1.02 fitalic;letter-spacing:-.024em;margin:6px 0 0 -5px}
p{font:36px/1.3 fink;margin-top:38px}
.print{position:absolute;top:50%;left:105px;transform:translateY(-51%)}
.dish{position:absolute;right:82px;top:69px;width:502px;height:502px;background:#f5f0df;border:10px solid #103e30;border-radius:50%;box-shadow:0 0 0 1.5px #f6f0de}
.dish:before,.dish:after{position:absolute;inset:13px;border:1px solid #96997f80;border-radius:50%;content:''}
.dish:after{inset:18px}
`
const nameplate = `<div class="print"><div class="label">THE FOOD ATLAS</div><h1>食趣园</h1><h2>FlavorFlora</h2><p>懂得吃，是一种高级的审美。</p></div>`
const dish = `<div class="dish">
  ${food(1,6,-33,290,-13)}
  ${food(5,230,36,203,5)}
  ${food(3,52,246,145,18)}
  ${food(2,143,141,346,10)}
  ${food(18,317,352,94)}
</div>`
const grid = [
  [1,'Coriander'],[2,'Chili pepper'],[3,'Star anise'],
  [5,'Perilla'],[11,'Cinnamon'],[10,'Rosemary']
].map(([id,name],i) => `<div class="spec">${food(id,24,0,168)}<em>${name}</em></div>`).join('')
const cover = `
 body{background:linear-gradient(90deg,#103e30 0 46%,#f5f1e6 46%)}
 .frame{border-color:#c3ba9690}
 .umbels{right:54%;top:-100px;width:316px;opacity:.23}
 .bough{left:-248px;bottom:-232px;opacity:.12}
 .print{left:99px}
 .tray{position:absolute;inset:0 0 0 46%;display:grid;grid-template-columns:repeat(3,1fr);padding:49px 70px 42px;row-gap:23px}
 .spec{position:relative;display:flex;align-items:flex-end;justify-content:center}
 .spec img{left:50%!important;margin-left:-84px}
 .spec em{font:30px/1.15 fitalic;color:#204c38}
`
const browser = await chromium.launch(process.env.BROWSER ? {channel:process.env.BROWSER} : fs.existsSync('/Applications/Google Chrome.app') ? {channel:'chrome'} : {})
async function render(file, width, height, css, content) {
  const tab = await browser.newPage({viewport:{width,height},deviceScaleFactor:2})
  await tab.setContent(`<!doctype html><meta charset="utf-8"><style>${common}${css}</style>${engraving}${content}<div class="frame"></div>`)
  await tab.evaluate(() => document.fonts.ready)
  const shot = await tab.screenshot()
  const meta = await sharp(shot).resize(width, height).png({compressionLevel:9}).toFile(file)
  console.log(file,meta.width,meta.height,meta.size)
  await tab.close()
}
try {
  fs.mkdirSync('docs',{recursive:true})
  await render('public/social.png',1280,640,'',nameplate+dish)
  await render('docs/cover.png',1560,566,cover,nameplate+'<div class="tray">'+grid+'</div>')
  const sprout=fs.readFileSync('public/sprout.svg','utf8')
  const icon=`<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="#F8F7F3"/>${sprout.replace('<svg ', '<svg x="25" y="25" width="130" height="130" ')}</svg>`
  await sharp(Buffer.from(icon)).png().toFile('public/apple-touch-icon.png')
} finally {
  await browser.close()
}
