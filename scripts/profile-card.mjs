import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { calendarWindow } from '../src/archiveUtils.ts'

const levels = ['#e5e4de', '#ffc4ad', '#ff8e66', '#ff5329', '#b22c0d']
const monthLabel = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })

// Only write dynamic strings into XML text nodes, never markup or styles.
function escapeText(value) {
  return value
    .replace(/[^\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function releaseLabel(releases = []) {
  const stable = releases
    .filter((item) => item.prerelease === false && Number.isFinite(Date.parse(item.date)))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0]
  if (!stable) return '—'
  return stable.name?.trim() || [stable.repo, stable.tag].filter(Boolean).join(' ') || '—'
}

// Allow for wide glyphs and fallback fonts in a 210px slot. Keep the full
// release in the accessible title, and avoid splitting a grapheme on screen.
function fitRelease(label) {
  const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(label)
  const widths = Array.from(graphemes, ({ segment }) => ({
    segment,
    em: /[^\x20-\x7e]|[WM@%]/u.test(segment) ? 1.1 : 0.75,
  }))
  const width = widths.reduce((sum, item) => sum + item.em, 0)
  const size = Math.min(32, Math.floor(210 / width))
  if (size >= 24) return { label, size }
  let used = 1
  let prefix = ''
  for (const { segment, em } of widths) {
    used += em
    if (used * 24 > 210) break
    prefix += segment
  }
  return { label: prefix + '…', size: 24 }
}

export function profileCard({ calendar, repos, releases, stable }) {
  const { days, offset, weeks, total, active } = calendarWindow(calendar.days, 12)
  const release = releaseLabel(stable ?? releases)
  const { label, size } = fitRelease(release)
  if (!Number.isSafeInteger(total) || weeks < 52) throw new Error('Incomplete contribution calendar')
  const count = total.toLocaleString('en-US')
  const months = []
  const cells = days.map(({ date, level }, i) => {
    const week = Math.floor((i + offset) / 7)
    const x = 32 + Math.round((week * 1119) / (weeks - 1))
    const y = 82 + ((i + offset) % 7) * 21
    if (date.endsWith('-01')) {
      const month = monthLabel.format(new Date(date)).toUpperCase()
      months.push(`<text x="${Math.min(x, 1132)}" y="255">${month}</text>`)
    }
    if (!Number.isInteger(level) || !levels[level]) throw new Error('Invalid contribution intensity')
    return `<rect x="${x}" y="${y}" width="17" height="17" rx="3" fill="${levels[level]}"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="276" viewBox="0 0 1200 276" role="img" aria-labelledby="title description">
  <title id="title">${count} contributions in 12 months, ${repos.length} public repositories, latest stable release ${escapeText(release)}</title>
  <desc id="description">GitHub contributions from ${escapeText(days[0].date)} through ${escapeText(days.at(-1).date)}, with ${active} active days. Each column is one week from Sunday to Saturday. Darker orange means more contributions.</desc>
  <rect width="1200" height="276" rx="16" fill="#f7f6f2"/>
  <path d="M418 25v33M748 25v33" stroke="#cbc9c2" stroke-width="2"/>
  <g fill="#171715" font-family="system-ui, -apple-system, Arial, sans-serif" font-weight="700" font-size="44" letter-spacing="-1.5">
    <text x="32" y="57" font-size="${count.length > 5 ? 29 : 44}">${count}</text>
    <text x="458" y="57" font-size="${repos.length >= 1000 ? 30 : 44}">${repos.length}</text>
    <text x="1168" y="54" text-anchor="end" font-size="${size}" letter-spacing="-.7">${escapeText(label)}</text>
  </g>
  <g fill="#484843" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="19" font-weight="500">
    <text x="378" y="49" text-anchor="end">CONTRIBUTIONS · 12M</text>
    <text x="708" y="49" text-anchor="end">PUBLIC REPOS</text>
    <text x="788" y="49">LATEST STABLE</text>
    ${months.join('\n    ')}
  </g>
  <g aria-hidden="true">
    ${cells.join('\n    ')}
  </g>
</svg>\n`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = JSON.parse(await readFile(new URL('../src/data/github.json', import.meta.url), 'utf8'))
  const card = profileCard(snapshot)
  const output = new URL('../public/profile-card.svg', import.meta.url)
  await mkdir(new URL('.', output), { recursive: true })
  await writeFile(output, card)
}
