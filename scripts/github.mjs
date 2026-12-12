import { execFile } from 'node:child_process'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const login = 'prestige-kim'
const web = 'https://github.com'
const run = promisify(execFile)

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'prestige-kim-portfolio' },
    signal: AbortSignal.timeout(15000),
    ...options,
  })
  if (!response.ok) {
    const error = new Error(`GitHub returned ${response.status} for ${url}`)
    error.status = response.status
    throw error
  }
  return response
}

// The token is used only on api.github.com. Local runs can use the existing
// gh keyring without extracting its token. Both paths have a public fallback.
async function api(path, query) {
  try {
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
    if (token) {
      const response = await request(`https://api.github.com/${path}`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        ...(query && { method: 'POST', body: JSON.stringify({ query }) }),
      })
      return await response.json()
    }
    const args = ['api', '--hostname', 'github.com', path]
    if (query) args.push('-f', `query=${query}`)
    const { stdout } = await run('gh', args, { timeout: 15000, maxBuffer: 4 * 1024 * 1024 })
    return JSON.parse(stdout)
  } catch {
    if (query) throw new Error('GraphQL unavailable')
    return (await request(`https://api.github.com/${path}`)).json()
  }
}

function homepage(value) {
  if (!URL.canParse(value)) return ''
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
}

export async function repositories(get = api) {
  const repos = new Map()
  for (let page = 1; ; page++) {
    const batch = await get(`users/${login}/repos?type=owner&sort=full_name&per_page=100&page=${page}`)
    for (const r of batch) {
      if (r.private !== false || r.visibility !== 'public' || r.owner.login !== login) continue
      repos.set(r.name, {
        name: r.name,
        url: `${web}/${login}/${r.name}`,
        description: r.description ?? '',
        homepage: homepage(r.homepage),
        language: r.language ?? '',
        stars: r.stargazers_count,
        forks: r.forks_count,
        fork: r.fork,
        archived: r.archived,
        pushedAt: r.pushed_at || r.created_at,
        createdAt: r.created_at,
        topics: r.topics ?? [],
      })
    }
    if (batch.length < 100) break
  }
  if (!repos.size) throw new Error('Empty public repository list')
  return [...repos.values()].sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))
}

async function pinnedNames() {
  try {
    const result = await api(
      'graphql',
      `query {
      user(login: "${login}") {
        pinnedItems(first: 6, types: [REPOSITORY]) {
          nodes { ... on Repository { name nameWithOwner visibility } }
        }
      }
    }`,
    )
    if (result.errors) throw new Error('Incomplete GraphQL response')
    return result.data.user.pinnedItems.nodes
      .filter((r) => r.visibility === 'PUBLIC' && r.nameWithOwner === `${login}/${r.name}`)
      .map((r) => r.name)
  } catch {
    const html = await (await request(`${web}/${login}`)).text()
    const links = html.matchAll(/<a\b[^>]*PINNED_REPO[^>]*href="\/([^/"]+)\/([^/"]+)"/g)
    return [...links].filter(([, owner]) => owner === login).map(([, , name]) => name)
  }
}

// Always use the signed-out calendar. The owner's authenticated GraphQL
// contributionsCollection can count work that a visitor cannot see.
export function parseCalendar(html) {
  const counts = new Map()
  for (const [, id, text] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/g,
  )) {
    counts.set(id, text === 'No' ? 0 : Number(text.replaceAll(',', '')))
  }
  const days = []
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="([\d-]+)"/)?.[1]
    const level = Number(cell.match(/data-level="([0-4])"/)?.[1])
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1])
    if (!date || !Number.isInteger(level) || !Number.isInteger(count)) {
      throw new Error('Unrecognized GitHub contribution cell')
    }
    days.push({ date, count, level })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  if (
    days.length < 365 ||
    days.length > 372 ||
    days.some(({ date }, i) => Date.parse(date) !== Date.parse(days[0].date) + i * 86400000)
  ) {
    throw new Error('Incomplete public contribution calendar')
  }
  return { total: days.reduce((sum, d) => sum + d.count, 0), days }
}

