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
    redirect: 'error',
  })
  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status} for ${url}`)
  }
  return response
}

// Never extract local keyring credentials. Actions grants this step read-only
// access, and the signed-out contribution calendar gets no authorization header.
async function api(path, query) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  if (token) {
    const response = await request(`https://api.github.com/${path}`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(query && { method: 'POST', body: JSON.stringify({ query }) }),
    })
    return response.json()
  }
  const args = ['api', '--hostname', 'github.com', path]
  if (query) args.push('-f', `query=${query}`)
  try {
    const { stdout } = await run('gh', args, { timeout: 20000, maxBuffer: 8 * 1024 * 1024 })
    return JSON.parse(stdout)
  } catch {
    throw new Error(`GitHub CLI request failed for ${path}. Check connectivity and gh access.`)
  }
}

function publicText(value) {
  return (value ?? '').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/gu, '').trim()
}

function homepage(value) {
  if (!URL.canParse(value) || value.includes('@')) return ''
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
}

export async function repositories(get = api) {
  const repos = new Map()
  for (let page = 1; ; page++) {
    const batch = await get(`users/${login}/repos?type=owner&sort=full_name&per_page=100&page=${page}`)
    for (const r of batch) {
      if (r.private !== false || r.visibility !== 'public' || r.owner?.login !== login) continue
      if (!r.name || !/^[\w.-]+$/.test(r.name) || /^\.{1,2}$/.test(r.name)) continue
      repos.set(r.name, {
        name: r.name,
        url: `${web}/${login}/${r.name}`,
        description: publicText(r.description),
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

// Join REST and GraphQL on the public owner/name allowlist. A transient
// disagreement (e.g. a new repository during the run) triggers a full retry.
export async function metadata(repos, get = api) {
  const names = new Set(repos.map((repo) => repo.name))
  const allowed = (repo) =>
    repo?.visibility === 'PUBLIC' && repo.nameWithOwner === `${login}/${repo.name}` && names.has(repo.name)
  const languages = new Map()
  const releases = []
  let pinned
  let cursor = null
  do {
    const result = await get(
      'graphql',
      `query {
      user(login: "${login}") {
        pinnedItems(first: 6, types: [REPOSITORY]) {
          nodes { ... on Repository { name nameWithOwner visibility } }
        }
        repositories(first: 50, after: ${JSON.stringify(cursor)}, privacy: PUBLIC,
          ownerAffiliations: [OWNER], orderBy: {field: NAME, direction: ASC}) {
          pageInfo { hasNextPage endCursor }
          nodes {
            name nameWithOwner visibility
            languages(first: 100, orderBy: {field: SIZE, direction: DESC}) {
              edges { size node { name color } }
            }
            latestRelease { name tagName url isDraft isPrerelease publishedAt }
            releases(first: 20, orderBy: {field: CREATED_AT, direction: DESC}) {
              nodes { name tagName url isDraft isPrerelease publishedAt }
            }
          }
        }
      }
    }`,
    )
    if (result.errors?.length) throw new Error('Incomplete GitHub GraphQL response')
    const user = result.data.user
    pinned ??= user.pinnedItems.nodes.filter(allowed).map((repo) => repo.name)
    const { nodes, pageInfo } = user.repositories
    for (const repo of nodes.filter(allowed)) {
      languages.set(
        repo.name,
        repo.languages.edges.map(({ size, node }) => ({
          name: node.name,
          color: node.color || '#8b949e',
          bytes: size,
        })),
      )
      const versions = new Set()
      for (const release of [...repo.releases.nodes, repo.latestRelease]) {
        if (!release || versions.has(release.url)) continue
        const { isDraft, isPrerelease, publishedAt, url, tagName, name } = release
        if (isDraft !== false || !Number.isFinite(Date.parse(publishedAt)) || !tagName) continue
        const prefix = `${web}/${repo.nameWithOwner}/releases/tag/`
        if (!homepage(url).startsWith(prefix) || publicText(tagName) !== tagName) continue
        versions.add(url)
        releases.push({
          url,
          name: publicText(name) || tagName,
          repo: repo.name,
          tag: tagName,
          date: publishedAt,
          prerelease: isPrerelease,
        })
      }
    }
    if (!pageInfo.hasNextPage) break
    if (!pageInfo.endCursor || cursor === pageInfo.endCursor) throw new Error('Invalid repository pagination')
    cursor = pageInfo.endCursor
  } while (cursor)
  if (languages.size !== names.size) throw new Error('Incomplete public repository metadata')
  releases.sort((a, b) => b.date.localeCompare(a.date))
  return {
    repos: repos.map((repo) => {
      // Some forks omit the REST primary language despite having public byte counts.
      const breakdown = languages.get(repo.name)
      return { ...repo, language: repo.language || breakdown[0]?.name || '', languages: breakdown }
    }),
    pinned,
    releases: releases.slice(0, 12),
    // Keep one stable version per project even during a long prerelease cycle.
    stable: releases.filter(
      (release, i) =>
        !release.prerelease &&
        i === releases.findIndex((other) => !other.prerelease && other.repo === release.repo),
    ),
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

function eventLink(type, payload) {
  const { head, action, number, issue, release, ref_type } = payload
  if (type === 'PushEvent' && /^[a-f0-9]{40}$/.test(head)) return ['push', `/commit/${head}`]
  const pr = number ?? payload.pull_request?.number
  if (type === 'PullRequestEvent' && Number.isInteger(pr)) return ['pr', `/pull/${pr}`]
  if (type === 'IssuesEvent' && Number.isInteger(issue?.number)) return ['issue', `/issues/${issue.number}`]
  if (
    type === 'ReleaseEvent' &&
    action === 'published' &&
    !release?.draft &&
    release?.tag_name &&
    publicText(release.tag_name) === release.tag_name
  ) {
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
    if (event.public !== true || event.actor?.login !== login) continue
    if (!event.payload || !Number.isFinite(Date.parse(event.created_at))) continue
    const fullName = event.type === 'ForkEvent' ? event.payload.forkee?.full_name : event.repo?.name
    if (!/^[\w-]+\/[\w.-]+$/.test(fullName ?? '')) continue
    const [owner, name] = fullName.split('/')
    if (/^\.{1,2}$/.test(name) || (owner === login && !publicNames.has(name))) continue
    const link = eventLink(event.type, event.payload)
    if (!link) continue
    const [type, path] = link
    const date = event.created_at
    const key = fullName + '/' + date.slice(0, 10)
    const old = daily.get(key)
    if (old && priority.indexOf(old.type) > priority.indexOf(type)) continue
    if (old?.type === type && old.date >= date) continue
    daily.set(key, { type, repo: owner === login ? name : fullName, url: web + '/' + fullName + path, date })
  }
  return [...daily.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)
}

export async function snapshot(get = api, load = request) {
  const [details, events, html] = await Promise.all([
    repositories(get).then((repos) => metadata(repos, get)),
    get(`users/${login}/events/public?per_page=100`),
    load(`${web}/users/${login}/contributions`).then((response) => response.text()),
  ])
  const names = new Set(details.repos.map((repo) => repo.name))
  const calendar = parseCalendar(html)
  const activity = activityFeed(events, names)
  // Preserve the old field for readers. Published biography is curated separately.
  return { login, updatedAt: new Date().toISOString(), ...details, calendar, activity, profileSections: [] }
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
    `Synced ${data.repos.length} public repositories, ${data.pinned.length} pins, ${data.calendar.total} contributions, ${data.activity.length} activities and ${data.releases.length} releases.`,
  )
}
