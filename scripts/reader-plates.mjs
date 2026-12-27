// GitHub's printed plates use the atlas fonts and its own assets. See SOURCES.md.
// Run from the repository root. No server, external fonts or API keys required.
import { readFileSync, existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { chromium } from 'playwright'

const read = (name) => readFileSync(name, 'utf8')
const fontCSS = read('src/style.css').split(':root')[0]
const common = `${fontCSS}
*{box-sizing:border-box} html,body,h1,h2,h3,p,figure{margin:0}
body{font:500 40px/1.2 'Flora Leaf','Journal Song',serif;color:#12392d}
img{display:block}main{width:max-content;position:relative;isolation:isolate;overflow:hidden}
i{font:italic 470 1em/1.1 'Flora Italic',serif}
`
const entries = read('src/entries.txt')
  .split(/\r?\n/)
  .map((s) => s.split('|'))
const browser = await chromium.launch(
  process.env.BROWSER
    ? { channel: process.env.BROWSER }
    : existsSync('/Applications/Google Chrome.app')
      ? { channel: 'chrome' }
      : {},
)
const page = await browser.newPage({ viewport: { width: 1650, height: 1000 } })
await page.route('**/*', (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== 'https://press.test') return route.abort()
  if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
  const path = resolve('public', '.' + url.pathname)
  if (!path.startsWith(resolve('public') + sep) || !existsSync(path)) return route.abort()
  return route.fulfill({ path })
})
await page.goto('https://press.test/')
async function typeset(css, html, title = 'FlavorFlora') {
  await page.setContent(
    `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title}</title><style>${common}${css}</style></head><body>${html}</body></html>`,
  )
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()))
    await document.fonts.ready
    for (const font of document.fonts) if (font.status === 'error') throw Error(font.family)
  })
}
async function frame(css, html) {
  await typeset(css, html)
  return page.locator('main').screenshot({ animations: 'disabled' })
}
async function publish(name, frames, delay, quality = 89) {
  const still = 'docs/' + name + '-still.webp'
  const file = 'docs/' + name + '.webp'
  const { width, height } = await sharp(frames[0]).metadata()
  await sharp(frames[0]).webp({ quality: 93 }).toFile(still)
  const pixels = []
  for (const f of frames) {
    const rgb = await sharp(f).removeAlpha().raw().toBuffer()
    assert.equal(rgb.length, width * height * 3)
    pixels.push(rgb)
  }
  const raw = { width, height: height * frames.length, pageHeight: height, channels: 3 }
  const info = await sharp(Buffer.concat(pixels), { raw })
    .webp({ quality, loop: 0, delay, effort: 5 })
    .toFile(file)
  const meta = await sharp(file, { animated: true }).metadata()
  assert.equal(meta.pages, frames.length)
  console.log(file, width, height, meta.pages, Math.round(info.size / 1024) + ' KiB')
}

