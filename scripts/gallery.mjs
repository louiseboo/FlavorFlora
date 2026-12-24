// Book jacket and specimen plates for GitHub. All specimens come from the
// atlas itself. The site preview still credits and shows the lemon photograph.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { sequences } from '../src/seed-stories.js'
import { picturePath } from '../src/picture-path.js'

const entries = fs.readFileSync('src/entries.txt', 'utf8').split('\n')
const [paper, ink, brass] = ['#f8f6eb', '#10382c', '#885729']
const type = fs.readFileSync('src/style.css', 'utf8').split(':root')[0]

// [edition number, centre x, centre y, bounding square, angle in degrees]
// Positions are in the coordinate system of a 1600 × 844 book jacket.
const border = [
  [1, 121, 102, 291, 12],
  [8, 334, 68, 142, -21],
  [37, 540, 52, 215, 24],
  [10, 783, 76, 226, 28],
  [3, 1016, 84, 168, -30],
  [5, 1211, 72, 210, 14],
  [33, 1403, 93, 307, 17],
  [7, 1576, 192, 198, 61],
  [13, 40, 354, 258, -58],
  [2, 209, 367, 225, -25],
  [18, 104, 539, 147, 5],
  [11, 228, 693, 208, -37],
  [29, 22, 767, 255, -4],
  [34, 407, 777, 226, 12],
  [21, 653, 782, 209, 45],
  [6, 866, 782, 179, 38],
  [38, 1059, 802, 185, -12],
  [4, 1266, 741, 250, 4],
  [20, 1504, 756, 211, -7],
  [49, 1542, 496, 242, -52],
  [17, 1395, 561, 144, 20],
  [9, 1397, 323, 173, 31],
]
const spiceJar = [3, 15, 11, 17, 18, 19, 20, 8]
const leaves = [26, 27, 25, 29, 30, 28, 32, 31, 1, 22, 4, 5]

const common = `
  ${type}
  * { box-sizing:border-box }
  html,body { margin:0;padding:0;color:${ink};background:${paper} }
  body { font:500 32px/1.25 'Flora Leaf','Journal Song',serif }
  main { position:relative;overflow:hidden;width:1600px }
  img { object-fit:contain;filter:drop-shadow(3px 7px 6px #28271617) }
  .library { height:844px;display:grid;place-items:center;background:radial-gradient(ellipse,#fcfbf2 22%,#f6f3e7 92%) }
  .library img {position:absolute;display:block;transform:translate(-50%,-50%) rotate(var(--turn)) }
  .mast {display:flex;flex-direction:column;align-items:center;margin:0 0 2px;text-align:center;position:relative}
  .cn {display:flex;align-items:center;gap:38px;padding-left:12px;font-size:69px;font-weight:600;letter-spacing:12px}
  .cn:before,.cn:after {content:'';width:115px;height:2px;background:#9c8655}
  h1 {font:500 210px/1.17 'Journal Roman',Georgia,serif;letter-spacing:-.028em;margin:3px 0 28px}
  .motto {font-size:46px;font-weight:530;letter-spacing:.063em;text-indent:1em}
  .drawer {display:grid;gap:10px 22px;padding:32px 45px 36px;background:#f8f6ed}
  .plant {margin:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:18px 0 27px}
  .plant img {height:235px;width:100%;object-fit:contain;margin:0 0 13px}
  .plant b {font-size:39px;font-weight:600;letter-spacing:.04em}
  .plant i {font:italic 480 32px/1.24 'Flora Italic',Georgia,serif;color:${brass};margin-top:1px}
  .leaf .plant {padding:32px 0 30px}
  .leaf img {transform:rotate(-44deg) scale(.84);margin:0 0 22px}
  .leaf b {font-size:34px}
  .leaf i {font-size:30px}
  .botanical {width:480px;text-align:center;background:#f8f6ed;padding-bottom:22px}
  .botanical img {display:block;height:416px;width:100%;object-fit:cover;filter:none}
  .botanical b {display:block;margin:20px 0 0;font-size:52px;font-weight:600;letter-spacing:.055em}
  .botanical i {font:italic 450 39px/1.2 'Flora Italic',Georgia,serif;color:${brass}}
`

function jacket() {
  const specimens = border
    .map(
      ([number, x, y, size, angle]) =>
        `<img src="art/${number}.webp" alt="" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;--turn:${angle}deg">`,
    )
    .join('')
  return `<main class="library">
    ${specimens}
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
      `<main class="botanical"><img src="${path}" alt="${name}">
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
      await page.locator('main').screenshot({ path: f, animations: 'disabled' })
      console.log(f, fs.statSync(f).size)
    }
  } finally {
    await page.close()
  }
}
