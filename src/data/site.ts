import snapshot from './github.json'
import type { Day, Language } from '../archiveUtils'

type Entry = { url: string; repo: string; date: string }
type Release = Entry & { name: string; tag: string; prerelease: boolean }
export type Repo = {
  name: string
  url: string
  description: string
  homepage: string
  language: string
  languages: Language[]
  stars: number
  forks: number
  fork: boolean
  archived: boolean
  pushedAt: string
  createdAt: string
  topics: string[]
}
type Snapshot = {
  login: string
  updatedAt: string
  repos: Repo[]
  pinned: string[]
  calendar: { total: number; days: Day[] }
  releases: Release[]
  stable?: Release[]
  activity: (Entry & { type: string })[]
}

// A JSON import infers never[] for an empty feed. The API can legitimately
// return no releases, no public events or no pinned repositories.
const data: Snapshot = snapshot
export default data
export const stable = data.stable ?? data.releases.filter((r) => !r.prerelease)
export const featured = data.pinned
  .map((name) => data.repos.find((repo) => repo.name === name))
  .filter((r): r is Repo => !!r)
const publicWork = data.repos.filter(
  (r) => !r.archived && !r.fork && ![data.login, data.login + '.github.io'].includes(r.name),
)
export const selected = featured.length ? featured : publicWork.slice(0, 4)
