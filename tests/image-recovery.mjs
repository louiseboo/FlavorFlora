import assert from 'node:assert/strict'

// Route only test probes. Unexpected network errors on the real atlas still fail smoke.mjs.
export async function retryPhotos(browser, address) {
  const page = await browser.newPage()
  const counts = {}
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  try {
    await page.route('**/probe-*.webp', async r => {
      const key = r.request().url().split('probe-').at(-1).split('.')[0]
      const n = counts[key] = (counts[key] || 0) + 1
      if (key === 'another' || (key === 'reconnected' && n > 1) || (key === 'one' && n > 1) || (key === 'two' && n > 2)) {
        await r.fulfill({status: 200, contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="35"></svg>'})
      } else await r.fulfill({status: 503, headers: {'Cache-Control':'no-store'}, body: ''})
    })
    await page.goto(address, {waitUntil:'domcontentloaded'})
    await page.waitForSelector('.coverPhoto')
    await page.evaluate(() => {
      for (const id of ['one','two','gone','changed','failed']) {
        const img = document.createElement('img')
        img.id = 'probe-' + id
        img.alt = '图版'
        if (id === 'gone') img.addEventListener('error', () => img.remove(), {once:true})
        if (id === 'changed') img.addEventListener('error', () => {
          img.src = 'probe-another.webp'
        }, {once:true})
        document.body.append(img)
        img.src = 'probe-' + id + '.webp'
      }
    })
    await page.waitForFunction(() => ['one','two','changed'].every(id =>
      document.getElementById('probe-'+id).naturalWidth === 26), null, {timeout: 17000})
    await page.waitForTimeout(400)
    assert.deepEqual(counts,{one:2,two:3,failed:3,gone:1,changed:1,another:1})
    assert.equal(await page.locator('#probe-changed').getAttribute('src'),'probe-another.webp')
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', {configurable: true, value: false})
      const img = new Image()
      img.id = 'probe-connection'
      document.body.append(img)
      img.src = 'probe-reconnected.webp'
    })
    await page.waitForFunction(() => document.getElementById('probe-connection').complete)
    await page.waitForTimeout(1450)
    assert.equal(counts.reconnected, 1)
    await page.evaluate(() => {
      delete navigator.onLine
      window.dispatchEvent(new Event('online'))
    })
    await page.waitForFunction(() => document.getElementById('probe-connection').naturalWidth === 26)
    assert.equal(counts.reconnected, 2)
    assert.equal(counts.failed, 3)
    assert.deepEqual(errors,[])
    console.log('PASS transient image recovery, retry limit and navigation')
  } finally { await page.close() }
}
