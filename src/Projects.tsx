import { useEffect, useRef, useState } from 'react'
import data, { featured, selected, stable, type Repo } from './data/site'
import { stories } from './data/projects'
import { Dialog, Icon, type Lang } from './ui'
import { projectForHash, projectHash, projectURL } from './projectLink'

type Props = { lang: Lang; paused: boolean }
export const projectCount = selected.length
const digits = (n: number) => String(n).padStart(2, '0')

function ProjectArt({ repo, lang, paused }: Props & { repo: Repo }) {
  const holder = useRef<HTMLSpanElement>(null)
  const [failed, setFailed] = useState(false)
  const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
  useEffect(() => {
    const parent = holder.current
    if (!story || !parent) return
    let stale = false
    let dispose: (() => void) | undefined
    const enter = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        enter.disconnect()
        import('./motion')
          .then(({ mountScene }) => {
            if (stale) return
            dispose = mountScene(parent, repo.name, { lang, reduced: paused })
            if (!parent.firstChild) setFailed(true)
          })
          .catch(() => {
            if (!stale) setFailed(true)
          })
      },
      { rootMargin: '280px 0px' },
    )
    enter.observe(parent)
    return () => {
      stale = true
      enter.disconnect()
      dispose?.()
    }
  }, [repo, lang, paused, story])
  if (!story || failed)
    return (
      <span aria-hidden="true" className="generic-art">
        <Icon name="github" size={46} />
        <b>{repo.name.replaceAll('_', ' ')}</b>
        <small>
          {repo.language} / {repo.pushedAt.slice(0, 10)}
        </small>
      </span>
    )
  return <span aria-hidden="true" className="story-art" data-repo={repo.name} ref={holder} />
}

function ShareLink({ repo, lang }: { repo: Repo; lang: Lang }) {
  const ko = lang === 'ko'
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (status === 'manual') {
      field.current?.select()
    }
    if (status !== 'copied') return
    const timer = setTimeout(() => setStatus('idle'), 2300)
    return () => clearTimeout(timer)
  }, [status])
  const url = projectURL(location.origin, lang, repo.name)
  const label = ko ? '링크 복사' : 'Copy link'
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('manual')
      field.current?.select()
    }
  }
  return (
    <>
      <button type="button" className="copy-project" onClick={copy}>
        <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} />
        <span role="status">{status === 'copied' ? (ko ? '복사 완료' : 'Copied') : label}</span>
      </button>
      {status === 'manual' && (
        <input
          className="project-url"
          readOnly
          value={url}
          ref={field}
          onFocus={(e) => e.target.select()}
          aria-label={ko ? '이 링크를 복사하세요' : 'Copy this link'}
        />
      )}
    </>
  )
}

