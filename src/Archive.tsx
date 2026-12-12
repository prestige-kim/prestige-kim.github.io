'use client'

import { memo, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import data from './data/site'
import { stories } from './data/projects'
import { calendarWindow, languageShares } from './archiveUtils'

type Props = { lang: 'ko' | 'en' }
const repos = data.repos
const { releases, activity: events } = data
const profile = 'https://github.com/' + data.login
const languages = languageShares(repos)
const primary = [...new Set(repos.map((repo) => repo.language))].sort()
const perPage = 6
const terms = new Map(
  repos.map((repo) => {
    const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
    const editorial = story
      ? [story.name, story.field, story.summary.ko, story.summary.en, ...story.tools]
      : []
    return [
      repo.name,
      [repo.name, repo.description, ...repo.topics, ...repo.languages.map((l) => l.name), ...editorial]
        .join(' ')
        .toLowerCase(),
    ]
  }),
)
const dates = (iso: string) => iso.slice(0, 10).replaceAll('-', '.')

function Arrow() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M2 14 14 2M3 2h11v11" />
    </svg>
  )
}

// A single tab stop with arrow-key navigation. Memoizing cells keeps pointer
// movement from rendering the full year again for every day crossed.
const DayButton = memo(function DayButton({
  index,
  label,
  current,
  active,
  level,
  row,
  select,
  hover,
}: {
  index: number
  label: string
  current: boolean
  active: boolean
  level: number
  row: number
  select: (index: number) => void
  hover: (index: number | null) => void
}) {
  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const cells = event.currentTarget.closest('.archive-grid')?.querySelectorAll('button')
    if (!cells) return
    const last = cells.length - 1
    const moves: Record<string, number> = {
      ArrowLeft: index - 7,
      ArrowRight: index + 7,
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: last,
    }
    if (!Object.hasOwn(moves, event.key)) return
    event.preventDefault()
    cells[Math.max(0, Math.min(last, moves[event.key]))].focus()
  }

  return (
    <button
      type="button"
      aria-label={label}
      tabIndex={current ? 0 : -1}
      data-level={level}
      style={{ gridRow: row }}
      data-active={active}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') hover(index)
      }}
      onClick={() => select(index)}
      onFocus={() => {
        select(index)
        hover(null)
      }}
      onKeyDown={navigate}
    />
  )
})

function Calendar({ lang }: Props) {
  const ko = lang === 'ko'
  const [months, setMonths] = useState(12)
  const [selected, setSelected] = useState(-1)
  const [hover, setHover] = useState<number | null>(null)
  const { days, offset, weeks, total, active } = useMemo(
    () => calendarWindow(data.calendar.days, months),
    [months],
  )
  const last = days.length - 1
  const current = selected < 0 ? last : selected
  const inspected = hover ?? current
  const monthLabel = useMemo(() => new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' }), [lang])
  const countText = (n: number) =>
    ko ? '기여 ' + n + '회' : n + (n === 1 ? ' contribution' : ' contributions')
  const summary = (i: number) => dates(days[i].date) + ' · ' + countText(days[i].count)

  const half = Math.ceil(weeks / 2)
  return (
    <div className="archive-calendar">
      <div className="archive-line">
        <h3>{ko ? '기여 기록' : 'Contributions'}</h3>
        <div className="archive-range" role="group" aria-label={ko ? '조회 기간' : 'Contribution period'}>
          {[3, 6, 12].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={months === n}
              aria-label={ko ? n + '개월' : n + 'M · ' + n + ' months'}
              onClick={() => {
                setMonths(n)
                setSelected(-1)
                setHover(null)
              }}
            >
              {n}
              {ko ? '개월' : 'M'}
            </button>
          ))}
        </div>
      </div>
      <div className="archive-summary" aria-live="polite" aria-atomic="true">
        <strong>{total.toLocaleString(lang)}</strong>
        <span>{ko ? '회 기여' : 'contributions'}</span>
        <span>{ko ? '활동 ' + active + '일' : active + (active === 1 ? ' active day' : ' active days')}</span>
        <span className="archive-date">
          {dates(days[0].date)} – {dates(days[last].date)}
        </span>
      </div>
      <div
        className={'archive-grid' + (months === 12 ? ' archive-year' : '')}
        style={{ '--weeks': weeks, '--half': half } as CSSProperties}
        role="group"
        aria-label={ko ? '날짜별 기여 기록. 방향키로 이동' : 'Daily contributions. Navigate with arrow keys'}
        onPointerLeave={() => setHover(null)}
      >
        {Array.from({ length: weeks }, (_, week) => {
          const start = week * 7 - offset
          const from = Math.max(0, start)
          const weekDays = days.slice(from, start + 7)
          const first = weekDays.find((day) => day.date.endsWith('-01'))
          const label = first ? monthLabel.format(new Date(first.date)) : ''
          return (
            <div
              className={'archive-week' + (week === half - 1 ? ' archive-midpoint' : '')}
              key={weekDays[0].date}
            >
              <span aria-hidden="true">{label}</span>
              {weekDays.map((day, n) => {
                const i = from + n
                return (
                  <DayButton
                    key={day.date}
                    index={i}
                    label={summary(i)}
                    current={current === i}
                    active={inspected === i}
                    level={day.level}
                    row={i - start + 2}
                    select={setSelected}
                    hover={setHover}
                  />
                )
              })}
            </div>
          )
        })}
      </div>
      <div className="archive-calendar-foot">
        <div className="archive-reading">
          <button
            type="button"
            disabled={current === 0}
            aria-label={ko ? '전날' : 'Previous day'}
            onClick={() => setSelected(current - 1)}
          >
            ←
          </button>
          <span aria-live={hover === null ? 'polite' : 'off'}>{summary(inspected)}</span>
          <button
            type="button"
            disabled={current === last}
            aria-label={ko ? '다음 날' : 'Next day'}
            onClick={() => setSelected(current + 1)}
          >
            →
          </button>
        </div>
        <span className="archive-legend">
          {ko ? '적음' : 'Less'}
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-level={n} />
          ))}
          {ko ? '많음' : 'More'}
        </span>
        <a href={profile + '?tab=overview&from=' + days[0].date + '&to=' + days[last].date}>
          {ko ? 'GitHub에서 보기' : 'View on GitHub'} <Arrow />
        </a>
      </div>
    </div>
  )
}

