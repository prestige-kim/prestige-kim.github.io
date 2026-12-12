import assert from 'node:assert/strict'
import { readFile, stat, readdir } from 'node:fs/promises'
import { join, posix } from 'node:path'
import sharp from 'sharp'
import { calendarWindow } from '../src/archiveUtils.ts'
import { profileCard } from './profile-card.mjs'

// Verify the artifact actually uploaded to Pages, including references from the
// separately bundled composition. No production credentials or network needed.
const read = (path) => readFile(path, 'utf8')
const snapshot = JSON.parse(await read('src/data/github.json'))
const shots = JSON.parse(await read('src/data/reel.json'))
const year = calendarWindow(snapshot.calendar.days, 12)
const page = await read('out/index.html')
const card = await read('out/profile-card.svg')
const paths = new Set([
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'og.png',
  'favicon.svg',
  'sculpture.webp',
  'third-party.txt',
])
for (const id of ['top', 'work', 'journey', 'research', 'archive', 'repositories', 'about', 'contact']) {
  assert.ok(page.includes('id="' + id + '"'), 'Missing section #' + id)
}
assert.ok(page.includes(snapshot.updatedAt), 'Stale GitHub data')
assert.ok(
  page.includes('<strong>' + year.total.toLocaleString('ko') + '</strong>'),
  'Incorrect archive count',
)
assert.ok(
  page.includes('</svg>' + year.total + '<!-- -->회 기여') ||
    page.includes('</svg>' + year.total + '회 기여'),
  'Incorrect hero count',
)
assert.ok(card === profileCard(snapshot), 'Profile card does not match public snapshot')
assert.ok(page.includes('https://prestige-kim.github.io/og.png'), 'Missing social image')
const preview = await sharp('out/og.png').metadata()
assert.deepEqual([preview.width, preview.height], [1200, 630])
const scenes = shots.filter((shot) => snapshot.repos.some((repo) => repo.name === shot.repo))
for (const lang of ['ko', 'en']) {
  const reel = await read('out/reel/' + lang + '.html')
  assert.ok(reel.includes('<html lang="' + lang + '">'))
  assert.ok(reel.includes(year.total + ' contributions / '), lang + ' film has stale data')
  assert.equal([...reel.matchAll(/<i data-level=/g)].length, year.days.length)
  assert.deepEqual(
    [...reel.matchAll(/data-repo="([^"]+)"/g)].map((m) => m[1]),
    scenes.map((s) => s.repo),
  )
}
for (const file of await readdir('out', { recursive: true })) {
  if (!/\.(html|js|css|svg|txt|xml)$/.test(file)) continue
  const source = await read(join('out', file))
  assert.ok(
    !/(?:github_pat_[\w]{24,}|gh[pousr]_[A-Za-z0-9]{32,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----)/.test(
      source,
    ),
    'Credential in ' + file,
  )
  if (!file.endsWith('.css') && !['index.html', 'reel/ko.html', 'reel/en.html'].includes(file)) continue
  const pattern = file.endsWith('.css') ? /url\(\s*["']?([^"')\s]+)["']?\s*\)/g : /\b(?:href|src)="([^"]+)"/g
  for (const [, value] of source.matchAll(pattern)) {
    if (/^[a-z]+:|^\/\//i.test(value)) continue
    if (value.startsWith('#')) {
      assert.ok(source.includes('id="' + value.slice(1) + '"'), 'Broken link ' + value)
      continue
    }
    const url = new URL(value, 'https://prestige-kim.github.io/' + file)
    const path = decodeURIComponent(url.pathname.slice(1))
    if (path) paths.add(path)
  }
}
for (const path of paths) {
  assert.ok(posix.normalize(path) === path && !path.startsWith('../'))
  const item = await stat(join('out', path))
  assert.ok(item.isFile() && item.size > 0, 'Invalid export asset ' + path)
}
console.log(
  'Verified ' +
    paths.size +
    ' assets, profile card, Korean and English reels · ' +
    year.total +
    ' contributions',
)
