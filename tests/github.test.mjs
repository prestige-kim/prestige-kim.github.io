import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { activityFeed, parseCalendar, metadata, repositories, snapshot } from '../scripts/github.mjs'

test('only public, owner-controlled repositories from every page are included', async () => {
  const repo = {
    owner: { login: 'prestige-kim' },
    visibility: 'public',
    private: false,
    name: 'app',
    pushed_at: '2026-03-22T00:00:00Z',
    homepage: 'https://example.org/app',
    permissions: { admin: true },
    email: 'private@example.org',
  }
  const pages = [
    [
      ...Array(98).fill(repo),
      { ...repo, name: 'hidden', private: true },
      { ...repo, name: 'internal', visibility: 'internal' },
    ],
    [
      { ...repo, name: 'next', pushed_at: '2026-12-11T00:00:00Z', homepage: 'javascript:alert(1)' },
      { ...repo, name: 'not-owned', owner: { login: 'elsewhere' } },
    ],
  ]
  let requested = 0
  const repos = await repositories(async (path) => {
    assert.ok(path.endsWith('&page=' + (requested + 1)))
    return pages[requested++]
  })
  assert.deepEqual(
    repos.map((r) => r.name),
    ['next', 'app'],
  )
  assert.equal(repos[0].homepage, '')
  assert.equal(repos[1].homepage, repo.homepage)
  assert.equal(repos[1].url, 'https://github.com/prestige-kim/app')
  assert.ok(!('permissions' in repos[1]) && !('email' in repos[1]))
  await assert.rejects(
    repositories(async () => []),
    /Empty public/,
  )
})

function calendarCells() {
  return Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)
    const count = ['1 contribution', '14 contributions'][i] ?? 'No contributions'
    return `<td id="day-${i}" data-date="${date}" data-level="${[1, 4][i] ?? 0}"></td>
      <tool-tip for="day-${i}">${count} on this date</tool-tip>`
  })
}

test('calendar uses exact public tooltip counts, sorts dates and rejects partial data', () => {
  const cells = calendarCells()
  const calendar = parseCalendar(cells.toReversed().join(''))
  assert.equal(calendar.total, 15)
  assert.deepEqual(calendar.days[1], { date: '2025-01-02', count: 14, level: 4 })
  assert.throws(() => parseCalendar(cells.slice(1).join('')), /Incomplete/)
  assert.throws(() => parseCalendar(cells.join('').replace('14 contributions', 'Unknown')), /Unrecognized/)
  assert.throws(() => parseCalendar(cells.join('').replace('2025-01-02', '2025-01-01')), /Incomplete/)
})

test('recent activity links to public milestones, deduplicating daily pushes', () => {
  const event = {
    type: 'PushEvent',
    public: true,
    created_at: '2026-12-11T13:36:19Z',
    actor: { login: 'prestige-kim' },
    repo: { name: 'prestige-kim/app' },
    payload: { head: 'a'.repeat(40), message: 'skip' },
  }
  const events = [
    event,
    { ...event, type: 'ReleaseEvent', payload: { action: 'published', release: { tag_name: 'v1.2' } } },
    { ...event, repo: { name: 'prestige-kim/no-longer-public' } },
    { ...event, public: false, repo: { name: 'org/private' } },
    { ...event, type: 'PullRequestEvent', repo: { name: 'org/tool' }, payload: { number: 7 } },
    { ...event, actor: { login: 'someone-else' }, repo: { name: 'org/elsewhere' } },
  ]
  assert.deepEqual(activityFeed(events, new Set(['app'])), [
    {
      type: 'release',
      repo: 'app',
      url: 'https://github.com/prestige-kim/app/releases/tag/v1.2',
      date: event.created_at,
    },
    { type: 'pr', repo: 'org/tool', url: 'https://github.com/org/tool/pull/7', date: event.created_at },
  ])
})

const app = {
  name: 'app',
  nameWithOwner: 'prestige-kim/app',
  visibility: 'PUBLIC',
  languages: { edges: [{ size: 814, node: { name: 'TypeScript', color: '#3178c6' } }] },
  releases: { nodes: [] },
}

