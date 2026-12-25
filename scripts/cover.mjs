import {renderGallery} from './gallery.mjs'
import fs from 'node:fs'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'vite'

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false, open: false },
  logLevel: 'error',
})
const browser = await chromium.launch(
  process.env.BROWSER
    ? { channel: process.env.BROWSER }
    : fs.existsSync('/Applications/Google Chrome.app')
      ? { channel: 'chrome' }
      : {},
)
// Capture live examples for both READMEs so they stay in sync with the edition.
async function renderExamples(address) {
  const demo = await browser.newPage({
    viewport: { width: 1440, height: 1110 },
    reducedMotion: 'reduce',
  })
  await demo.goto(address + '#plant/C79/seed')
  const opening=demo.locator('.growingSheet')
  await opening.waitFor()
  const shot=await opening.evaluate(async node=>{
    await document.fonts.ready
    await Promise.all([...node.querySelectorAll('.growingLead img,.branches img')].map(img=>img.decode()))
    const {x,y,width}=node.getBoundingClientRect()
    const bottom=node.querySelector('.branches').getBoundingClientRect().bottom
    return {x:x-18,y:y-18,width:width+36,height:bottom-y+36}
  })
  await demo.screenshot({path:'docs/coriander.png',clip:shot})
  await demo.goto(address + '#board')
  const board = demo.locator('.board')
  await board.waitFor()
  const clip = await board.evaluate(async (node) => {
    await document.fonts.ready
    const samples = Array.from(node.querySelectorAll('article')).slice(0, 12)
    await Promise.all(samples.map((sample) => sample.querySelector('img').decode()))
    const { x, y, width } = node.getBoundingClientRect()
    const height = samples.at(-1).getBoundingClientRect().bottom - y + 14
    return { x, y, width, height }
  })
  await demo.screenshot({ path: 'docs/leaves.png', clip })
  await demo.goto(address + '#balance')
  await demo.locator('[data-act="samplePair:0"]').click()
  // Show the working instrument rather than embedding non-interactive controls.
  // Keep the actual beam, grain positions and counter bound to the live game.
  await demo.addStyleTag({content: `
    .balanceGame {width:1392px; margin:0; padding:0; border:0}
    .balanceGame .balanceHead {display:none}
    .balanceGame .sliderBlock {margin-top:0}
    .balanceGame .weigh {
      width:1392px;height:430px;margin:0;
      display:grid;grid-template-columns: 1fr 850px 1fr;align-items:center;
      background:var(--paper);padding:0 20px;
    }
    .balanceGame .scaleArt {grid-column:2;grid-row:1;margin:0}
    .balanceGame .sampleRow {display:none}
    .balanceGame .counter {
      position:static;grid-row:1;color:var(--ink);padding:0;background:none;border:0;
      font:500 43px/1.4 var(--display);
    }
    .balanceGame .counter b {display:block;font:500 104px/1.2 var(--mast);margin-bottom:10px}
    .balanceGame .counter i {display:block;font:italic 500 34px/1.2 var(--italic);color:var(--brass)}
    .balanceGame .leftCount {grid-column:1}
    .balanceGame .rightCount {grid-column:3}
  `})
  const scale = demo.locator('.weigh')
  await scale.evaluate(async el=>{
    for(const [key,label,english] of [['leftCount','芝麻','Sesame'],['rightCount','大豆','Soybean']]){
      const cell = el.querySelector('.'+key)
      const count = cell.querySelector('b')
      cell.append(label, Object.assign(document.createElement('i'),{textContent:english}))
      count.textContent = count.textContent.split(' ')[0]
    }
    await document.fonts.ready
  })
  const frames = [],
    delay = []
  let raw
  // Let the beam cross level, then leave the exact answer for the reader.
  for (const n of [20, 22, 26, 32, 40, 49, 58, 66, 73, 78, 82, 87, 94, 101, 108, 112, 114, 113, 110, 104, 96, 86, 77, 70, 66, 65]) {
    await demo.locator('#quantity').fill(String(n))
    await demo.locator('#unitCount').evaluate((el,n)=>{
      if (el.textContent.split(' ')[0] !== String(n)) throw Error('Unexpected counter')
      el.textContent=String(n)
    }, n)
    const shot = await scale.screenshot({ animations: 'disabled' })
    const { data, info } = await sharp(shot)
      .resize(1100)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    if (raw && raw.pageHeight !== info.height) throw Error('Balance example changed size')
    raw = {
      width: info.width,
      height: info.height * (frames.length + 1),
      pageHeight: info.height,
      channels: info.channels,
    }
    frames.push(data)
    delay.push(n === 20 || n === 114 ? 820 : 110)
  }
  await demo.locator('[data-act="solve"]').click()
  if (await demo.locator('#quantity').inputValue() !== '79' || !(await demo.locator('.balanceGame.solved').count()))
    throw Error('Balance example did not resolve')
  await sharp(Buffer.concat(frames), { raw })
    .gif({
      delay,
      loop: 1,
      effort: 7,
      colours: 192,
      dither: 0.25,
      interFrameMaxError: 4,
    })
    .toFile('docs/balance.gif')
  console.log('docs/leaves.png and docs/balance.gif rendered')
  await demo.close()
}

try {
  fs.mkdirSync('docs', { recursive: true })
  await server.listen()
  const address = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
  const paper = fs.readFileSync('src/style.css', 'utf8').match(/--paper:\s*(#[a-f0-9]{6})/i)[1]
  await renderGallery(browser, address)

  const sprout = fs.readFileSync('public/sprout.svg', 'utf8')
  const icon = `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" width="180" height="180">
    <rect width="180" height="180" fill="${paper}"/>
    ${sprout.replace('<svg ', '<svg x="25" y="25" width="130" height="130" ')}
  </svg>`
  await sharp(Buffer.from(icon)).png().toFile('public/apple-touch-icon.png')
  if(!process.argv.includes('--cover-only')) await renderExamples(address)
} finally {
  await browser.close()
  await server.close()
}
