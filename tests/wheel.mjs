import assert from 'node:assert/strict'

// The chart is qualitative. Give every reference exactly one legible place,
// without removing secondary notes from the lookup or from comparison.
export async function checkPlate(server, families, plates) {
  const { references, observations } = await server.ssrLoadModule('/src/wheel-guide.js')
  const { layout } = await server.ssrLoadModule('/src/wheel-dial.js')
  const tags = families.flatMap(group => group[3])
  assert.equal(tags.length, new Set(tags).size)
  assert.deepEqual(new Set(tags), new Set(Object.keys(references)))
  assert.deepEqual(new Set(tags), new Set(Object.keys(observations)))
  for (const [tag, ids] of Object.entries(references)) {
    assert(observations[tag] && ids.length, tag)
    for (const id of ids) assert(plates.find(p => p.id === id)?.notes.includes(tag), tag + ' · ' + id)
  }
  const all = layout(families, false)
  const small = layout(families, true)
  const expanded = families.map((_, i) => layout(families, true, i))
  const full = plates.map(p => p.id).sort((a,b) => a - b)
  for (const data of [all[2], expanded.flatMap(rings => rings[2])]) {
    assert.deepEqual(data.map(d => d.id).sort((a,b) => a - b), full)
  }
  assert.deepEqual(small[2].map(d => d.tag), tags)
  for (const rings of [all, small, ...expanded]) {
    for (const ring of rings.filter(items => items.length)) {
      assert(Math.abs(ring.at(-1).b - ring[0].a - 360) < 1e-6)
      for (const [index, item] of ring.entries()) {
        assert(item.b > item.a)
        if (index) assert(Math.abs(item.a - ring[index - 1].b) < 1e-6)
      }
    }
  }
}

// axe cannot infer a button's background through an SVG. Resolve the actual
// CSS colors (including color-mix) and compare against its matching path.
export function plateContrast() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const luma = value => {
    ctx.fillStyle = value
    ctx.fillRect(0,0,1,1)
    const channels = Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(byte => byte / 255)
    return channels.reduce((sum,c,i) => sum + [0.2126,0.7152,0.0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), 0)
  }
  const ratio = (a,b) => (Math.max(a,b) + .05) / (Math.min(a,b) + .05)
  const pairs = [...document.querySelectorAll('.dialKey')].map(key => {
    const background = document.querySelector(`.wedge[data-hit="${key.dataset.key}"]`)
    return ratio(luma(getComputedStyle(key).color), luma(getComputedStyle(background).fill))
  })
  const spin = document.querySelector('.spin')
  pairs.push(ratio(luma(getComputedStyle(spin).color), luma(getComputedStyle(document.body).backgroundColor)))
  return Math.min(...pairs)
}

export async function walkWheel(page, interact) {
  const click = name => page.locator(`[data-act="${name}"]`).first()[interact]()
  const compact = page.viewportSize().width < 720
  const check = async (groups, words, examples) => {
    await page.evaluate(() => document.fonts.ready)
    const sizes = await page.locator('.rotor').evaluate(r => ['.sector','.descriptor','.rimLabel'].map(s => r.querySelectorAll(s).length))
    assert.deepEqual(sizes, [groups, words, examples])
    const min = await page.evaluate(plateContrast)
    assert(min >= 4.5, 'Minimum wheel contrast: ' + min)
  }
  await check(9,31,compact ? 31 : 92)
  const family = page.locator('button.sector').first()
  await family.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('.dialKey:focus').getAttribute('data-act'), 'note:干草')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.wheelPath h2 b').textContent(), '干草')
  await click('note:柑橘')
  await click('wheelZoom')
  await check(0,3,10)
  await click('wheelSample:51')
  await page.locator('#dialogTitle').filter({hasText:'香茅'}).waitFor()
  await click('close')
  await click('wheelZoom')
  await check(9,31,compact ? 31 : 92)
  await click('wheelPage:1')
  const next = await page.locator('.wItem').first().getAttribute('data-act')
  await click('wheelPage:-1')
  assert.notEqual(await page.locator('.wItem').first().getAttribute('data-act'), next)
  await click('note:麻感')
  assert.equal(await page.locator('.wItem').count(), 1)
  assert.equal(await page.locator('[data-act="wheelPair"]').count(), 0)
}

export async function checkIndexSpacing(page) {
  const [gap, positions] = await page.locator('.indexLine').evaluate(bar => {
    const links = [...bar.querySelectorAll('a')].map(a => a.getBoundingClientRect())
    return [document.querySelector('footer .foot').getBoundingClientRect().top - links.at(-1).bottom,
      links.map(rect => rect.y)]
  })
  assert(gap >= 0 && gap <= 10, 'Unexpected gap before footer: ' + gap)
  assert.equal(positions.length, 2)
  assert.equal(positions[0], positions[1])

  // Measure the entire strip, including the space above it. Checking only
  // the final two links missed a second, much taller block of shortcuts.
  const strip = await page.locator('#referenceBar').evaluate(bar => {
    const [first, last] = [...bar.querySelectorAll('a')].map(a => a.getBoundingClientRect())
    const box = bar.getBoundingClientRect()
    return {
      wide: innerWidth >= 1024,
      height: box.height,
      before: box.top - document.querySelector('#list').getBoundingClientRect().bottom,
      between: last.left - first.right,
      actions: [...bar.querySelectorAll('[data-act]')].map(el => el.dataset.act),
    }
  })
  assert(strip.height <= (strip.wide ? 60 : 96), 'Tall index strip: ' + strip.height)
  assert(strip.before >= 0 && strip.before <= 32, 'Gap before index: ' + strip.before)
  assert(strip.between > 0 && strip.between <= 40, 'Index links separated: ' + strip.between)
  assert.deepEqual(strip.actions, [
    'exploreEarth', 'extend:crops', 'extend:world', 'extend:local', 'extend:forms',
    'extend:additives', 'go:pantry', 'topic:med',
  ])
}