function graph(nodes, pins = nodes, endCursor = null) {
  return {
    data: {
      user: {
        pinnedItems: { nodes: pins },
        repositories: { nodes, pageInfo: { hasNextPage: Boolean(endCursor), endCursor } },
      },
    },
  }
}

test('GraphQL pages preserve public pins and language metadata in their original order', async () => {
  const extra = { ...app, name: 'extra', nameWithOwner: 'prestige-kim/extra', languages: { edges: [] } }
  const unowned = { ...app, nameWithOwner: 'other/app' }
  const secret = { ...app, visibility: 'PRIVATE' }
  const pins = [unowned, extra, secret, app]
  const data = await metadata([{ name: 'app' }, { name: 'extra' }], async (path, query) => {
    assert.equal(path, 'graphql')
    assert.match(query, /privacy: PUBLIC/)
    if (query.includes('after: null')) return graph([app, secret, unowned], pins, 'cursor')
    assert.match(query, /after: "cursor"/)
    return graph([extra], pins)
  })
  assert.deepEqual(data.pinned, ['extra', 'app'])
  assert.equal(data.repos[0].language, 'TypeScript')
  assert.deepEqual(data.repos[0].languages, [{ name: 'TypeScript', color: '#3178c6', bytes: 814 }])
  assert.deepEqual(data.repos[1].languages, [])
})

test('published release history excludes drafts, spoofed URLs and raw author data', async () => {
  const one = {
    name: 'Launch user@example.com',
    tagName: 'v1',
    isDraft: false,
    isPrerelease: false,
    publishedAt: '2026-01-01T01:01:01Z',
    url: 'https://github.com/prestige-kim/app/releases/tag/v1',
    author: { email: 'unlisted@example.com' },
  }
  const two = {
    ...one,
    name: null,
    tagName: 'v2-beta',
    isPrerelease: true,
    publishedAt: '2026-01-02T01:01:01Z',
    url: 'https://github.com/prestige-kim/app/releases/tag/v2-beta',
  }
  const nodes = [
    one,
    two,
    { ...one, isDraft: true },
    { ...one, publishedAt: null },
    { ...one, url: 'https://github.com.evil.example/prestige-kim/app/releases/tag/v1' },
    { ...one, url: 'https://github.com/prestige-kim/private/releases/tag/v1' },
  ]
  const data = await metadata([{ name: 'app' }], async () => graph([{ ...app, releases: { nodes } }]))
  assert.deepEqual(data.releases, [
    { url: two.url, repo: 'app', tag: 'v2-beta', name: 'v2-beta', date: two.publishedAt, prerelease: true },
    { url: one.url, repo: 'app', tag: 'v1', name: 'Launch', date: one.publishedAt, prerelease: false },
  ])
})

test('partial GraphQL responses fail the sync before a new snapshot can be published', async () => {
  const repos = [{ name: 'app' }]
  await assert.rejects(
    metadata(repos, async () => ({ ...graph([app]), errors: [{}] })),
    /Incomplete/,
  )
  await assert.rejects(
    metadata(repos, async () => graph([])),
    /Incomplete/,
  )
  await assert.rejects(
    metadata(repos, async () => graph([app], [], 'stuck')),
    /pagination/,
  )
})

