import {seedmark} from '../src/seedmark.js'
import {renderGallery} from './gallery.mjs'
// The website link preview uses the atlas type, seed study and lemon photograph.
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
const page = await browser.newPage({
  viewport: { width: 1280, height: 640 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
})
const css = `
  body{padding:0 3.75vw}
  .jacket{height:100vh;display:grid;grid-template-rows:auto 1fr auto}
  .jacket .masthead{padding:.4vw 0}
  .jacket .wordmark{line-height:.93}
  .spread{display:grid;grid-template-columns:61fr 32fr;gap:3vw;min-height:0}
  .spread img{width:100%;height:100%;min-height:0;object-fit:cover;object-position:50% 47%}
  .jacket .intro{border-top:2px solid;display:flex;flex-direction:column;
    align-items:start;justify-content:center;gap:1.25vw;padding-bottom:.9vw}
  .intro h1{font:610 6vw/1.25 var(--display);margin:0 0 .15vw -.04em}
  .intro .seedmark{width:100%;max-width:12vw;margin-bottom:.5vw}
  .intro p{font:500 2.1vw/1.4 var(--display)}
  .intro small{font:450 1.36vw/1.5 var(--sans);letter-spacing:.05em;color:var(--brass)}
  .jacket figcaption{display:flex;justify-content:space-between;align-items:center;
    height:3.8vw;font:500 1.32vw/1 var(--roman)}
`
async function render(file, width, height) {
  await page.setViewportSize({ width, height })
  await page.evaluate(async () => {
    await document.querySelector('.spread img').decode()
    await document.fonts.ready
    if (document.documentElement.scrollHeight > innerHeight) throw Error('Cover text overflow')
  })
  const image = await page.screenshot({ animations: 'disabled', scale:'css' })
  // Catch duplicated GPU tiles after resizing the repository preview.
  const tile = left=>sharp(image).extract({left,top:0,width:width/2,height:height/2}).raw().toBuffer()
  if ((await tile(0)).equals(await tile(width/2))) throw Error('Repeated preview tile in '+file)
  const info = await sharp(image).resize(width, height).png({ compressionLevel: 9 }).toFile(file)
  console.log(file, info.width, info.height, info.size)
}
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
  const scale = demo.locator('.balanceGame')
  const frames = [],
    delay = []
  let raw
  for (const n of [
    1, 4, 8, 14, 22, 31, 39, 46, 52, 58, 65, 72, 78, 83, 90, 96, 100, 98, 95, 91, 87, 84, 82, 80, 79,
  ]) {
    await demo.locator('#quantity').fill(String(n))
    const shot = await scale.screenshot({ animations: 'disabled' })
    const { data, info } = await sharp(shot)
      .resize(940)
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
    delay.push(n === 1 ? 1700 : n === 79 ? 3000 : n === 100 ? 820 : 130)
  }
  if (!(await demo.locator('.balanceGame.solved').count()))
    throw Error('Balance example did not resolve')
  await sharp(Buffer.concat(frames), { raw })
    .gif({
      delay,
      loop: 0,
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
  await page.goto(address)
  await page.locator('.coverPhoto img').waitFor()
  await page.addStyleTag({ content: css })
  const paper = await page.evaluate((drawing) => {
    const masthead = document.querySelector('.masthead')
    const fruit = document.querySelector('.coverPhoto img')
    const seed = document.createElement('div')
    seed.innerHTML = drawing
    document.body.innerHTML = `<figure class="jacket">
      <div class="spread"><div class="intro">
        <small>从一粒种子开始，认识餐桌上的植物</small>
        <h1>食趣园</h1>
        <p>懂得吃，也是一种高级的审美。</p>
      </div></div>
      <figcaption><span>Siracusa, Sicilia</span><span>Photograph by Laila Pozzo · CC BY 3.0</span></figcaption>
    </figure>`
    document.querySelector('.jacket').prepend(masthead)
    document.querySelector('.spread').prepend(fruit)
    document.querySelector('.intro').prepend(seed.firstElementChild)
    return getComputedStyle(document.body).getPropertyValue('--paper').trim()
  }, seedmark)
  await render('public/social.png', 1280, 640)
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
