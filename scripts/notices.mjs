import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'

// These packages supply browser code or local fonts to the portfolio and reel.
// Keep this list in sync with app/layout.tsx, src/reel and scripts/reel.mjs.
const components = [
  ['Inter Variable', '@fontsource-variable/inter'],
  ['IBM Plex Mono', '@fontsource/ibm-plex-mono'],
  ['Pretendard Variable', 'pretendard', 'dist/LICENSE.txt'],
  ['GSAP', 'gsap'],
  ['React', 'react'],
  ['React DOM', 'react-dom'],
  ['Next.js', 'next', 'license.md'],
  ['Three.js', 'three'],
  ['HyperFrames Player', '@hyperframes/player'],
  ['HyperFrames Runtime (hyperframe.runtime.iife.js)', '@hyperframes/core'],
]

// GSAP ships its copyright and terms URL in the source banner, without
// a standalone license file. Stop on format changes so the notice gets reviewed.
function gsapNotice(source) {
  const notice = source.match(
    /@license (Copyright [^\r\n]+)\r?\n\s*\* (Subject to the terms at https:\/\/gsap\.com\/[^\s]+)/,
  )
  if (!notice) throw new Error('Check the GSAP license banner in gsap-core.js')
  return notice[1] + '\n' + notice[2]
}

// Combine identical texts only, preserving distinct copyrights and notices.
const notices = new Map()
for (const [label, name, license = 'LICENSE'] of components) {
  const root = new URL(`../node_modules/${name}/`, import.meta.url)
  const read = async (file) =>
    (await readFile(new URL(file, root), 'utf8')).replaceAll('\r\n', '\n').trimEnd()
  const pkg = JSON.parse(await read('package.json'))
  if (pkg.name !== name || !pkg.version) throw new Error(`Check package metadata for ${name}`)
  const text = name === 'gsap' ? gsapNotice(await read('gsap-core.js')) : await read(license)
  if (!text.trim()) throw new Error(`Empty license for ${name}`)
  const extra = (await readdir(root)).filter((file) => /^NOTICE(?:\.txt|\.md)?$/i.test(file)).sort()
  const body = [text, ...(await Promise.all(extra.map(read)))].join('\n\n')
  if (!notices.has(body)) notices.set(body, [])
  notices.get(body).push(`${label} (${pkg.name}@${pkg.version})`)
}

const sections = ['Third-party notices']
for (const [body, labels] of notices) {
  sections.push([labels.join('\n'), '-'.repeat(72), body].join('\n'))
}
const output = new URL('../public/third-party.txt', import.meta.url)
await mkdir(new URL('.', output), { recursive: true })
await writeFile(output, sections.join('\n\n') + '\n')
console.log(`Wrote third-party notices for ${components.length} packages.`)
