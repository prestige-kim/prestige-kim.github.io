import assert from 'node:assert/strict'
import test from 'node:test'
import sharp from 'sharp'
import { profileCard } from '../scripts/profile-card.mjs'
import { calendarWindow } from '../src/archiveUtils.ts'
import snapshot from '../src/data/github.json' with { type: 'json' }

function fixture(end = '2026-12-12') {
  const days = Array.from({ length: 371 }, (_, i) => ({
    date: new Date(Date.parse(end) - (370 - i) * 86400000).toISOString().slice(0, 10),
    count: i === 0 ? 400 : i === 370 ? 3 : 0,
    level: i === 0 ? 4 : i === 370 ? 3 : 0,
  }))
  return { calendar: { days, total: 403 }, repos: [{}, {}] }
}

test('card excludes GitHub padding and positions each actual day in its Sunday-based week', () => {
  const svg = profileCard(fixture())
  assert.match(svg, /3 contributions in 12 months, 2 public repositories/)
  assert.match(svg, /2025-12-13 through 2026-12-12/)
  const cells = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)"[^>]+fill="(#[\da-f]+)"/g)]
  assert.equal(cells.length, 365)
  assert.equal(new Set(cells.map((cell) => cell[1])).size, 53)
  assert.equal(new Set(cells.map((cell) => cell[2])).size, 7)
  assert.equal(cells[0][2], cells.at(-1)[2])
  assert.equal(cells.at(-1)[3], '#ff5329')
  assert.equal(cells[1][3], '#e5e4de')
  assert.equal(svg.match(/<text [^>]+>[A-Z]{3}<\/text>/g).length, 12)
})

test('leap-day window retains both partial weeks when the year crosses 54 columns', () => {
  const data = fixture('2024-03-03')
  const { weeks, days } = calendarWindow(data.calendar.days, 12)
  assert.equal(weeks, 54)
  assert.equal(days.length, 366)
  const svg = profileCard(data)
  const columns = [...svg.matchAll(/<rect x="(\d+)"/g)].map((match) => match[1])
  assert.equal(new Set(columns).size, weeks)
  assert.equal(columns.length, days.length)
  assert.equal(columns.at(-1), '1151')
})

test('selects latest stable by date, ignores prereleases and tolerates missing release fields', () => {
  const data = fixture()
  const stable = { prerelease: false, date: '2026-01-01', name: 'Original' }
  assert.match(profileCard(data), /latest stable release —/)
  data.releases = [
    { ...stable, prerelease: true, date: '2026-08-30', name: 'Beta' },
    stable,
    { ...stable, date: '2026-05-10', name: null, repo: 'Foo', tag: 'v2' },
  ]
  const svg = profileCard(data)
  assert.match(svg, /latest stable release Foo v2/)
  assert.doesNotMatch(svg, /Original|Beta|undefined|null/)
})

test('untrusted release text stays inert and long names retain a full accessible label', async () => {
  const data = fixture()
  data.releases = [
    {
      date: '2026-08-30',
      prerelease: false,
      name: 'WWWWWWWWWWWWWWWW & <script>\u0000',
    },
  ]
  const svg = profileCard(data)
  assert.match(svg, /WWWWWWWWWWWWWWWW &amp; &lt;script&gt;<\/title>/)
  assert.match(svg, />W{1,8}…<\/text>/)
  assert.doesNotMatch(svg, /<script|\u0000|href=|<image|<foreignObject|url\(/i)
  await sharp(Buffer.from(svg)).png().toBuffer()
})

test('live snapshot renders deterministically at native and GitHub README sizes', async () => {
  const svg = profileCard(snapshot)
  assert.equal(svg, profileCard(snapshot))
  const year = calendarWindow(snapshot.calendar.days, 12)
  assert.ok(svg.includes(year.total.toLocaleString('en-US') + ' contributions in 12 months'))
  assert.ok(svg.includes(snapshot.repos.length + ' public repositories'))
  const image = sharp(Buffer.from(svg))
  const { width, height } = await image.metadata()
  assert.deepEqual([width, height], [1200, 276])
  const { info } = await image.resize(740).png().toBuffer({ resolveWithObject: true })
  assert.deepEqual([info.width, info.height], [740, 170])
})