// The spice on the left and the old botanical plate always turn together.
const spreads = [
  [37, '37-2', '柠檬', 'Lemon', 1.04, 0, 0],
  [11, '11-3', '肉桂', 'Cassia', 1.13, -1, -4],
  [53, '53-2', '香草荚', 'Vanilla', 1.11, -2, -3],
  [3, '3-1', '八角', 'Star anise', 1.37, 1, -1],
  [1, '1-3', '香菜', 'Coriander', 1.11, -1, -4],
]
const coverStyle = `
.jacket{width:1600px;height:660px;--gold:#e8cd94;background:radial-gradient(ellipse at 14% 20%,#174d39,#0a382d 50%,#05291f);color:#fffae9}
.jacket:after{position:absolute;inset:0;content:'';pointer-events:none;background:repeating-linear-gradient(95deg,#ffe8b908 0 1px,transparent 2px 4px),repeating-linear-gradient(5deg,transparent 0 2px,#0d190a0c 3px 4px)}
.page{position:absolute;inset:0 0 0 58%;overflow:hidden;background:#fbf4dd}
.page img{width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply}
.page:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#2a1d095e,#3d310b14 3%,#fff2c917 9%,transparent 20%,transparent 86%,#a2813b18 99%,#ffeab788)}
.spine{position:absolute;left:58%;top:0;bottom:0;width:60px;transform:translateX(-100%);background:linear-gradient(to left,#07160f8c,transparent 75%)}
.edition{position:absolute;top:78px;left:78px;display:flex;align-items:center;gap:28px;color:var(--gold);font-size:55px;letter-spacing:.13em;font-weight:550}
.edition:after{content:'';height:2px;background:#d1b77a;width:113px}
.jacket h1{font:500 159px/1.07 'Journal Roman',serif;letter-spacing:-.031em;position:absolute;left:68px;top:177px}
.jacket p{position:absolute;top:370px;left:78px;font-size:37px;letter-spacing:.045em}
.fig{position:absolute;left:80px;bottom:67px;display:flex;align-items:baseline;gap:25px}
.fig b{font:500 42px 'Journal Roman',serif;color:var(--gold)}
.fig b:after{content:'';display:inline-block;border-top:2px solid var(--gold);width:70px;vertical-align:middle;margin-left:25px}
.fig span{font-size:43px;letter-spacing:.06em}
.fig i{font-size:43px;color:#f6e0b1}
.sample{position:absolute;width:443px;height:402px;object-fit:contain;bottom:0;left:698px;filter:drop-shadow(13px 20px 13px #261d0a52)}
.compact{width:884px;height:816px}
.compact .page{inset:43% 0 0 42%;transform:rotate(-7deg) translate(16px,16px);transform-origin:75% 75%;box-shadow:0 8px 36px #00150daf;border:14px solid #f8f0d6}
.compact .spine{display:none}
.compact .edition{top:48px;left:55px;font-size:50px}
.compact h1{left:44px;top:110px;font-size:149px}
.compact p{top:288px;left:54px;font-size:39px}
.compact .sample{width:396px;height:342px;left:47px;bottom:96px}
.compact .fig{left:54px;bottom:43px;gap:17px}
.compact .fig b,.compact .fig i{display:none}
.compact .fig span{font-size:49px;color:var(--gold)}
`
async function cover(compact) {
  const frames = []
  for (const [index, [art, plate, zh, en, scale, x, y]] of spreads.entries()) {
    const markup = `<main class="jacket ${compact ? 'compact' : ''}">
      <div class="page"><img src="/photos/${plate}.webp" style="transform:scale(${scale}) translate(${x}%,${y}%)"></div><div class="spine"></div>
      <div class="edition">食趣园</div><h1>FlavorFlora</h1><p>懂得吃，也是一种高级的审美。</p>
      <div class="fig"><b>0${index + 1}</b><span>${zh}</span><i>${en}</i></div>
      <img class="sample" src="/art/${art}.webp"></main>`
    frames.push(await frame(coverStyle, markup))
  }
  await publish(
    compact ? 'jacket-small' : 'jacket',
    frames,
    frames.map(() => 2900),
  )
}

