export type Day = { date: string; count: number; level: number }
export type Language = { name: string; color: string; bytes: number }

// GitHub pads its calendar to week boundaries. Count the trailing calendar
// months through the final reported day, independent of visitor time zone.
export function calendarWindow(days: Day[], months: number) {
  const end = new Date(days[days.length - 1].date)
  const year = end.getUTCFullYear()
  const month = end.getUTCMonth() - months
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cutoff = new Date(Date.UTC(year, month, Math.min(last, end.getUTCDate()))).toISOString().slice(0, 10)
  const visible = days.filter((day) => day.date > cutoff)
  const offset = new Date(visible[0].date).getUTCDay()
  return {
    days: visible,
    offset,
    weeks: Math.ceil((visible.length + offset) / 7),
    total: visible.reduce((sum, day) => sum + day.count, 0),
    active: visible.filter((day) => day.count > 0).length,
  }
}

export function languageShares(repos: { fork: boolean; languages?: Language[] }[]) {
  const totals = new Map<string, Language>()
  let total = 0
  for (const repo of repos) {
    if (repo.fork) continue
    for (const lang of repo.languages ?? []) {
      if (lang.bytes <= 0) continue
      const bytes = (totals.get(lang.name)?.bytes ?? 0) + lang.bytes
      totals.set(lang.name, { ...lang, bytes })
      total += lang.bytes
    }
  }
  const sorted = [...totals.values()].sort((a, b) => b.bytes - a.bytes)
  if (sorted.length > 6) {
    const bytes = sorted.splice(5).reduce((sum, lang) => sum + lang.bytes, 0)
    sorted.push({ name: 'Other', color: '#8b949e', bytes })
  }
  return sorted.map((lang) => ({ ...lang, percent: (100 * lang.bytes) / total }))
}