function Brief({
  repo,
  lang,
  paused,
  next,
  close,
}: Props & { repo: Repo; next: () => void; close: () => void }) {
  const ko = lang === 'ko'
  const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
  const name = story?.name ?? repo.name
  const release = stable.find((r) => r.repo === repo.name)
  return (
    <Dialog close={close} title={name} label={ko ? '프로젝트 닫기' : 'Close project'} variant="brief">
      <ProjectArt repo={repo} lang={lang} paused={paused} />
      <div className="brief-copy">
        <div className="brief-meta">
          <p className="eyebrow">
            {story?.field || repo.language || 'GitHub'} / {repo.createdAt.slice(0, 4)}
          </p>
          <ShareLink repo={repo} lang={lang} />
        </div>
        <h2>{name}</h2>
        {story ? (
          <>
            <p className="question">{story.question[lang]}</p>
            <h3>{ko ? '구현 과정' : 'How I built it'}</h3>
            <p>{story.method[lang]}</p>
            <h3>{ko ? '결과' : 'Outcome'}</h3>
            <p>{story.outcome[lang]}</p>
          </>
        ) : (
          <p>{repo.description || (ko ? '최근 업데이트 · ' : 'Last push · ') + repo.pushedAt.slice(0, 10)}</p>
        )}
        <ul className="tools">
          {(story?.tools || repo.languages.map((l) => l.name)).map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
        <div className="brief-links">
          <a href={repo.url} className="pill">
            <Icon name="github" size={17} />
            GitHub <Icon name="arrow" size={15} />
          </a>
          {story?.demo && (
            <a className="jump-link" href={story.demo}>
              {ko ? '앱 소개' : 'Visit app'} <Icon name="arrow" size={17} />
            </a>
          )}
          {release && (
            <a className="jump-link" href={release.url}>
              {release.tag} <Icon name="arrow" size={15} />
            </a>
          )}
        </div>
        {selected.length > 1 && (
          <button type="button" className="next-story" onClick={next}>
            {ko ? '다음 프로젝트' : 'Next project'}
            <Icon name="right" />
          </button>
        )}
      </div>
    </Dialog>
  )
}

export function Projects({ lang, paused }: Props) {
  const [active, setActive] = useState<Repo | null>(null)
  // The browser may move focus to the fragment target after the native
  // dialog closes. Restore the original card once navigation has settled.
  const trigger = useRef<HTMLButtonElement | null>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    if (active) {
      wasOpen.current = true
      return
    }
    if (!wasOpen.current) return
    wasOpen.current = false
    const frame = requestAnimationFrame(() => {
      if (trigger.current?.isConnected && !document.querySelector('dialog[open]')) {
        trigger.current.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [active])
  useEffect(() => {
    const sync = () => setActive(projectForHash(location.hash, data.repos))
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])
  function open(repo: Repo) {
    // Cycling between projects occupies one Back step, including mobile swipes.
    if (active)
      history.replaceState(
        { projectOverlay: history.state?.projectOverlay === true },
        '',
        projectHash(repo.name),
      )
    else history.pushState({ projectOverlay: true }, '', projectHash(repo.name))
    setActive(repo)
  }
  function close() {
    if (history.state?.projectOverlay === true) {
      history.back()
    } else {
      // A direct visit may have started outside the site.
      history.replaceState({}, '', '#work')
      setActive(null)
      requestAnimationFrame(() => {
        document.getElementById('work')?.scrollIntoView({ behavior: 'instant' })
        document.getElementById('work-title')?.focus({ preventScroll: true })
      })
    }
  }
  const ko = lang === 'ko'
  if (!projectCount)
    return (
      <section className="wrap work" id="work">
        <a className="jump-link" href="#repositories">
          {ko ? '모든 저장소' : 'All repositories'}
          <Icon name="down" />
        </a>
      </section>
    )
  return (
    <section id="work" className="wrap work" aria-labelledby="work-title">
      <div className="section-heading">
        <h2 className="section-title" id="work-title" tabIndex={-1} lang="en">
          {featured.length ? 'Selected work' : 'Recent work'}
          <sup>({digits(projectCount)})</sup>
        </h2>
        <a className="jump-link directory-jump" href="#repositories">
          {ko ? '모든 저장소' : 'All repositories'}
          <Icon name="down" size={18} />
        </a>
      </div>
      <ul className="projects">
        {selected.map((repo) => {
          const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
          const title = story?.name || repo.name
          return (
            <li key={repo.name} className="project">
              <button
                className="project-button"
                type="button"
                onClick={(event) => {
                  trigger.current = event.currentTarget
                  open(repo)
                }}
                aria-haspopup="dialog"
              >
                <span className="art-box">
                  <ProjectArt repo={repo} lang={lang} paused={paused || active !== null} />
                </span>
                <span className="caption">
                  <span className="project-heading">{title}</span>
                  <span className="field">{story?.field || repo.language}</span>
                  <span className="sr">{ko ? '세부 정보 보기' : 'View details'}</span>
                  <span className="project-open">
                    <Icon name="arrow" size={22} />
                  </span>
                </span>
                <span className="project-line">
                  {story?.summary[lang] ||
                    repo.description ||
                    (ko ? '최근 업데이트 · ' : 'Last push · ') + repo.pushedAt.slice(0, 10)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {active !== null && (
        <Brief
          key={active.name}
          repo={active}
          lang={lang}
          paused={paused}
          close={close}
          next={() => open(selected[(selected.indexOf(active) + 1) % projectCount])}
        />
      )}
    </section>
  )
}