// Each cell uses a real slice from the same archive as the interactive viewer.
// Progress tracks the selected image index, not the thickness of the specimen.
async function tomography() {
  const scans = [
    ['R140', '朝鲜蓟', 'Artichoke'],
    ['C301', '宜昌橙', 'Ichang papeda'],
    ['K198', '苹果', 'Apple'],
  ].map(([id, zh, en]) => {
    const scan = JSON.parse(read('public/data/scan-' + id + '.json'))
    assert.equal(scan.doi, '10.5281/zenodo.15684909')
    return { zh, en, images: scan.axes[0].images }
  })
  const css = `.film{background:#070b0a;color:#f8f4e4;padding:16px 26px 33px;display:flex}
  .specimen{width:405px;text-align:center}
  .specimen img{width:389px;height:357px;object-fit:contain;margin:auto;mix-blend-mode:screen}
  .spots{margin:5px auto 24px;display:flex;justify-content:space-between;align-items:center;width:75%;height:21px}
  .spots b{width:2px;height:8px;background:#797364}.spots b:nth-child(5n+1){height:15px}
  .spots b.hot{height:21px;width:4px;background:#ffe198}
  .specimen span{font-size:41px;letter-spacing:.06em}.specimen i{display:block;color:#dbcca4;font-size:36px;margin-top:6px}`
  const frames = []
  for (let n = 0; n < 20; n++) {
    const t = (n + 10) % 20
    const cells = scans.map(({ zh, en, images }) => {
      const i = Math.round((t * (images.length - 1)) / 19)
      const ticks = images.map((_, j) => (j === i ? '<b class="hot"></b>' : '<b></b>')).join('')
      return `<figure class="specimen">
        <img src="data:image/webp;base64,${images[i]}">
        <div class="spots">${ticks}</div><span>${zh}</span><i>${en}</i></figure>`
    })
    frames.push(await frame(css, `<main class="film">${cells.join('')}</main>`))
  }
  await publish(
    'sections',
    frames,
    frames.map((_, i) => (i === 0 || i === 1 ? 930 : i === 10 ? 180 : 245)),
    82,
  )
}

