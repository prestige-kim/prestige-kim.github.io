// Repository names are stable when GitHub pins are reordered or removed.
// Resolve only names in the latest public snapshot, never arbitrary URLs.
export function projectForHash<T extends { name: string }>(hash: string, repos: readonly T[]) {
  if (!hash.startsWith('#project/')) return null
  const name = hash.slice('#project/'.length)
  return repos.find((repo) => repo.name === name) ?? null
}

export function projectHash(name: string) {
  return '#project/' + encodeURIComponent(name)
}

export function projectURL(origin: string, lang: 'ko' | 'en', name: string) {
  const url = new URL('/', origin)
  url.searchParams.set('lang', lang)
  url.hash = projectHash(name)
  return url.href
}
