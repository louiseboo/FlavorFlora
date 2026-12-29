import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { preview } from 'vite'
import { picturePath } from '../src/picture-path.js'
import { stories } from '../src/stories.js'
import { stops } from '../src/garden-stops.js'
import { fieldNotes } from '../src/field-notes.js'

const read = (path) => fs.readFileSync(path, 'utf8')
const credits = JSON.parse(read('public/data/plateCredits.json'))
const words = new Map(
  fs
    .readdirSync('src/i18n')
    .filter((name) => name.endsWith('.txt'))
    .map((name) => read('src/i18n/' + name))
    .join('\n')
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split('|'))
    .map((row) => [row[0], row]),
)
const site = process.env.FLORA_URL
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const url = process.env.FLORA_URL || 'http://127.0.0.1:' + site.httpServer.address().port + '/'
const browser = await chromium.launch({
  channel: process.env.BROWSER || (fs.existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined),
})
const issues = []
let visits = 0,
  scans = 0
const inspect = async (page, label) => {
  await page.evaluate(() => document.fonts.ready)
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  scans++
  for (const v of axe.violations)
    issues.push([label, v.id, v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary.slice(-190)])])
}
async function swipe(loc, toLeft = true) {
  await loc.evaluate((target, left) => {
    const fire = (name, x) => {
      const point = new Touch({ target, identifier: 11, clientX: x, clientY: 140 })
      target.dispatchEvent(
        new TouchEvent(name, {
          bubbles: true,
          cancelable: true,
          touches: name === 'touchstart' ? [point] : [],
          changedTouches: [point],
        }),
      )
    }
    fire('touchstart', left ? 220 : 55)
    fire('touchend', left ? 55 : 220)
  }, toLeft)
}
async function run(lang, width, offline = false) {
  const reduced = lang !== 'zh' || offline
  const context = await browser.newContext({
    viewport: { width, height: width < 500 ? 844 : 950 },
    hasTouch: width < 500,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    offline,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(18_000)
  const label = lang + ' ' + width + (offline ? ' offline' : '')
  page.on('pageerror', (e) => issues.push([label, e.message.slice(0, 160)]))
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push([label, r.status(), r.url().slice(0, 120)])
  })
  if (offline)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) issues.push([label, 'offline request', r.url().slice(0, 120)])
    })
  const find = (selector) => page.locator(selector)
  const click = (selector) => find(selector).first().click()
  const action = (name) => click('[data-act="' + name + '"]')
  const route = (path) =>
    page.evaluate((h) => {
      location.hash = h
    }, path)
  const visible = (sel) => find(sel).first().waitFor()
  const fit = async (name) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow <= 1, label + ' ' + name + ' overflow ' + overflow)
  }
  const checked = async (id, n) => {
    await visible('.hero[data-issue="' + id + '"][data-stop="' + n + '"] .coverPhoto')
    const current = await find('.hero').evaluate(async (root) => {
      const img = root.querySelector('.coverPhoto img')
      const initial = img.src
      try {
        await img.decode()
      } catch (err) {
        // decode() rejects when a successful full-size swap interrupts the
        // preview. Only that exact transition may have a second decode.
        if (
          err.name !== 'EncodingError' ||
          !initial.startsWith('data:image/webp;') ||
          img.src.startsWith('data:')
        )
          throw err
        await img.decode()
      }
      if (!img.complete || !img.naturalWidth || !img.isConnected) throw Error('Missing visible cover')
      return {
        url: img.src.startsWith('data:') ? null : img.getAttribute('src'),
        pictures: root.querySelectorAll('img').length,
        act: img.closest('button').dataset.act,
        caption: root.querySelector('.deck').textContent.trim(),
        alt: img.alt,
        pressed: [...root.querySelectorAll('.gardenStop[aria-pressed=true]')].map((el) => el.dataset.act),
        returning: root.querySelector('.tourHome').getAttribute('aria-pressed') === 'false',
        active: [...root.querySelectorAll('.plateNames [aria-pressed=true]')].map((el) => el.dataset.act),
        labels: [...root.querySelectorAll('.plateNames button')].map((el) => el.textContent.trim()),
        photograph: root.querySelector('.coverPhoto').getBoundingClientRect().bottom,
        controls: root.querySelector('.gardenScene').getBoundingClientRect().top,
        play: root.querySelector('.tourPlay').getBoundingClientRect().left,
        last: root.querySelector('.plateNames button:last-child').getBoundingClientRect().right,
        busy: root.querySelector('.openingPhoto').hasAttribute('aria-busy'),
      }
    })
    assert.equal(current.pictures, 1)
    assert.equal(current.busy, false)
    assert.equal(current.returning, n > 0)
    assert.deepEqual(current.active, ['gardenStop:' + n])
    assert.equal(new Set(current.labels).size, 4)
    assert.ok(current.controls >= current.photograph - 1, 'Controls must not cover the photograph')
    assert.ok(current.last <= current.play, label + ' · caption overlaps play')
    const names = [stories.find((s) => s.id === id).coverLabel, ...stops[id].map(([, , name]) => name)]
    const column = ['zh', 'en', 'ko', 'ja'].indexOf(lang)
    assert.deepEqual(
      current.labels,
      names.map((name) => {
        if (!column) return name
        return (words.get('图版·' + name) || words.get(name))[column]
      }),
    )
    assert.deepEqual(current.pressed, n ? ['gardenStop:' + n] : [])
    if (n) {
      const [photo, caption] = stops[id][n - 1]
      assert.ok(current.act.endsWith(':' + photo), current.act)
      if (current.url) assert.equal(current.url, './' + picturePath(photo))
      const actual = words.get(caption)[['zh', 'en', 'ko', 'ja'].indexOf(lang)]
      assert.equal(current.caption, actual, label + ' ' + id + ' ' + n + ' ' + current.caption)
      assert.equal(current.alt, actual)
      visits++
    } else {
      assert.equal(current.act, 'print:0')
      if (current.url)
        assert.equal(current.url, './journal/' + stories.find((s) => s.id === id).shots[0] + '.webp')
    }
    await fit(id + '/' + n)
  }
  const openPhoto = async (sel, photo) => {
    await click(sel)
    await visible('#zoom[open] .proofLine')
    const links = await find('#zoom .proofLine a').evaluateAll((a) => a.map((x) => x.getAttribute('href')))
    assert.ok(links.includes(credits[photo][4]) && links.includes(credits[photo][3]), photo)
    await find('#zoom .zoomview img')
      .first()
      .evaluate((el) => el.decode())
    await action('unzoom')
  }
  try {
    const root = offline ? pathToFileURL('食趣园.html').href : url
    await page.goto(root + '?lang=' + lang + '#cover/37', { waitUntil: 'domcontentloaded', timeout: 120_000 })
    await visible('.tourPlay')
    assert.equal(await page.locator('html').getAttribute('lang'), lang === 'zh' ? 'zh-CN' : lang)
    assert.equal(await find('.gardenArt, .millSails, .gardenSteam, .gardenFlight').count(), 0)
    assert.equal(await find('.plateNames button').count(), 4)
    assert.equal(await find('.plateNames [aria-pressed=true]').getAttribute('data-act'), 'gardenStop:0')
    const progress = () =>
      find('.plateNames [aria-pressed="true"] span').evaluate(
        (el) => getComputedStyle(el, '::after').animationName,
      )
    assert.equal(await progress(), 'none')
    for (const { id } of stories) {
      if (id !== 37) await route('cover/' + id)
      await checked(id, 0)
      for (const n of [1, 2, 3]) {
        await action('gardenStop:' + n)
        await checked(id, n)
        if (id === 37 && n === 2) {
          await openPhoto('.coverPhoto', stops[id][n - 1][0])
          if (!offline && ['zh', 'en'].includes(lang)) await inspect(page, label + ' garden')
        }
      }
    }
    await click('.tourHome')
    await checked(73, 0)
    await find('.gardenStop').evaluateAll((buttons) => {
      for (const i of [1, 2, 0, 2]) buttons[i].click()
    })
    await checked(73, 3)
    await swipe(find('.coverPhoto'), false)
    await checked(73, 2)
    await find('.gardenStop').nth(1).focus()
    await page.keyboard.press('ArrowLeft')
    await checked(73, 1)
    await page.keyboard.press('ArrowLeft')
    await checked(73, 0)
    assert.equal(await find('.tourHome:focus').count(), 1)
    await page.keyboard.press('ArrowLeft')
    await checked(73, 3)
    await action('gardenStop:0')
    await checked(73, 0)
    await click('.tourPlay')
    await checked(73, 1)
    assert.ok(await find('.hero.isPlaying').count())
    assert.equal(await progress(), reduced ? 'none' : 'reading')
    await click('.tourPlay')
    assert.equal(await find('.hero.isPlaying').count(), 0)
    assert.equal(await progress(), 'none')
    await click('.tourPlay')
    await checked(73, 2)
    if (!reduced) {
      await checked(73, 3)
      assert.equal(await find('.hero.isPlaying').count(), 0)
    }
    await route('plant/C79/seed')
    await visible('.growingPrint[data-act="openGrowth:C79:p1-1"]')
    await click('.plantSource summary')
    const links = await find('.plantSource a').evaluateAll((a) => a.map((el) => el.getAttribute('href')))
    for (const [, href] of fieldNotes.C79) assert.ok(links.includes(href), href)
    await fit('citations')
    await click('.plantSource summary')
    await click('.glassSwitch')
    await visible('.inspecting .glassLens')
    assert.equal(await find('.glassSwitch').getAttribute('aria-pressed'), 'true')
    const lens = find('.glassLens')
    await lens.locator('img').evaluate((i) => i.decode())
    if (!offline && ['zh', 'en'].includes(lang)) await inspect(page, label + ' loupe')
    const initial = await lens.evaluate((el) => el.style.transform)
    await find('.glassSwitch').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(
      (start) => document.querySelector('.glassLens')?.style.transform !== start,
      initial,
    )
    const track = find('.glassTrack')
    const box = await track.boundingBox()
    if (width >= 500) await page.mouse.move(box.x + 50, box.y + 50)
    else await page.touchscreen.tap(box.x + 50, box.y + 50)
    await page.waitForFunction(
      () =>
        document.querySelector('.glassLens').getBoundingClientRect().left <=
        document.querySelector('.glassTrack').getBoundingClientRect().left + 3,
    )
    assert.equal(await find('.plantFilm').getAttribute('data-at'), '0')
    await find('.glassSwitch').focus()
    await page.keyboard.press('Escape')
    assert.equal(await lens.count(), 0)
    await click('.glassSwitch')
    await openPhoto('.growingPrint > span', 'p1-1')
    await click('.glassSwitch')
    await click('.moleculeCue')
    await visible('#dialog[open] #dialogTitle')
    assert.ok((await find('#dialogTitle').innerText()).trim())
    await page.keyboard.press('Escape')
    await find('#dialog').waitFor({ state: 'hidden' })
    await click('.plantFilm')
    await visible('.growingSheet.isPlaying .plantFilm[data-at="1"]')
    await click('.plantFilm')
    assert.equal(await find('.growingSheet.isPlaying').count(), 0)
    assert.equal(
      await find('.moleculeCue').count(),
      0,
      'a seed cue must not follow the reader into the leaves',
    )
    await swipe(find('.growingPrint'))
    await visible('.plantFilm[data-at="2"]')
    await fit('sequence')
    await click('.glassSwitch')
    await click('.bud:last-child')
    assert.equal(await lens.count(), 0)
    await route('plant/C104/powder')
    await visible('.growingPrint[data-act="openGrowth:C104:p39-37"]')
    await fit('cocoa')
    console.log(
      'OK ·',
      label,
      '· 10 tours, zoom and attribution, playback, swipe, loupe, references and molecule',
    )
  } finally {
    await context.close()
  }
}
// A slow visit must open on the same masthead, never a second illustration.
// Hold the app and then every full photograph back independently.
async function slowOpening() {
  const page = await browser.newPage({ viewport: { width: 375, height: 804 }, reducedMotion: 'reduce' })
  let loadScript, loadImages
  const script = new Promise((resolve) => {
    loadScript = resolve
  })
  const images = new Promise((resolve) => {
    loadImages = resolve
  })
  try {
    await page.route('**/assets/*.js', async (route) => {
      await script
      await route.continue()
    })
    await page.route('**/*.webp', async (route) => {
      await images
      await route.continue()
    })
    await page.goto(url + '?lang=en#cover/37', { waitUntil: 'commit' })
    await page.locator('.bookOpening').waitFor({ timeout: 4000 })
    const opening = page.locator('.bookOpening')
    const first = await opening.locator('.wordmark').evaluate(async (el) => {
      await document.fonts.ready
      return [el.textContent, getComputedStyle(el).fontFamily, el.getBoundingClientRect().width]
    })
    assert.equal(first[0], 'FlavorFlora')
    assert.equal(await opening.locator('img,svg').count(), 0)
    assert.equal(await opening.evaluate((el) => getComputedStyle(el, '::after').backgroundImage), 'none')
    assert.ok(!(await page.evaluate(() => document.documentElement.innerHTML.includes('promenade.webp'))))
    loadScript()
    await page.locator('.plateNames').waitFor()
    assert.equal(await page.locator('.bookOpening').count(), 0)
    const live = await page
      .locator('.hero .wordmark')
      .evaluate((el) => [el.textContent, getComputedStyle(el).fontFamily, el.getBoundingClientRect().width])
    assert.deepEqual(live, first)
    const img = page.locator('.coverPhoto img')
    await img.evaluate((el) => el.decode())
    assert.ok(await img.evaluate((el) => el.src.startsWith('data:image/webp;') && el.naturalWidth > 0))
    for (const n of [1, 2, 3, 1]) {
      await page
        .locator('.gardenStop')
        .nth(n - 1)
        .click()
      await page.locator('.hero[data-stop="' + n + '"]').waitFor({ timeout: 2000 })
      assert.ok(await img.evaluate((el) => el.complete && el.naturalWidth > 0))
      assert.equal(await img.getAttribute('alt'), await page.locator('.deck').textContent())
    }
    loadImages()
    await page.waitForFunction(
      () => document.querySelector('.coverPhoto img').naturalWidth > 200,
      {},
      { timeout: 7000 },
    )
    assert.match(await img.getAttribute('src'), /photos\/37-g3.webp$/)
    assert.equal(await page.locator('.hero').getAttribute('data-stop'), '1')
    console.log(
      'OK · slow opening, matching mastheads and 4 requested views before full downloads, no stale completion',
    )
  } finally {
    loadScript()
    loadImages()
    await page.close()
  }
}

try {
  if (!process.env.FLORA_URL) await slowOpening()
  for (const [lang, width] of [
    ['zh', 1440],
    ['en', 375],
    ['ko', 390],
    ['ja', 320],
  ])
    await run(lang, width)
  if (!process.env.FLORA_URL) await run('zh', 390, true)
  assert.deepEqual(issues, [])
  console.log('OK ·', visits, 'paired views ·', scans, 'axe scans')
} finally {
  await browser.close()
  await site?.close()
}