test('Actions credentials stay on the API host and never reach the public calendar or snapshot', async (t) => {
  const original = process.env.GITHUB_TOKEN
  t.after(() => {
    if (original === undefined) delete process.env.GITHUB_TOKEN
    else process.env.GITHUB_TOKEN = original
  })
  process.env.GITHUB_TOKEN = 'mock-ci-credential'
  const profile = { ...app, name: 'prestige-kim', nameWithOwner: 'prestige-kim/prestige-kim' }
  const calls = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.redirect, 'error')
    if (url === 'https://github.com/users/prestige-kim/contributions') {
      assert.equal(options.headers.Authorization, undefined)
      return new Response(calendarCells().join(''))
    }
    assert.equal(new URL(url).origin, 'https://api.github.com')
    assert.equal(options.headers.Authorization, 'Bearer mock-ci-credential')
    switch (new URL(url).pathname) {
      case '/graphql':
        assert.equal(options.method, 'POST')
        return Response.json(graph([profile]))
      case '/users/prestige-kim/repos':
        return Response.json([
          {
            owner: { login: 'prestige-kim' },
            visibility: 'public',
            private: false,
            name: 'prestige-kim',
            pushed_at: '2026-03-22T00:00:00Z',
            homepage: 'https://user:secret@invalid.example',
            description: 'Profile me@example.com',
          },
        ])
      case '/users/prestige-kim/events/public':
        return Response.json([])
      default:
        assert.fail('Unexpected request ' + url)
    }
  })
  const data = await snapshot()
  assert.equal(calls.mock.callCount(), 4)
  assert.deepEqual(data.profileSections, [])
  assert.equal(data.repos[0].description, 'Profile')
  assert.equal(data.repos[0].homepage, '')
  assert.doesNotMatch(JSON.stringify(data), /mock-ci-credential|@example|secret/)
})

test('the generated portfolio snapshot is public, consistent and newest first', async () => {
  const json = await readFile(new URL('../src/data/github.json', import.meta.url), 'utf8')
  const { login, repos, calendar, pinned, activity, releases, profileSections } = JSON.parse(json)
  assert.doesNotMatch(json, /[\w.+-]+@[\w.-]+\.[a-z]{2,}|github_pat_|gh[pousr]_[a-z\d]{30,}/i)
  assert.equal(login, 'prestige-kim')
  assert.deepEqual(profileSections, [])
  const names = new Set(repos.map((repo) => repo.name))
  assert.ok(names.size > 0)
  assert.equal(names.size, repos.length)
  for (const repo of repos) {
    assert.equal(repo.url, 'https://github.com/' + login + '/' + repo.name)
    assert.ok(!repo.homepage || new URL(repo.homepage).protocol === 'https:')
    assert.ok(
      repo.languages.every((lang) => lang.name && lang.bytes > 0 && /^#[a-f\d]{6}$/i.test(lang.color)),
    )
  }
  assert.ok(pinned.every((name) => names.has(name)))
  assert.ok(calendar.days.length >= 365)
  assert.equal(
    calendar.total,
    calendar.days.reduce((sum, day) => sum + day.count, 0),
  )
  for (const feed of [activity, releases]) {
    assert.ok(feed.length <= 12)
    feed.forEach(({ url, date }, i) => {
      assert.ok(url.startsWith('https://github.com/'))
      assert.ok(Number.isFinite(Date.parse(date)))
      if (i) assert.ok(date <= feed[i - 1].date)
    })
  }
  for (const release of releases) {
    assert.ok(names.has(release.repo))
    assert.ok(release.tag && release.name)
    assert.equal(typeof release.prerelease, 'boolean')
    assert.ok(release.url.startsWith(`https://github.com/${login}/${release.repo}/releases/tag/`))
  }
})

test('a long run of previews cannot displace a project’s stable release', async () => {
  const stable = {
    name: '1.0',
    tagName: 'v1',
    isDraft: false,
    isPrerelease: false,
    publishedAt: '2026-01-01T00:00:00Z',
    url: 'https://github.com/prestige-kim/app/releases/tag/v1',
  }
  const nodes = Array.from({ length: 20 }, (_, i) => ({
    ...stable,
    isPrerelease: true,
    tagName: 'beta-' + i,
    name: 'Preview ' + i,
    url: stable.url + '-beta-' + i,
    publishedAt: new Date(Date.UTC(2026, 1, i + 1)).toISOString(),
  }))
  const data = await metadata([{ name: 'app' }], async () =>
    graph([{ ...app, latestRelease: stable, releases: { nodes } }]),
  )
  assert.equal(data.releases.length, 12)
  assert.ok(data.releases.every((item) => item.prerelease))
  assert.deepEqual(
    data.stable.map((item) => item.tag),
    ['v1'],
  )
})