function plainText(markdown) {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d\ufe0f*`]/gu, '')
    .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseProfile(readme) {
  const sections = []
  let current
  const visible = readme.replace(/<!--[\s\S]*?(?:-->|$)/g, '').replace(/^```[\s\S]*?^```[^\n]*/gm, '')
  for (const line of visible.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(line)) {
      const title = plainText(line.replace(/^##\s+/, ''))
      current = undefined
      if (
        /^(Highlights|Experience|Activities|Education|Awards|주요 이력|경력|경험|활동|학력|교육|수상|수상 이력)$/i.test(
          title,
        )
      ) {
        current = { title, items: [] }
        sections.push(current)
      }
      continue
    }
    const item = line.match(/^(\s*)[-*+]\s+(.+)/)
    if (!item || !current) continue
    const text = plainText(item[2])
    if (!text) continue
    if (item[1] && current.items.length) current.items[current.items.length - 1] += ` · ${text}`
    else current.items.push(text)
  }
  return sections.filter((section) => section.items.length)
}

function eventLink(type, payload) {
  const { head, action, number, issue, release, ref_type } = payload
  if (type === 'PushEvent' && /^[a-f0-9]{40}$/.test(head)) return ['push', `/commit/${head}`]
  const pr = number ?? payload.pull_request?.number
  if (type === 'PullRequestEvent' && Number.isInteger(pr)) return ['pr', `/pull/${pr}`]
  if (type === 'IssuesEvent' && Number.isInteger(issue?.number))
    return ['issue', `/issues/${issue.number}`]
  if (type === 'ReleaseEvent' && action === 'published' && release?.tag_name) {
    return ['release', `/releases/tag/${encodeURIComponent(release.tag_name)}`]
  }
  if (type === 'CreateEvent' && ref_type === 'repository') return ['create', '']
  if (type === 'ForkEvent') return ['fork', '']
}

// One entry per repository per day, favoring milestones over repeated pushes.
export function activityFeed(events, publicNames) {
  const daily = new Map()
  const priority = ['push', 'issue', 'pr', 'fork', 'create', 'release']
  for (const event of events) {
    if (event.public !== true || event.actor.login !== login) continue
    const fullName = event.type === 'ForkEvent' ? event.payload.forkee?.full_name : event.repo.name
    if (!/^[\w-]+\/[\w.-]+$/.test(fullName ?? '')) continue
    const [owner, name] = fullName.split('/')
    if (owner === login && !publicNames.has(name)) continue
    const link = eventLink(event.type, event.payload)
    if (!link) continue
    const [type, path] = link
    const date = event.created_at
    const key = fullName + '/' + date.slice(0, 10)
    const old = daily.get(key)
    if (old && priority.indexOf(old.type) > priority.indexOf(type)) continue
    if (old?.type === type && old.date >= date) continue
    daily.set(key, {
      type,
      repo: owner === login ? name : fullName,
      url: web + '/' + fullName + path,
      date,
    })
  }
  return [...daily.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)
}

async function snapshot() {
  const [repos, pins, events, html] = await Promise.all([
    repositories(),
    pinnedNames(),
    api(`users/${login}/events/public?per_page=100`),
    request(`${web}/users/${login}/contributions`).then((response) => response.text()),
  ])
  const names = new Set(repos.map((r) => r.name))
  const pinned = pins.filter((name) => names.has(name))
  const calendar = parseCalendar(html)
  const activity = activityFeed(events, names)
  let profileSections = []
  if (names.has(login)) {
    const file = await api(`repos/${login}/${login}/readme`).catch((error) => {
      if (error.status !== 404) throw error
    })
    if (file) profileSections = parseProfile(Buffer.from(file.content, 'base64').toString('utf8'))
  }
  return {
    login,
    updatedAt: new Date().toISOString(),
    repos,
    pinned,
    calendar,
    activity,
    profileSections,
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = await snapshot().catch(async (error) => {
    console.warn(`GitHub sync failed, retrying in 3 seconds. ${error.message}`)
    await sleep(3000)
    return snapshot()
  })
  const target = new URL('../src/data/github.json', import.meta.url)
  const temporary = new URL(`github.${process.pid}.tmp`, target)
  await mkdir(new URL('.', target), { recursive: true })
  await writeFile(temporary, JSON.stringify(data, null, 2) + '\n')
  await rename(temporary, target)
  console.log(
    `Synced ${data.repos.length} public repositories, ${data.pinned.length} pins, ${data.calendar.total} contributions, ${data.activity.length} activities and ${data.profileSections.length} profile sections.`,
  )
}
