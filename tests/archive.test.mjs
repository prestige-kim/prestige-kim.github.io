import test from 'node:test'
import assert from 'node:assert/strict'
import { calendarWindow, languageShares } from '../src/archiveUtils.ts'

function calendarThrough(date) {
  return Array.from({ length: 371 }, (_, i) => ({
    date: new Date(Date.parse(date) - (370 - i) * 86400000).toISOString().slice(0, 10),
    count: i === 0 ? 100 : i === 370 ? 2 : 0,
    level: i === 0 ? 4 : i === 370 ? 1 : 0,
  }))
}

test('calendar trims GitHub padding, counts the final day, and aligns weeks to Sunday', () => {
  const days = calendarThrough('2026-12-12')
  const annual = calendarWindow(days, 12)
  assert.equal(annual.days.length, 365)
  assert.equal(annual.days[0].date, '2025-12-13')
  assert.equal(annual.offset, 6)
  assert.equal(annual.weeks, 53)
  assert.equal(annual.total, 2)
  assert.equal(annual.active, 1)
  assert.equal(calendarWindow(days, 6).days[0].date, '2026-06-13')
  assert.equal(calendarWindow(days, 3).days[0].date, '2026-09-13')
})

test('calendar clamps nonexistent month-end dates and preserves leap days', () => {
  assert.equal(calendarWindow(calendarThrough('2024-05-31'), 3).days[0].date, '2024-03-01')
  assert.equal(calendarWindow(calendarThrough('2024-02-29'), 12).days.length, 366)
  assert.equal(calendarWindow(calendarThrough('2025-02-28'), 12).days[0].date, '2024-02-29')
})

test('language shares weight bytes across repositories and exclude forks', () => {
  const language = (name, bytes) => ({ name, bytes, color: '#abc' })
  const shares = languageShares([
    { fork: false, languages: [language('A', 25), language('B', 25)] },
    { fork: false, languages: [language('A', 50)] },
    { fork: true, languages: [language('C', 500)] },
  ])
  assert.deepEqual(
    shares.map((item) => [item.name, item.percent]),
    [
      ['A', 75],
      ['B', 25],
    ],
  )
  assert.deepEqual(languageShares([{ fork: false, languages: [] }]), [])
  const many = languageShares([
    { fork: false, languages: Array.from('ABCDEFG', (name, i) => language(name, i + 1)) },
  ])
  assert.equal(many.length, 6)
  assert.equal(many.at(-1).name, 'Other')
  assert.equal(many.at(-1).bytes, 3)
  assert.equal(
    many.reduce((sum, item) => sum + item.bytes, 0),
    28,
  )
})