function Languages({ lang }: Props) {
  const ko = lang === 'ko'
  if (!languages.length) return null
  return (
    <div className="archive-languages">
      <div className="archive-line">
        <h3>{ko ? '언어 비율' : 'Languages'}</h3>
        <span>
          {ko
            ? '포크를 제외한 공개 저장소의 코드 용량 기준'
            : 'By code bytes in public repositories, excluding forks'}
        </span>
      </div>
      <div className="archive-bar" aria-hidden="true">
        {languages.map((item) => (
          <i key={item.name} style={{ width: item.percent + '%', background: item.color }} />
        ))}
      </div>
      <ul>
        {languages.map((item) => (
          <li key={item.name}>
            <i style={{ background: item.color }} />
            {item.name === 'Other' && ko ? '기타' : item.name}
            <span>{item.percent < 0.1 ? '<0.1' : item.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Recent({ lang }: Props) {
  const ko = lang === 'ko'
  const [expanded, setExpanded] = useState(false)
  const kinds: Record<string, string> = ko
    ? { push: '푸시', pr: '풀 리퀘스트', release: '릴리스', issue: '이슈', fork: '포크', create: '생성' }
    : { push: 'Push', pr: 'Pull request', release: 'Release', issue: 'Issue', fork: 'Fork', create: 'Create' }
  const groups = [
    {
      title: ko ? '최근 공개 활동' : 'Recent public activity',
      rows: events.map((event) => ({ ...event, label: kinds[event.type] ?? event.type })),
    },
    {
      title: ko ? '최근 릴리스' : 'Latest releases',
      rows: releases.map((item) => ({
        ...item,
        label: (item.tag || item.name) + (item.prerelease ? (ko ? ' · 사전 릴리스' : ' · Pre-release') : ''),
      })),
    },
  ]
  return (
    <div className="archive-log">
      <div className="archive-recent" id="recent-feed">
        {groups.map(
          ({ title, rows }) =>
            rows.length > 0 && (
              <div key={title}>
                <h3>{title}</h3>
                <ul>
                  {rows.slice(0, expanded ? 12 : 4).map((row) => (
                    <li key={row.url + row.date}>
                      <a href={row.url}>
                        <time dateTime={row.date}>{dates(row.date)}</time>
                        <span>{row.repo}</span>
                        <small>{row.label}</small>
                        <Arrow />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ),
        )}
      </div>
      {groups.some((g) => g.rows.length > 4) && (
        <button
          type="button"
          className="archive-expand"
          aria-controls="recent-feed"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? ko
              ? '기록 접기'
              : 'Show less'
            : ko
              ? '활동과 릴리스 더 보기'
              : 'More activity and releases'}{' '}
          <span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </button>
      )}
    </div>
  )
}

function Directory({ lang }: Props) {
  const ko = lang === 'ko'
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('*')
  const [page, setPage] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const search = query.trim().toLowerCase()
  const results = repos.filter(
    (repo) => (language === '*' || repo.language === language) && terms.get(repo.name)?.includes(search),
  )
  const pages = Math.ceil(results.length / perPage)
  function changePage(index: number) {
    setPage(index)
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div id="repositories" className="archive-directory">
      <div className="archive-line">
        <h3 ref={heading} tabIndex={-1}>
          {ko ? '공개 저장소' : 'Public repositories'}
          <span role="status">
            {results.length} / {repos.length}
          </span>
        </h3>
        <div className="archive-filters">
          <label>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            >
              <circle cx="7.25" cy="7.25" r="5.75" />
              <path d="m11.5 11.5 5 5" />
            </svg>
            <input
              ref={field}
              type="search"
              value={query}
              autoComplete="off"
              placeholder={ko ? '저장소 검색' : 'Search'}
              aria-label={ko ? '저장소 검색' : 'Search repositories'}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
            />
          </label>
          <select
            aria-label={ko ? '주 언어' : 'Primary language'}
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value)
              setPage(0)
            }}
          >
            <option value="*">{ko ? '모든 언어' : 'All languages'}</option>
            {primary.map((name) => (
              <option key={name} value={name}>
                {name || (ko ? '미지정' : 'Unspecified')}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="archive-columns archive-labels">
        <span>{ko ? '저장소' : 'Repository'}</span>
        <span>{ko ? '주 언어' : 'Primary language'}</span>
        <span>{ko ? '마지막 푸시' : 'Last push'}</span>
      </div>
      <ul>
        {results.slice(page * perPage, (page + 1) * perPage).map((repo) => (
          <li key={repo.name}>
            <a className="archive-columns" href={repo.url}>
              <span>
                {repo.name}
                {Object.hasOwn(stories, repo.name) &&
                  !repo.name.toLowerCase().includes(stories[repo.name].name.toLowerCase()) && (
                    <small>{stories[repo.name].name}</small>
                  )}
                {repo.fork && <small>Fork</small>}
                {repo.archived && <small>{ko ? '보관됨' : 'Archived'}</small>}
              </span>
              <span>{repo.language || '—'}</span>
              <time dateTime={repo.pushedAt}>
                <span>{ko ? '푸시' : 'Push'} · </span>
                {dates(repo.pushedAt)}
              </time>
              <Arrow />
            </a>
          </li>
        ))}
      </ul>
      {!results.length && (
        <div className="archive-empty">
          <p>{ko ? '일치하는 저장소가 없습니다.' : 'No matching repositories.'}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setLanguage('*')
              setPage(0)
              field.current?.focus()
            }}
          >
            {ko ? '필터 초기화' : 'Clear filters'}
          </button>
        </div>
      )}
      {pages > 1 && (
        <nav className="archive-pages" aria-label={ko ? '저장소 페이지' : 'Repository pages'}>
          <button type="button" disabled={page === 0} onClick={() => changePage(page - 1)}>
            ← {ko ? '이전' : 'Prev'}
          </button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <button type="button" disabled={page === pages - 1} onClick={() => changePage(page + 1)}>
            {ko ? '다음' : 'Next'} →
          </button>
        </nav>
      )}
    </div>
  )
}

export function Archive({ lang }: Props) {
  return (
    <section className="archive" id="archive" aria-labelledby="archive-title">
      <div className="wrap">
        <div className="archive-line archive-heading">
          <h2 className="section-title" id="archive-title">
            {lang === 'ko' ? 'GitHub 아카이브' : 'GitHub archive'}
          </h2>
          <a href={profile}>
            @{data.login} <Arrow />
          </a>
        </div>
        <Calendar lang={lang} />
        <Languages lang={lang} />
        <Recent lang={lang} />
        <Directory lang={lang} />
        <p className="archive-source">
          {lang === 'ko' ? 'GitHub 동기화' : 'GitHub snapshot'} ·{' '}
          <time dateTime={data.updatedAt}>
            {dates(data.updatedAt)} {data.updatedAt.slice(11, 16)} UTC
          </time>
        </p>
      </div>
    </section>
  )
}