// The first two pages can be printed without the keys. Each answer links to its
// atlas entry. The illustrations are the same ones used at the specimen table.
const exercises = [
  {
    title: '菜篮里的叶子',
    en: 'Leaves',
    question: '香菜和欧芹，你能找出这两位近亲吗？',
    english: 'Which two are cilantro and parsley?',
    link: 'board',
    answers: '图中香菜的裂片圆钝，欧芹的更尖。再翻开这两株植物的详卡，看看它们开的花像不像。',
    items: [
      [26, '叶缘层层卷起'],
      [29, '红色叶脉通向叶柄'],
      [30, '边缘的缺口很深'],
      [1, '下部叶片的裂片圆钝'],
      [10, '枝上长满细长的叶'],
      [31, '叶片像箭头'],
      [7, '一对叶子面对面长'],
      [4, '叶面皱，边缘有小齿'],
      [22, '这枝平叶欧芹的裂片较尖'],
      [13, '叶子细得像一把线'],
      [5, '这片紫苏叶有粗锯齿'],
      [25, '叶片宽，叶柄长'],
    ],
  },
  {
    title: '香料罐里的花',
    en: 'Spices',
    question: '哪一味是还没开的花蕾？哪一味取自树皮？',
    english: 'Which is a flower bud? Which is bark?',
    link: 'pantry/spice',
    answers: '整枚丁香都是干花蕾。再看看肉桂的断面，树皮卷成了几圈？',
    items: [
      [3, '果实　通常有八个角'],
      [54, '柱头　花里细细的红丝'],
      [23, '叶　干后依然看得清叶脉'],
      [11, '树皮　干燥后卷成筒'],
      [18, '果实　绿壳里有深色种子'],
      [15, '果实　干后表面起皱'],
      [19, '根茎　切面是橙黄色的'],
      [20, '种仁　切面有大理石纹'],
      [8, '果皮　开裂的红褐色小壳'],
      [14, '果实　细长，有纵棱'],
      [17, '花蕾　像一枚小钉子'],
      [53, '果实　来自一种兰花'],
    ],
  },
]
const printCSS = `
@page{size:A4;margin:0}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font-size:12pt}
.sheet{width:210mm;height:296mm;break-after:page;padding:12mm 14mm 10mm;display:flex;flex-direction:column}
.sheet:last-child{break-after:auto}
a{color:inherit;text-decoration:none}
header,footer,h2,.prompt,.answer,.slot{display:flex;align-items:baseline}
header{border-bottom:1.2pt solid;padding-bottom:2.2mm;gap:3mm;letter-spacing:.06em;font-size:13pt}
header a{letter-spacing:-.02em;font:500 19pt 'Journal Roman',serif}
header span{margin-left:auto;font-size:11pt;color:#754a1c}
h2{margin:5mm 0 3mm;font-weight:600;font-size:25pt;letter-spacing:.05em;line-height:1.17;gap:4mm}
h2 i{font-size:24pt;letter-spacing:0;color:#875726}
.prompt{justify-content:space-between;font-size:11.5pt;line-height:1.55}
.prompt i{font-size:12pt;color:#344f42}
.grid{display:grid;flex:1;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);margin:4mm 0;border-top:.55pt solid #8e9884}
.tile{border-bottom:.55pt solid #a9af9d;display:flex;flex-direction:column;align-items:center;justify-content:center}
.tile img{width:49mm;height:35mm;object-fit:contain}
.tile .slot,.answer{width:54mm;gap:2.5mm;justify-content:center;margin-top:1.4mm}
.number{font:500 12pt/1.23 'Journal Roman';color:#84511e}
.slot:after{content:'';border-bottom:.6pt solid #567061;width:35mm}
.answer{font-weight:600;font-size:12pt;line-height:1.17}
.answer i{font-size:10.8pt}
.tile small{font-size:9pt;margin-top:1.6mm;color:#364d40}
.key img{height:29mm}
footer{font:470 8.7pt/1.55 'Flora Sans',sans-serif;justify-content:space-between}
footer a{color:#6f4c24;text-decoration:underline;text-underline-offset:1.1mm}

`
async function workshop() {
  const root = 'https://louiseboo.github.io/FlavorFlora/'
  let html = ''
  for (const key of [false, true])
    for (const [i, ex] of exercises.entries()) {
      const number = i + (key ? 3 : 1)
      const grid = ex.items
        .map(([art, hint], n) => {
          let [zh, en] = entries[art - 1]
          if (art === 1) en = 'Cilantro'
          if (art === 11) en = 'Cassia'
          const index = `<span class="number">${String(n + 1).padStart(2, '0')}</span>`
          const picture = `<img src="/art/${art}.webp" alt="${key ? zh : '图 ' + (n + 1)}">`
          return key
            ? `<a class="tile" href="${root}#food/${art}">${picture}
       <div class="answer">${index}${zh} <i>${en}</i></div><small>${hint}</small></a>`
            : `<div class="tile">${picture}<div class="slot">${index}</div></div>`
        })
        .join('')
      html += `<section class="sheet ${key ? 'key' : ''}">
      <header><a href="${root}">FlavorFlora</a> 食趣园<span>${key ? '答案　Answer key' : '观察　Field sheet'}　0${number} / 04</span></header>
      <h2>${ex.title} <i>${ex.en}</i></h2>
      <p class="prompt">${key ? ex.answers : ex.question + '<i>' + ex.english + '</i>'}</p>
      <div class="grid">${grid}</div>
      <footer><span>${key ? '点图看实物与资料。' : '写下食材名，答案见第 ' + (i + 3) + ' 页。'}AI 示意图，非等比例，请勿据图采食。</span>
        <a href="${root}#${ex.link}">louiseboo.github.io/FlavorFlora</a></footer>
    </section>`
    }
  await typeset(printCSS, html, '食趣园 FlavorFlora · 餐桌上的植物课 / Leaves & Spices')
  await page.emulateMedia({ media: 'print' })
  const overset = await page
    .locator('.sheet,.tile,.answer,.prompt')
    .evaluateAll((els) =>
      els
        .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
        .map((e) => e.innerText),
    )
  assert.deepEqual(overset, [])
  await page.pdf({ path: 'docs/table.pdf', preferCSSPageSize: true, printBackground: true, tagged: true })
  await page.emulateMedia({ media: 'screen' })
  console.log('docs/table.pdf')
}

