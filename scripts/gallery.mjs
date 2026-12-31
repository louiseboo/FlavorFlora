// The jacket uses a detail of the coriander plate credited in SOURCES.md.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { sequences } from '../src/seed-stories.js'
import { picturePath } from '../src/picture-path.js'

const entries = fs.readFileSync('src/entries.txt', 'utf8').split('\n')
const [paper, ink, brass] = ['#f8f6eb', '#10382c', '#885729']
const type = fs.readFileSync('src/style.css', 'utf8').split(':root')[0]

const spiceJar = [3, 15, 11, 17, 18, 19, 20, 8]
const leaves = [26, 27, 25, 29, 30, 28, 32, 31, 1, 22, 4, 5]

const common = `
  ${type}
  * { box-sizing:border-box }
  html,body { margin:0;padding:0;color:${ink};background:${paper} }
  body { font:500 32px/1.25 'Flora Leaf','Journal Song',serif }
  main { position:relative;overflow:hidden;width:1600px }
  img { object-fit:contain;filter:drop-shadow(3px 7px 6px #28271617) }
  .library { height:570px;isolation:isolate;background:linear-gradient(105deg,#0c342a,#0d3f31 70%,#11372b);color:#fffbed;position:relative;overflow:hidden;width:1600px }
  .library .herb { position:absolute;width:1030px;top:6px;left:907px;transform:rotate(7deg);transform-origin:31% 22%;mix-blend-mode:screen;clip-path:polygon(0 0,80% 0,64% 18%,60% 28%,49% 33%,50% 60%,0 65%);filter:grayscale(1) contrast(1.74) invert(1) sepia(100%) saturate(1.35) brightness(.78);mask-image:linear-gradient(to right,transparent,#000 5%,#000 72%,transparent 76%) }
  .mast {position:relative;display:flex;flex-direction:column;align-items:start;justify-content:center;margin:0 0 0 85px;height:100%;font-family:'Flora Leaf','Journal Song',serif}
  .cn {display:flex;align-items:center;gap:38px;font-size:59px;font-weight:530;letter-spacing:.15em;color:#e3c997}
  .cn:after{content:'';width:110px;height:1.5px;background:#ceb07d}
  .library h1 {font:500 172px/1.09 'Journal Roman',Georgia,serif;letter-spacing:-.023em;margin:22px 0 33px -5px}
  .motto {font-size:43px;font-weight:490;letter-spacing:.056em}
  .drawer {display:grid;gap:10px 22px;padding:32px 45px 36px;background:#f8f6ed}
  .plant {margin:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:18px 0 27px}
  .plant img {height:235px;width:100%;object-fit:contain;margin:0 0 13px}
  .plant b {font-size:39px;font-weight:600;letter-spacing:.04em}
  .plant i {font:italic 480 32px/1.24 'Flora Italic',Georgia,serif;color:${brass};margin-top:1px}
  .leaf .plant {padding:32px 0 30px}
  .leaf img {transform:rotate(-44deg) scale(.84);margin:0 0 22px}
  .leaf b {font-size:34px}
  .leaf i {font-size:30px}
  .botanical {width:410px;text-align:center;background:#faf8f3;border-radius:22px;border:2px solid #dcd7ca;padding:18px 18px 22px}
  .botanical .photo-box {width:370px;height:354px;border-radius:13px;overflow:hidden;border:1.5px solid rgba(16,56,44,0.12);background:#eae6da}
  .botanical img {display:block;height:100%;width:100%;object-fit:cover;filter:saturate(0.88) contrast(0.98)}
  .botanical b {display:block;margin:16px 0 0;font-size:38px;font-weight:600;letter-spacing:.05em;color:#10382c}
  .botanical i {display:block;margin-top:5px;font:italic 470 28px/1.15 'Flora Italic',Georgia,serif;color:#7d5b34}
`

function jacket() {
  return `<main class="library">
    <img class="herb" src="photos/1-3.webp" alt="">
    <div class="mast"><div class="cn">食趣园</div><h1>FlavorFlora</h1>
      <div class="motto">懂得吃，也是一种高级的审美。</div>
    </div>
  </main>`
}

function plate(items, columns, kind) {
  const plants = items
    .map((number) => {
      const [name, english] = entries[number - 1].split('|')
      assert(name && english && fs.existsSync(`public/art/${number}.webp`))
      return `<figure class="plant">
      <img src="art/${number}.webp" alt="${name}">
      <b>${name}</b><i lang="en">${english}</i>
    </figure>`
    })
    .join('')
  return `<main class="drawer ${kind}" style="grid-template-columns:repeat(${columns},1fr)">${plants}</main>`
}

// Four separately linkable reproductions. Keep each photo under its own
// licence, with the source IDs, credit and crop notes in SOURCES.md.
function coriander() {
  return Object.entries({
    seed: 'Coriander seed',
    leaf: 'Cilantro leaf',
    flower: 'Flowers',
    fruit: 'Green fruit',
  }).map(([step, label]) => {
    const [, id, name] = sequences.C79.find(([key]) => key === step)
    const path = picturePath(id)
    assert(fs.existsSync('public/' + path))
    return [
      'coriander-' + step,
      `<main class="botanical"><div class="photo-box"><img src="${path}" alt="${name}"></div>
      <b>${name}</b><i lang="en">${label}</i></main>`,
    ]
  })
}

export async function renderGallery(browser, address) {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    reducedMotion: 'reduce',
  })
  try {
    await page.route(address + '_gallery', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
    )
    await page.goto(address + '_gallery')
    for (const [path, content] of [
      ['cover', jacket()],
      ['spices', plate(spiceJar, 4, 'spice')],
      ['leaf-table', plate(leaves, 6, 'leaf')],
      ...coriander(),
    ]) {
      await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
        <base href="${address}"><style>${common}</style></head><body>${content}</body></html>`)
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (img) => img.decode()))
        await document.fonts.ready
        const main = document.querySelector('main')
        if (
          !main ||
          document.documentElement.scrollWidth !== 1600 ||
          !document.fonts.check('500 46px "Flora Leaf"')
        )
          throw new Error('Unexpected layout or unavailable atlas font')
      })
      const f = `docs/${path}.png`
      await page.locator('main').screenshot({ path: f, omitBackground: path.startsWith('coriander-'), animations: 'disabled' })
      console.log(f, fs.statSync(f).size)
      if (path === 'cover') {
        // Keep the site's link preview legible at 2:1 without stretching the type.
        await page.addStyleTag({ content: 'body {zoom:.8} .library {height:800px} .library .herb {top:55px}' })
        const preview = page.locator('.library')
        const { width, height } = await preview.boundingBox()
        assert.equal(width, 1280)
        assert.equal(height, 640)
        await preview.screenshot({path: 'public/social.png', animations: 'disabled'})
      }
    }
  } finally {
    await page.close()
  }
}
