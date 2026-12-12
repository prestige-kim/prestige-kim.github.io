import test from 'node:test'
import assert from 'node:assert/strict'
import { projectForHash, projectHash, projectURL } from '../src/projectLink.ts'

test('links survive changed pins but never resolve to a missing or non-public project', () => {
  const records = [{ name: 'DoIt' }, { name: 'CV_Term_Project' }, { name: 'claude-mods' }]
  for (const item of records) assert.equal(projectForHash(projectHash(item.name), records.toReversed()), item)
  for (const hash of [
    '#project/removed',
    '#work',
    '#project/',
    '//unknown',
    '#project/__proto__',
    '#project/../',
    '%',
    '#project/%E0',
  ])
    assert.equal(projectForHash(hash, records), null)
})

test('shared links select the current language and omit the sender’s unrelated URL parameters', () => {
  const url = projectURL('https://prestige-kim.github.io/?ref=private#archive', 'en', 'DoIt')
  assert.equal(url, 'https://prestige-kim.github.io/?lang=en#project/DoIt')
})
