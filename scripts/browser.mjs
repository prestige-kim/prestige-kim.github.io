import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'

const live = process.argv.includes('--live')
const server = live
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 4189, strictPort: true } })
const url = live ? 'https://prestige-kim.github.io/' : 'http://127.0.0.1:4189/'
const errors = []
const apple = process.argv.includes('--webkit')
const browser = apple
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const output = apple ? 'outputs/webkit' : live ? 'outputs/live' : 'outputs/local'
await mkdir(output, { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
  })
  page.setDefaultTimeout(7000)
  const el = (selector) => page.locator(selector)
  const click = (selector) => el(selector).click()
  const snap = async (name, fullPage = false) =>
    page.screenshot({ path: output + '/' + name + '.jpg', quality: 94, fullPage })
  await page.goto(url, { waitUntil: 'networkidle' })
  if (!apple || (await el('#controls').isVisible())) {
    await el('.tracks button').first().waitFor()
    assert.equal(await page.evaluate(() => window.__timelines.field.paused()), true)
    await page.evaluate(() => document.fonts.ready)
    await snap('desktop')
    for (const sec of [2.5, 14.9, 16, 26, 31, 32, 41, 47, 0]) {
      const scene = await page.evaluate((t) => {
        const tl = window.__timelines.field
        tl.seek(t, false)
        return document.querySelector('#scene-name b').textContent
      }, sec)
      assert.equal(Number(scene), Math.floor(sec / 16) + 1)
      if (!live && sec !== 0) await snap('scene-' + sec)
    }
    await click('.tracks button:nth-child(3)')
    assert.equal(await el('#scene-name b').textContent(), '03')
    await click('#play')
    await page.waitForFunction(() => window.__timelines.field.time() > 32.03)
    await click('#play')
    assert.ok(await page.evaluate(() => window.__timelines.field.paused()))
    await click('.tracks button:first-child')
  } else {
    await el('#visual.poster').waitFor()
    await snap('desktop')
  }
  await click('nav a[href="#projects"]')
  assert.ok((await el('article').count()) > 0)
  await snap('projects')
  await el('[data-card]').first().click()
  await el('dialog[open] .links a').first().waitFor()
  await snap('project')
  await page.keyboard.press('Escape')
  await click('#browse')
  const count = await el('.result').count()
  assert.equal(count, Number(await el('#browse small').textContent()))
  await el('input[type=search]').fill('Shirt Finder')
  assert.equal(await el('.result').count(), 1)
  await el('input[type=search]').fill('no-search-results-412')
  assert.ok(await el('.empty').isVisible())
  await el('input[type=search]').fill('')
  await el('select').selectOption({ label: 'Swift' })
  assert.ok((await el('.result').count()) < count)
  await click('input[type=checkbox]')
  await snap('filters')
  await click('.close')
  await click('nav a[href="#activity"]')
  const day = el('.days button').last()
  await day.focus()
  await page.keyboard.press('ArrowLeft')
  assert.ok((await el('.chart-base output').textContent()).includes('기여'))
  if (await el('#expand').count()) {
    await click('#expand')
    assert.ok((await el('.event:visible').count()) > 4)
    await click('#expand')
  }
  await click('nav a[href="#experience"]')
  if (await el('details').count()) {
    await el('summary').first().click()
    assert.ok(await el('details p').first().isVisible())
  }
  await click('#lang')
  await click('[data-locale=en]')
  assert.equal(await el('html').getAttribute('lang'), 'en')
  assert.ok((await el('.intro p').first().textContent()).includes('developer'))
  await click('.brand')
  await snap('english')
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await el('html').getAttribute('lang'), 'en')
  await click('#lang')
  await click('[data-locale=ko]')
  for (const width of [1280, 1024, 900, 768, 741, 740, 600, 430, 375, 320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.waitForTimeout(90)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    assert.equal(overflow, false, 'Unexpected horizontal scroll at ' + width)
    if ([1280, 768, 390, 320].includes(width)) await snap('viewport-' + width)
  }
  assert.ok(await page.evaluate(() => {
    const chart = document.querySelector('.calendar').getBoundingClientRect()
    const latest = document.querySelector('.days button:last-child').getBoundingClientRect()
    return latest.left >= chart.left && latest.right <= chart.right + 1
  }), 'The latest contribution should stay visible on mobile')
  await snap('mobile', true)
  await click('#toggle')
  await click('nav a[href="#projects"]')
  assert.equal(await el('#toggle').getAttribute('aria-expanded'), 'false')
  await click('#browse')
  await snap('mobile-dialog')
  await click('.close')
  await el('[data-card]').first().click()
  await snap('mobile-brief')
  await click('.close')
  await click('.contact-link')
  assert.equal(await el('.mail a').getAttribute('href'), 'mailto:proudchris@icloud.com')
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  assert.ok(await el('#visual.poster').isVisible())
  assert.ok(await el('#controls').isHidden())
  await snap('fallback')
  assert.deepEqual(errors, [])
  console.log(
    'Browser checks passed for ' +
      url +
      ' · ' +
      count +
      ' repos · 11 viewport widths · screenshots in ' +
      output,
  )
} finally {
  await browser.close()
  await server?.close()
}