// Keep the numbers in the README game and on the printed sheets identical.
async function puzzle() {
  const cards = exercises[0].items.map(
    ([id], i) => `<figure>
      <img src="/art/${id}.webp"><div>${String(i + 1).padStart(2, '0')}</div></figure>`,
  )
  const css = `.board{display:grid;grid-template-columns:repeat(6,236px);padding:30px 28px;background:#f6f3e9;row-gap:27px}
  .narrow{grid-template-columns:repeat(4,236px)}
  .board figure{display:grid;justify-items:center;gap:10px}
  .board img{width:204px;height:194px;object-fit:contain;filter:drop-shadow(4px 7px 4px #2a210c18)}
  .board figure div{font:500 35px/1.1 'Journal Roman';color:#62451e;display:flex;align-items:center;gap:14px}
  .board figure div:after,.board figure div:before{content:'';border-top:1.5px solid #bdaf92;width:34px}`
  for (const mobile of [false, true]) {
    const sheet = await frame(css, `<main class="board ${mobile ? 'narrow' : ''}">${cards.join('')}</main>`)
    await sharp(sheet)
      .webp({ quality: 93 })
      .toFile('docs/' + (mobile ? 'leaves-small' : 'leaves-wide') + '.webp')
  }
}

// Use both archived RDKit structures. Flipping a drawing would lose the
// distinct wedge / dash notation in the two source diagrams.
async function aroma() {
  const pairs = [
    [4, 439570, 'R'],
    [59, 16724, 'S'],
  ]
  const compounds = JSON.parse(read('src/molecules.json'))
  const cells = pairs.map(([art, cid, isomer]) => {
    const m = compounds.find((row) => row.cid === cid)
    assert(m.plates.includes(art) && m.name === isomer + '-香芹酮')
    const [zh, en] = entries[art - 1]
    return `<figure>
      <div class="crop"><img src="/art/${art}.webp"><p>${zh} <i>${en}</i></p></div>
      <div class="chem"><img src="/structures/${cid}.svg"><p><i>(${isomer})-Carvone</i></p></div>
    </figure>`
  })
  const css = `.pair{display:flex;font-size:42px;line-height:1.3;background:#f1f3e9}
    .pair figure{width:797px;display:flex;align-items:center;justify-content:center;padding:37px 0 42px 24px}
    .pair figure+figure{flex-direction:row-reverse;background:#f8f1e2;padding:37px 24px 42px 0}
    .pair .crop,.pair .chem{display:grid;justify-items:center}
    .pair .crop{width:315px}
    .pair .crop img{width:300px;height:290px;object-fit:contain;filter:drop-shadow(6px 9px 6px #39220d12)}
    .pair .crop i{color:#6d4f27;font-size:.89em}
    .pair .chem img{width:455px;height:290px;object-fit:contain}
    .pair p{margin-top:14px}
    .small{flex-direction:column} .small figure+figure{flex-direction:row;padding:37px 0 42px 24px}`
  for (const mobile of [false, true]) {
    const plate = await frame(css, `<main class="pair ${mobile ? 'small' : ''}">${cells.join('')}</main>`)
    await sharp(plate)
      .webp({ quality: 95 })
      .toFile('docs/' + (mobile ? 'carvone-small' : 'carvone-wide') + '.webp')
  }
}

