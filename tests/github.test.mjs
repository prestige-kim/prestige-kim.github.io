import assert from 'node:assert/strict'
import test from 'node:test'
import { activityFeed, parseCalendar, parseProfile, repositories } from '../scripts/github.mjs'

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

test('profile copy comes from visible bullets in approved sections only', () => {
  const markdown = [
    '# Name',
    '## 🧑🏻‍💻 Experience',
    '- Intern · **Example Org**',
    '  - *2026.06.29 ~ 2026.08.28*',
    '  - [Data](https://example.org)',
    '<!--',
    '## Experience',
    '- This is hidden',
    '-->',
    '## Contact',
    '- email@example.org',
    '## 🏅 수상',
    '- 🥈 Google AI Agent Challenge 2026 **우수상** <!-- notes -->',
    '### Details',
    '- not part of the list',
    '## Activities',
    '```',
    '- ignore code samples',
    '```',
    '- Hackathon',
  ].join('\n')
  assert.deepEqual(parseProfile(markdown), [
    { title: 'Experience', items: ['Intern · Example Org · 2026.06.29 ~ 2026.08.28 · Data'] },
    { title: '수상', items: ['Google AI Agent Challenge 2026 우수상'] },
    { title: 'Activities', items: ['Hackathon'] },
  ])
})

test('calendar uses exact public tooltip counts, sorts dates and rejects partial data', () => {
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)
    const count = ['1 contribution', '14 contributions'][i] ?? 'No contributions'
    return `<td id="day-${i}" data-date="${date}" data-level="${[1, 4][i] ?? 0}"></td>
      <tool-tip for="day-${i}">${count} on this date</tool-tip>`
  })
  const calendar = parseCalendar(cells.toReversed().join(''))
  assert.equal(calendar.total, 15)
  assert.deepEqual(calendar.days[1], { date: '2025-01-02', count: 14, level: 4 })
  assert.throws(() => parseCalendar(cells.slice(1).join('')), /Incomplete/)
  assert.throws(
    () => parseCalendar(cells.join('').replace('14 contributions', 'Unknown')),
    /Unrecognized/,
  )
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
