import assert from 'node:assert/strict'

// The same walk is performed in an HTTP preview and a network-isolated file.
export async function walk(page, interact = 'click') {
  const tap = async (selector) => page.locator(selector).first()[interact]()
  const click = async (name) => tap('[data-act="' + name + '"]')
  const see = async (selector) => page.locator(selector).first().waitFor()
  const path = async (key, stage) => {
    await see('.growingSheet[data-key="' + key + '"][data-stage="' + stage + '"]')
    assert.equal(await page.evaluate(() => location.hash), '#plant/' + key + '/' + stage)
    assert.ok(
      await page.locator('.growingPrint img').evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth > 0
      }),
    )
    assert.equal(await page.locator('.bud[aria-current=step]').count(), 1)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
  const mode = () => page.locator('.growingPrint img').evaluate((img) => getComputedStyle(img).filter)
  await click('go:home')
  await click('about')
  const [csv] = await Promise.all([page.waitForEvent('download'), click('photoSources')])
  assert.equal(csv.suggestedFilename(), '食趣园-图册与特写署名.csv')
  assert.equal(await csv.failure(), null)
  await click('close')
  await page.evaluate(() => { location.hash = '#cover/73' })
  await see('.hero[data-issue="73"] .seedIntro[href="#plant/C72/seed"]')
  assert.match(await page.locator('.seedIntro').innerText(), /茶树的一生/)
  assert.equal(await page.locator('.hero h1').innerText(), '茶树')
  assert.doesNotMatch(await page.locator('.hero').innerText(), /茶芽|香菜|抹茶粉|摄影/)
  await tap('.seedIntro')
  await path('C72', 'seed')
  await click('backFromPlant')
  await page.evaluate(() => { location.hash = '#cover/1' })
  await see('.hero[data-issue="1"] .seedIntro[href="#plant/C79/seed"]')
  assert.match(await page.locator('.seedIntro').innerText(), /香菜的一生/)
  await tap('.seedIntro')
  await path('C79', 'seed')
  assert.match(await page.locator('.plantNarrative').innerText(), /双悬果/)
  assert.equal(await page.locator('.branch').count(), 2)
  assert.equal(await page.locator('.bud').count(), 9)
  assert.notEqual(await mode(), 'none')
  await click('light')
  assert.equal(await mode(), 'none')
  await tap('.plantSource summary')
  assert.match(await page.locator('.plantSource').innerText(), /Sanjay Acharya/)
  await tap('.growingPrint')
  await see('#zoom[open]')
  assert.ok(
    await page
      .locator('#zoom img')
      .first()
      .evaluate((img) => getComputedStyle(img).filter === 'none'),
  )
  await click('unzoom')
  await tap('.growingPager button:last-child')
  await path('C79', 'leaf')
  await page.keyboard.press('ArrowRight')
  await path('C79', 'plant')
  await tap('.bud[href$="/dry"]')
  await path('C79', 'dry')
  await tap('.bud[href$="/powder"]')
  await path('C79', 'powder')
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (s) => {
          window.plantCopied = s
        },
      },
    }),
  )
  await click('copyPlant')
  assert.match(await page.evaluate(() => window.plantCopied), /FlavorFlora\/#plant\/C79\/powder$/)
  await tap('.fullProfile')
  await see('dialog[open] .folioText')
  await click('close')
  await click('album:C79')
  await see('#zoom[open] .formSheet[data-book="C79"]')
  await click('unzoom')
  await click('close')
  await path('C79', 'powder')
  await page.selectOption('#plantPicker', 'C80')
  await path('C80', 'origin')
  assert.match(await page.locator('.plantNarrative').innerText(), /球茎/)
  await page.selectOption('#plantPicker', 'G148')
  await path('G148', 'spore')
  assert.doesNotMatch(await page.locator('.branches').innerText(), /种子/)
  await click('backFromPlant')
  assert.equal(await page.locator('#options .photoMode').getAttribute('aria-pressed'), 'true')
  if (!(await page.locator('#options .photoMode').isVisible())) await click('filter')
  await click('light')
  await page.selectOption('#look', 'flower')
  await see('.formCard')
  await click('takeFlower')
  assert.equal(await page.evaluate(() => location.hash), '#parts/blossoms')
  assert.equal(await page.inputValue('#takePart'), 'blossoms')
  assert.equal(await page.locator('.card [data-act="plant:C79"]').count(), 0)
  await page.selectOption('#look', 'dry')
  await see('.formCard')
  assert.match(await page.evaluate(() => location.hash), /^#plates\/all\/dry\?take=blossoms/)
  await page.evaluate(() => {
    location.hash = '#plates/herbs/leaf?take=leaves'
  })
  await see('.formCard')
  await page.waitForFunction(() => document.querySelector('#takePart')?.value === 'leaves')
  await tap('.grid .trailLink[data-act="plant:C79"]')
  await path('C79', 'seed')
  await click('backFromPlant')
  assert.equal(await page.inputValue('#takePart'), 'leaves')
  assert.equal(await page.inputValue('#look'), 'leaf')
  await click('reset')
  await see('.grid [data-act="item:1"]')
  await tap('.grid [data-act="item:1"]')
  await tap('dialog[open] .trailLink')
  await path('C79', 'seed')
  await click('go:pantry')
  await tap('.originChapters [data-act="plant:P67:seed"]')
  await path('P67', 'seed')
  await tap('.bud[href$="/flower"]')
  await path('P67', 'flower')
  await page.selectOption('#plantPicker', 'C87')
  await path('C87', 'seed')
  await tap('.sibling[data-act^="plant:S79:"]')
  await see('.growingSheet[data-key="S79"]')
  await tap('.traceParent')
  await path('C87', 'seed')
  await page.evaluate(() => {
    location.hash = '#plant/B118/diagram'
  })
  await path('B118', 'diagram')
  assert.equal(await mode(), 'none')
  await page.evaluate(() => {
    location.hash = '#plant/C79/unavailable'
  })
  await path('C79', 'seed')
  await click('browse')
  await page.fill('#search', '五香粉')
  const front = page.locator('.grid [data-act="folio:G72"]')
  await front.first()[interact]()
  await see('dialog[open] .viewPage[data-image="wf56174c138aa6"]')
  await click('close')
  console.log(
    'PASS seed reader, raw color, images and citations, plant parts and history',
    page.viewportSize().width,
  )
}
