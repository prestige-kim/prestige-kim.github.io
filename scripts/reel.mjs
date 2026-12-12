import { build } from 'esbuild'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { calendarWindow } from '../src/archiveUtils.ts'

const out = 'public/reel'
const data = JSON.parse(await readFile('src/data/github.json', 'utf8'))
const year = calendarWindow(data.calendar.days, 12)
const artwork = JSON.parse(await readFile('src/data/reel.json', 'utf8')).filter(({ repo }) =>
  data.repos.some((r) => r.name === repo),
)
const cells = year.days
  .map((day, i) => {
    const index = i + year.offset
    return `<i data-level="${day.level}" style="grid-column:${1 + Math.floor(index / 7)};grid-row:${1 + (index % 7)}"${index === 185 ? ' class="focus-cell"' : ''}></i>`
  })
  .join('')

function composition(lang) {
  const step = 10.98 / Math.max(1, artwork.length)
  const shots = artwork
    .map(
      ({ repo, title, field, ko, en, color, ink }, i) =>
        `<section id="work-${i}" class="clip project-shot" data-start="${(1.39 + i * step).toFixed(3)}" data-duration="${(step + 0.54).toFixed(3)}" data-track-index="${1 + (i % 2)}" data-repo="${repo}">
      <div class="panel" style="--wash:${color};--type:${ink}">
        <div class="shot-copy"><span class="shot-number">0${i + 1} / 0${artwork.length}</span>
        <div class="shot-label">${field}</div><h2 class="shot-title">${title}</h2>
        <p class="shot-detail">${lang === 'ko' ? ko : en}</p><div class="ruler"><i class="ruler-line"></i></div></div>
        <div class="shot-art"></div>
      </div>
    </section>`,
    )
    .join('\n')
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<title>Myeongseong Kim · Selected work</title>
<link rel="stylesheet" href="./film.css"></head><body>
<main id="selected-work" data-composition-id="selected-work" data-start="0" data-duration="14" data-width="1920" data-height="1080">
  <section class="clip" id="open" data-start="0" data-duration="2.1" data-track-index="0">
    <div class="intro-motion">
      <div class="film-intro"><strong>Myeongseong Kim<b>.</b></strong>
      <span>${year.total} contributions / ${String(artwork.length).padStart(2, '0')} projects</span></div>
      <div class="signal" style="--weeks:${year.weeks}">${cells}</div>
    </div>
  </section>
  ${shots}
  <section id="outro" class="clip" data-start="12.37" data-duration="1.63" data-track-index="3">
    <div class="end-title"><strong>Myeongseong Kim<span>.</span></strong><p>github.com/prestige-kim</p></div>
  </section>
</main>
<script src="./film.js"></script>
<script src="./hyperframe.runtime.iife.js"></script>
</body></html>\n`
}

await mkdir(out, { recursive: true })
await build({
  entryPoints: ['src/reel/film.ts'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  loader: { '.woff2': 'file' },
  assetNames: 'type/[hash]',
  outdir: out,
})
const player = dirname(fileURLToPath(import.meta.resolve('@hyperframes/player')))
await copyFile(join(player, 'hyperframe.runtime.iife.js'), join(out, 'hyperframe.runtime.iife.js'))
await Promise.all(['en', 'ko'].map((lang) => writeFile(join(out, lang + '.html'), composition(lang))))
console.log(`HyperFrames · ${artwork.length} scenes, 14 s, 1920×1080, Korean and English`)