// The chapter opener uses the same type, ingredient illustrations and Latin
// names as the atlas. A phone gets its own crop instead of tiny captions.
async function frontispiece() {
  const names = new Map(read('docs/folios.tsv').trim().split('\n').map(line => {
    const [,name,,scientific] = line.split('\t')
    return [name, scientific]
  }))
  const specimens = [8, 15, 37].map(id => {
    const [name] = entries[id - 1]
    const scientific = names.get(name)
    assert(scientific)
    return `<figure><img src="/art/${id}.webp"><figcaption>${name}<i>${scientific}</i></figcaption></figure>`
  }).join('')
  const css = `
    .title{width:1600px;padding:42px 59px 51px;background:#f8f6ec;color:#10382c;text-align:center}
    .mast{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #234d3b;padding-bottom:24px}
    .mast h1{font:500 222px/1 'Journal Roman',serif;letter-spacing:-.029em;margin-left:-9px}
    .mast b{display:block;font:600 84px/1.12 'Flora Leaf','Journal Song',serif;letter-spacing:.11em;text-indent:.11em}
    .mast span{font-size:40px;display:block;margin-top:17px}
    .group{display:flex;align-items:flex-end;margin-top:32px}
    .group figure{width:33.3333%}
    .group img{object-fit:contain;width:340px;height:319px;margin:0 auto 21px;filter:drop-shadow(4px 10px 8px #402c121e)}
    .group figure:last-child img{transform:scale(1.06)}
    .group figure:first-child img{transform:scale(.91)}
    figcaption{font-size:46px}figcaption i{color:#79562e;display:block;font-size:39px;margin-top:5px}
    .narrow{width:936px;padding:35px 30px 36px}
    .narrow .mast h1{font-size:139px;margin-left:-4px}
    .narrow .mast b{font-size:65px;letter-spacing:.025em}
    .narrow .mast span,.narrow i{display:none}
    .narrow .group img{width:269px;height:239px;margin-bottom:17px}
    .narrow figcaption{font-size:47px}`
  for (const narrow of [false, true]) {
    const image = await frame(css, `<main class="title ${narrow ? 'narrow' : ''}">
      <div class="mast"><h1>FlavorFlora</h1><div><b>食趣园</b><span>餐桌上的植物图鉴</span></div></div>
      <div class="group">${specimens}</div></main>`)
    await sharp(image).webp({ quality: 94 }).toFile('docs/pepper' + (narrow ? '-small' : '') + '.webp')
  }
}

// Print the live dial, including its selected sector. Read examples from
// the same reference table as the interactive wheel; never re-key labels.
async function tasting() {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, watch: null, hmr: false }, appType: 'custom',
    optimizeDeps: { noDiscovery: true } })
  try {
    const { families } = await vite.ssrLoadModule('/src/wheel.js')
    const { references } = await vite.ssrLoadModule('/src/wheel-guide.js')
    const { wheelButtons } = await vite.ssrLoadModule('/src/wheel-dial.js')
    const css = `${read('src/style.css')}${read('src/wheel.css')}
      .taste *{animation:none!important;transition:none!important}
      main.taste{display:flex;align-items:center;justify-content:space-between;background:var(--paper);width:1600px;padding:28px 61px 28px 30px}
      .taste .roulette{width:873px;flex-shrink:0}
      .taste aside{width:594px;display:block;text-align:left}
      .taste h2{display:flex;gap:32px;align-items:baseline;font:590 84px/1.18 var(--display);margin:0 0 19px;padding:0 0 31px;border-bottom:2px solid var(--ink)}
      .taste h2 i{color:var(--brass);font-size:59px}
      .taste figure{display:flex;align-items:center;gap:49px;padding:12px 16px;height:207px}
      .taste figure img{width:183px;height:179px;object-fit:contain;filter:drop-shadow(4px 9px 6px #402c1218)}
      .taste figure+figure{border-top:2px solid var(--line)}
      .taste figcaption{font:560 51px/1.26 var(--display)}
      .taste figcaption i{display:block;font-size:41px;color:var(--muted)}
      .taste.narrow{display:block;width:936px;padding:24px 24px 34px}
      .narrow .roulette{width:100%}
      .narrow .sector{font-size:3.8cqw}.narrow .descriptor,.narrow .rimLabel{font-size:3.23cqw}
      .narrow .spin span{font-size:3.28cqw}
      .narrow aside{width:100%;display:grid;grid-template-columns:repeat(3,1fr)}
      .narrow h2{grid-column:1/-1;justify-content:center;padding:0 0 18px;font-size:59px;margin:10px 24px}
      .narrow h2 i{font-size:50px}
      .narrow figure{padding:0;gap:0;flex-direction:column;height:auto}
      .narrow figure+figure{border:0}
      .narrow figure img{height:164px}
      .narrow figcaption{font-size:42px;text-align:center}
      .narrow figcaption i{font-size:36px}`
    for (const narrow of [false, true]) {
      const frames = []
      for (const [tag, en] of [['柑橘','Citrus'], ['木香','Woody'], ['坚果','Nutty']]) {
        const family = families.findIndex(group => group[3].includes(tag))
        const selection = { family, tag }
        const chart = wheelButtons(families, selection, narrow)
        const samples = references[tag].map(id => {
          const [name, english] = entries[id - 1]
          return `<figure><img src="/art/${id}.webp"><figcaption>${name}<i>${english}</i></figcaption></figure>`
        }).join('')
        frames.push(await frame(css, `<main class="taste ${narrow ? 'narrow' : ''}">${chart}
          <aside><h2>${tag}<i>${en}</i></h2>${samples}</aside></main>`))
      }
      await publish('taste' + (narrow ? '-small' : ''), frames, [4600, 3900, 3900], 89)
    }
  } finally {
    await vite.close()
  }
}


