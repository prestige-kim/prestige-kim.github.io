import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cards, calendar, experience, selected } from '../src/content.js'
import data from '../src/data/github.json' with { type: 'json' }

test('each pinned project exists with a public repository and translated card', () => {
  const work = selected(data)
  assert.ok(work.length > 0)
  if (data.pinned.length)
    assert.deepEqual(
      work.map((r) => r.name),
      data.pinned,
    )
  for (const lang of ['ko', 'en']) {
    const markup = cards(data, lang)
    assert.equal(markup.match(/<article>/g).length, work.length)
    assert.doesNotMatch(markup, /undefined/)
  }
})
test('the calendar sums to the published total and renders one cell per date', () => {
  const { days, total } = data.calendar
  assert.equal(
    days.reduce((n, d) => n + d.count, 0),
    total,
  )
  assert.equal(calendar(data.calendar, 'ko').match(/data-day=/g).length, days.length)
})
test('unrecognized profile entries and project copy are escaped', () => {
  const item = '<img src=x onerror=alert(1)>'
  const html = experience(
    { profileSections: [{ title: 'Activities', items: [item] }], login: data.login },
    'en',
  )
  const card = cards(
    { repos: [{ name: 'example', description: item, topics: [item] }], pinned: ['example'] },
    'ko',
  )
  for (const result of [card, html]) {
    assert.doesNotMatch(result, /<img/)
    assert.match(result, /&lt;img/)
  }
})
test('unpinned and removed projects do not leave broken cards', () => {
  const repos = [{ name: 'fork', fork: true }, { name: 'project' }, { name: 'archived', archived: true }]
  assert.deepEqual(selected({ repos, pinned: ['gone'] }), [repos[1]])
})
