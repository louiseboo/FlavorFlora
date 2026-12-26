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
// Keep the field notes aligned with the plant reader and specimen table.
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
  console.log('docs/coriander.png and docs/leaves.png rendered')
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