// A full-width apple on phones makes the two adjacent seeds visible.
// Print the archive's actual slice position, not a frame counter.
async function appleScan() {
  const scan = JSON.parse(read('public/data/scan-K198.json'))
  assert.equal(scan.doi, '10.5281/zenodo.15684909')
  const { images, positions } = scan.axes[0]
  const selected = [735, 794, 853, 911, 970, 911, 853, 794, 735, 676, 617, 559, 617, 676]
  const css = `.apple{width:632px;background:#070b0a;color:#f8f4e4;padding:12px 40px 31px}
    .apple img{width:520px;height:504px;object-fit:contain;margin:auto;mix-blend-mode:screen}
    .rule,.caption{display:flex;align-items:center;justify-content:space-between}
    .rule{height:20px;margin:2px 0 22px}
    .rule b{width:2px;height:8px;background:#8b8369}
    .rule b:nth-child(5n+1){height:15px}
    .rule b.active{height:20px;width:4px;background:#ffe198}
    .caption{font:500 35px/1.15 'Flora Sans',sans-serif}
    .caption i{font-size:38px;color:#dbcca4}
    .caption span{font:550 37px/1 'Flora Leaf','Journal Song',serif}`
  const cache = new Map()
  for (const n of new Set(selected)) {
    const index = positions.indexOf(n)
    assert(index >= 0)
    const ticks = positions.map(p => p === n ? '<b class="active"></b>' : '<b></b>').join('')
    cache.set(n, await frame(css, `<main class="apple">
      <img src="data:image/webp;base64,${images[index]}">
      <div class="rule">${ticks}</div><div class="caption"><span>苹果 <i>Apple</i></span><i>${index+1} / ${positions.length}</i> Y · ${String(n).padStart(4, '0')}</div></main>`))
  }
  await publish('sections-small', selected.map(n => cache.get(n)),
    selected.map((n, i) => i < 2 ? 1350 : n === 735 || n === 794 ? 560 : 255), 82)
}


const all = process.argv.length === 2
try {
  if (all || process.argv.includes('apple')) await appleScan()
  if (all || process.argv.includes('pepper')) await frontispiece()
  if (all || process.argv.includes('taste')) await tasting()
  if (all || process.argv.includes('cover')) {
    await cover(false)
    await cover(true)
  }
  if (all || process.argv.includes('scan')) await tomography()
  if (all || process.argv.includes('print')) await workshop()
  if (all || process.argv.includes('quiz')) await puzzle()
  if (all || process.argv.includes('aroma')) await aroma()
} finally {
  await browser.close()
}
