import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { preview } from 'vite'
import { stories } from '../src/stories.js'
import { sequences } from '../src/seed-stories.js'

const site = process.env.FLORA_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = process.env.FLORA_URL || 'http://127.0.0.1:' + site.httpServer.address().port + '/'
const channel = process.env.BROWSER || (fs.existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined)
const browser = await chromium.launch({ channel })
const errors = []
const edition = {
  en: ['en', 'Lemon zest', 'Coriander', 'Journal Roman'],
  ko: ['ko', '레몬 껍질', '고수', 'Flora Myeongjo'],
  ja: ['ja', 'レモンの皮', 'パクチー', 'Flora Mincho'],
  zh: ['zh-CN', '柠檬皮', '香菜', ''],
}
let screens = 0, scans = 0

async function run(offline) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(12_000)
  page.setDefaultNavigationTimeout(90_000)
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 180)))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url().slice(0, 150)])
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && (offline || new URL(r.url()).origin !== new URL(base).origin))
      errors.push('Unexpected network request ' + r.url().slice(0, 140))
  })
  const pick = (code, where = 'header') => page.locator(where + ' [data-language]').selectOption(code)
  const action = (key) => page.locator(`[data-act="${key}"]`).first()
  const click = (key) => action(key).click()
  const path = () => new URL(page.url()).hash
  const move = async (hash, selector) => {
    await page.evaluate((s) => (location.hash = s), hash)
    await page.locator(selector).first().waitFor()
  }
  const check = async (name) => {
    const [locale, viewport, body, dialog] = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
      const dialog = document.querySelector('dialog[open]')
      return [document.documentElement.lang, window.innerWidth, document.documentElement.scrollWidth,
        dialog ? dialog.scrollWidth - dialog.clientWidth : 0]
    })
    if (body > viewport + 1 || dialog > 1) errors.push([name, locale, viewport, body, dialog])
    screens++
  }
  const scan = async (name) => {
    if (offline || process.env.FLORA_FAST) return
    const a = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    for (const v of a.violations) errors.push([name, v.id, v.nodes.slice(0, 3).map(n => [n.target, n.failureSummary.slice(-170)])])
    scans++
  }
  try {
    if (offline) await context.setOffline(true)
    const url = offline ? pathToFileURL('食趣园.html').href : base
    await page.goto(url + '#cover/37')
    await page.waitForSelector('.hero[data-issue="37"]')
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN')
    const original = await page.locator('.hero').innerText()
    for (const [code, [tag, title, first, font]] of Object.entries(edition)) {
      const before = path()
      await pick(code)
      assert.equal(before, path())
      assert.equal(await page.locator('html').getAttribute('lang'), tag)
      assert.equal(await page.locator('.coverTopic h1').innerText(), title)
      assert.equal(await page.locator('.card strong').first().innerText(), first)
      assert.equal(await page.locator('header [data-language]').inputValue(), code)
      assert((await page.locator('.coverTopic h1').evaluate((e) => getComputedStyle(e).fontFamily)).includes(font))
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('flora:language'))), code)
      if (!offline) assert.equal(new URL(page.url()).searchParams.get('lang'), code)
      for (const width of (offline ? [390] : [320,375,390,768,1024,1366])) {
        await page.setViewportSize({ width, height: 860 })
        await check('cover')
        if (width === 375 && code !== 'zh') await scan('cover ' + code)
      }
      if (code === 'ko' || code === 'ja') {
        const activeFonts = await page.evaluate(() => Array.from(document.fonts).filter(f => f.status === 'loaded').map(f=>f.family))
        assert(activeFonts.some(f => f.includes(font)), font + ' did not load')
      }
    }
    assert.equal(await page.locator('.hero').innerText(), original)
    await page.setViewportSize({ width: 375, height: 812 })
    await pick('ko')
    if (!offline) {
      await page.goto(base + '#cover/37')
      await page.waitForSelector('html[lang=ko] .hero')
      await page.goto(base + '?lang=ja-JP#cover/37')
      await page.waitForSelector('html[lang=ja] .hero')
      for (const id of ['en','ko','ja']) {
        await pick(id)
        for (const story of stories) {
          await move('cover/' + story.id, `.hero[data-issue="${story.id}"]`)
          assert.notEqual(await page.locator('.coverTopic h1').innerText(), story.title)
          await check('feature ' + story.id)
        }
      }
    }
    await pick('en')
    const input = page.locator('#search')
    for (const [term, id] of [['とまと', 9], ['cilantro', 1], ['바질', 7], ['パクチー', 1],
      ['토마토', 9], ['ぱくちー', 1], ['レモン', 37], ['Coriandrum sativum', 1],
      ['バジル', 7], ['香菜', 1], ['레몬', 37], ['고수', 1]]) {
      await input.fill(term)
      await page.waitForFunction(id => document.querySelector('.card .opencard')?.dataset.act === 'item:' + id, id)
    }
    await click('heart:1')
    await pick('ja')
    assert.equal(await input.inputValue(), '고수')
    assert.equal(await action('heart:1').getAttribute('aria-pressed'), 'true')
    await click('item:1')
    await page.waitForSelector('#dialog[open] .detail')
    for (const code of ['en','ko','ja','zh','en']) {
      await pick(code, '#dialog')
      assert.equal((await page.locator('#dialogTitle').innerText()).split(/\s/)[0], edition[code][2])
      await check('profile')
    }
    await click('close')
    await move('plant/C79/seed', '.growingSheet[data-stage=seed]')
    await click('plantStep:1')
    await page.locator('.growingSheet[data-stage=leaf]').waitFor()
    await pick('ko')
    assert(path().includes('plant/C79/leaf'))
    assert.match(await page.locator('.plantNarrative p').innerText(), /[가-힣]/)
    await check('life')
    await scan('life ko')
    if (!offline) {
      await pick('en')
      for (const [key, sequence] of Object.entries(sequences)) {
        for (const [stage] of sequence) {
          await move('plant/' + key + '/' + stage, `.growingSheet[data-key="${key}"][data-stage="${stage}"]`)
          assert.doesNotMatch(await page.locator('.plantNarrative').innerText(), /[\u3400-\u9fff]/)
          await check(key + '/' + stage)
        }
      }
    }
    await move('folio/C79', '.folioSpread[data-key=C79]')
    await click('view:C79:1')
    const imageId = await page.locator('.viewPage').getAttribute('data-image')
    await pick('ja', '#dialog')
    assert.equal(await page.locator('.viewPage').getAttribute('data-image'), imageId)
    assert.equal(await page.locator('#dialogTitle').innerText(), 'パクチー')
    await check('illustrated reader')
    await scan('folio ja')
    await click('close')
    await move('folio/B16', '.folioSpread[data-key=B16]')
    const prose = page.locator('.sourceReading').first()
    assert.equal(await prose.evaluate(el => el.open), false)
    await prose.locator('summary').click()
    const chinese = await prose.locator('p').first().innerText()
    assert.match(chinese, /[\u3400-\u9fff]/)
    await pick('ko', '#dialog')
    assert.equal(await prose.evaluate(el => el.open), true)
    assert.equal(await prose.locator('p').first().innerText(), chinese)
    await pick('zh', '#dialog')
    assert.equal(await prose.locator('summary').isVisible(), false)
    await pick('en', '#dialog')
    assert.equal(await prose.evaluate(el => el.open), false)
    await check('original text')
    await click('close')
    await click('go:balance')
    await click('samplePair:0')
    await click('adjust:1')
    const qty = page.locator('#quantity')
    const state = await qty.inputValue()
    const select = page.locator('#sampleA')
    const id = await select.inputValue()
    for (const code of ['en','ko','ja','zh']) {
      await pick(code)
      assert.equal(await qty.inputValue(), state)
      assert.equal(await select.inputValue(), id)
      await check('balance')
      if (code === 'en') await scan('balance en')
    }
    await click('solve')
    assert.equal(await qty.inputValue(), '79')
    await click('go:quiz')
    await click('game:leaf')
    await page.locator('.answers button').first().click()
    const options = () => page.locator('.answers button').evaluateAll((arr) => arr.map(b => [b.dataset.act, b.disabled]))
    const choices = await options()
    await pick('ko')
    assert.deepEqual(await options(), choices)
    await check('quiz')
    if (!offline) {
      for (const code of ['ja','en','ko']) {
        await pick(code)
        for (const hash of ['saved','board','lab','wheel','molecules','pantry','journal','atlas','atlas/food','atlas/world','atlas/med']) {
          await page.evaluate((h) => location.hash = h, hash)
          await page.waitForTimeout(95)
          if (hash.startsWith('atlas')) await page.locator('.record').first().waitFor()
          assert.equal(await page.locator('header [data-language]').inputValue(), code)
          await check(hash)
        }
      }
    }
    const directory = offline ? pathToFileURL('dist/photographs.html').href : base + 'photographs.html'
    await page.goto(directory + '?lang=en')
    await page.waitForSelector('header [data-language]')
    await page.waitForSelector('#results li')
    const photo = page.locator('#thumbs button').nth(1)
    await photo.click()
    const credit = page.locator('#by a').first()
    const byline = await credit.textContent()
    assert(byline.length > 1)
    await page.locator('#split').fill('36')
    await page.locator('#q').fill('고수')
    await page.locator('#results li').first().waitFor()
    const results = await page.locator('#results li').count()
    for (const [code, width] of [['ko',390],['ja',768],['zh',1200],['en',375]]) {
      await page.setViewportSize({width, height:812})
      await pick(code)
      assert.equal(await photo.getAttribute('aria-pressed'), 'true')
      assert.equal(await page.locator('#title').innerText(), edition[code][2])
      assert.equal(await credit.textContent(), byline)
      assert.equal(await page.locator('#split').inputValue(), '36')
      assert.equal(await page.locator('#q').inputValue(), '고수')
      assert.equal(await page.locator('#results li').count(), results)
      await check('photo credits')
      if (code === 'en') await scan('photo credits')
    }
    assert.deepEqual(errors, [])
    console.log('OK · four languages · ' + (offline ? 'offline' : 'web'))
  } finally {
    await context.close()
  }
}
try {
  await run(false)
  if (!process.env.FLORA_URL) await run(true)
  console.log(`OK · ${screens} responsive states, ${scans} additional axe scans`)
} finally {
  await browser.close()
  if (site) await new Promise((done) => site.httpServer.close(done))
}
