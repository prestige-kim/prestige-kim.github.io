import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const url = 'http://127.0.0.1:5189'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({
    content: `
    header,.hero-bottom,#projects,#activity,#experience,#contact {display:none}
    #about{height:630px;min-height:0;padding:0}
    #visual{top:2%;height:96%}
    .social{display:none}
  `,
  })
  await page.waitForTimeout(250)
  const uri = await page.evaluate(() => {
    window.__timelines.field.seek(2.2, false)
    return document.querySelector('canvas').toDataURL('image/webp', 0.9)
  })
  if (!uri.startsWith('data:image/webp;base64,')) throw Error('WebP not supported')
  const og = await page.screenshot({ type: 'jpeg', quality: 94 })
  await writeFile('public/field.webp', Buffer.from(uri.split(',')[1], 'base64'))
  await writeFile('public/og.jpg', og)
} finally {
  await browser.close()
}
