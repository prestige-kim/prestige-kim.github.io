import { useEffect, useRef, useState } from 'react'
import { featured, selected, stable, type Repo } from './data/site'
import { stories } from './data/projects'
import { Dialog, Icon, type Lang } from './ui'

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
        <p className="eyebrow">
          {story?.field || repo.language || 'GitHub'} / {repo.createdAt.slice(0, 4)}
        </p>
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
  const [active, setActive] = useState<number | null>(null)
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
        <h2 className="section-title" id="work-title" lang="en">
          {featured.length ? 'Selected work' : 'Recent work'}
          <sup>({digits(projectCount)})</sup>
        </h2>
        <a className="jump-link directory-jump" href="#repositories">
          {ko ? '모든 저장소' : 'All repositories'}
          <Icon name="down" size={18} />
        </a>
      </div>
      <ul className="projects">
        {selected.map((repo, i) => {
          const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
          const title = story?.name || repo.name
          return (
            <li key={repo.name} className="project">
              <button
                className="project-button"
                type="button"
                onClick={() => setActive(i)}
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
          key={active}
          repo={selected[active]}
          lang={lang}
          paused={paused}
          close={() => setActive(null)}
          next={() => setActive((active + 1) % projectCount)}
        />
      )}
    </section>
  )
}
