import { useEffect, useRef, useState } from 'react'
import data, { selected, stable } from './data/site'
import { stories } from './data/projects'
import journey from './data/journey.json'
import { Icon, contact, type Lang } from './ui'

const repoLink = (name: string) => data.repos.find((r) => r.name === name)?.url
const release = stable[0]
const lastRelease = release
  ? [
      {
        id: 'latest-release',
        when: release.date.slice(0, 10).replaceAll('-', '.'),
        category: { ko: '최근 배포', en: 'Latest release' },
        title: {
          ko: release.name || release.repo + ' ' + release.tag,
          en: release.name || release.repo + ' ' + release.tag,
        },
        summary: {
          ko: 'GitHub에 공개한 최신 정식 버전입니다. 릴리스 노트에서 변경 사항과 배포 파일을 확인할 수 있습니다.',
          en: 'The latest stable version I’ve published on GitHub. See the release notes for changes and downloads.',
        },
        url: release.url,
      },
    ]
  : []
const historyItems = [
  ...lastRelease,
  ...journey.map((item) => ({
    ...item,
    url: item.repo ? repoLink(item.repo) : undefined,
  })),
]
// The dates here are repository creation and release dates reported by
// GitHub. They are never treated as job dates or dates of award.
const projectHistory = [
  ...selected.map((repo) => {
    const story = Object.hasOwn(stories, repo.name) ? stories[repo.name] : undefined
    const title = story?.name || repo.name
    return {
      id: 'source-' + repo.name,
      when: repo.createdAt.slice(0, 10).replaceAll('-', '.'),
      category: { ko: '저장소 생성', en: 'Repository created' },
      title: { ko: title, en: title },
      url: repo.url,
      summary: story?.summary || { ko: repo.description || repo.name, en: repo.description || repo.name },
    }
  }),
  ...Array.from(
    new Map([...stable, ...data.releases.filter((r) => !r.prerelease)].map((r) => [r.url, r])).values(),
  ).map((r) => ({
    id: 'version-' + r.url,
    when: r.date.slice(0, 10).replaceAll('-', '.'),
    category: { ko: '릴리스', en: 'Release' },
    title: { ko: r.name, en: r.name },
    url: r.url,
    summary: {
      ko: r.repo + '의 정식 릴리스입니다. GitHub에서 변경 내역과 배포 파일을 확인하세요.',
      en: 'Stable release of ' + r.repo + '. The release page has the change log and published files.',
    },
  })),
]
  .sort((a, b) => b.when.localeCompare(a.when))
  .slice(0, 12)

const notes = [
  {
    repo: 'Analysis_of_ML_Papers',
    page: '/blob/master/reports/time-series-forecasting-foundation-models-top-10.md',
    title: { ko: '시계열 예측 모델 10편 비교', en: 'Ten papers on time series forecasting' },
    text: {
      ko: 'TimesFM과 Chronos는 시간을 어떻게 다르게 표현할까요? 열 편의 논문에서 입력 방식, 학습 목표와 평가 기준을 비교했습니다.',
      en: 'How do TimesFM and Chronos represent time differently? I compared inputs, learning objectives and evaluation methods across ten papers.',
    },
    label: 'Reading notes',
  },
  {
    repo: 'Paper_Study',
    page: '',
    title: { ko: 'Paper Study', en: 'Paper Study' },
    text: {
      ko: '논문의 주장과 근거를 연결해 한국어로 읽고, 실험의 재현 가능성을 검토하는 Codex 스킬입니다.',
      en: 'A Codex skill for studying papers in Korean, linking claims to evidence and reviewing reproducibility.',
    },
    label: 'Research tool',
  },
  {
    repo: 'PIM-P_codex',
    page: '',
    title: { ko: 'PIM-P', en: 'PIM-P' },
    text: {
      ko: '논문 한 편을 세미나용 발표 자료와 발표자 노트로 만드는 과정을 자동화했습니다.',
      en: 'A workflow that turns a paper into a seminar slide deck and accompanying speaker notes.',
    },
    label: 'Research tool',
  },
]
function Print({ index }: { index: number }) {
  const lines = Array.from({ length: 22 }, (_, i) => {
    const n = i / 21
    if (index === 0)
      return (
        <path
          key={i}
          d={`M-1 ${100 + 78 * n} Q 60 ${-60 + 215 * n} 125 ${89 + 90 * n} T 241 ${53 + 160 * n} T 348 ${91 + 130 * n}`}
        />
      )
    if (index === 1)
      return (
        <rect
          key={i}
          x="73"
          y="7"
          width="165"
          height="175"
          transform={`translate(${(n - 0.5) * 102} 0) rotate(${(n - 0.5) * 80} 160 95)`}
        />
      )
    return (
      <ellipse
        key={i}
        cx={58 + n * 205}
        cy={(115 + 28 * Math.cos(n * 5.9 + 1)).toFixed(3)}
        rx="67"
        ry="56"
        transform={`rotate(${n * 140} ${58 + n * 205} 115)`}
      />
    )
  })
  return (
    <svg
      viewBox="0 0 320 213"
      width="320"
      height="213"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      {lines}
    </svg>
  )
}

export function Journey({ lang }: { lang: Lang }) {
  const ko = lang === 'ko'
  const [showCode, setShowCode] = useState(false)
  return (
    <>
      <section id="journey" aria-labelledby="journey-title" className="journey wrap">
        <div className="section-heading">
          <h2 className="section-title" id="journey-title" lang="en">
            Journey
          </h2>
          {projectHistory.length > 0 && (
            <div className="history-tabs" role="group" aria-label={ko ? '이력 유형' : 'Timeline view'}>
              <button type="button" aria-pressed={!showCode} onClick={() => setShowCode(false)}>
                {ko ? '주요 이력' : 'Experience'}
              </button>
              <button type="button" aria-pressed={showCode} onClick={() => setShowCode(true)}>
                {ko ? '개발 기록' : 'Projects'}
              </button>
            </div>
          )}
        </div>
        <div className="timeline">
          {(showCode ? projectHistory : historyItems).map((item, index) => (
            <details key={item.id} open={showCode ? index === 0 : item.id === 'impactive'}>
              <summary>
                <span className="when">{item.when}</span>
                <span className="kind">{item.category[lang]}</span>
                <span className="milestone">{item.title[lang]}</span>
                <Icon name="plus" size={24} />
              </summary>
              <div className="timeline-description">
                <p>{item.summary[lang]}</p>
                {item.url && (
                  <a href={item.url} className="jump-link">
                    {item.id === 'latest-release' || item.id.startsWith('version-')
                      ? ko
                        ? '릴리스 노트'
                        : 'Release notes'
                      : ko
                        ? '저장소 보기'
                        : 'Repository'}
                    <Icon name="arrow" size={15} />
                  </a>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>
      <section className="wrap research" aria-labelledby="research-title" id="research">
        <h2 className="section-title" id="research-title" lang="en">
          Research notes
        </h2>
        <div className="notes">
          {notes.map((note, i) => {
            const base = repoLink(note.repo)
            if (!base) return null
            return (
              <a key={note.repo} href={base + note.page} className="note">
                <div className="cover" aria-hidden="true">
                  <div>
                    <span>0{i + 1}</span>
                    <span>{note.label}</span>
                  </div>
                  <Print index={i} />
                </div>
                <h3>
                  {note.title[lang]}
                  <Icon name="arrow" size={20} />
                </h3>
                <p>{note.text[lang]}</p>
              </a>
            )
          })}
        </div>
      </section>
      <section className="about wrap" id="about" aria-labelledby="about-title">
        <h2 className="section-title" lang="en" id="about-title">
          About
        </h2>
        <div>
          <p className="lead-quote">
            {ko
              ? '내일 식당에 몇 명이 올까? 지금 입고 있는 옷을 다시 찾을 수 있을까?'
              : 'How many guests will come in tomorrow? Could I find the shirt I’m wearing again?'}
          </p>
          <p>
            {ko
              ? '안녕하세요, 김명성입니다. 제가 만드는 도구는 이런 질문에서 시작합니다. 식당의 방문 기록으로 예측 모델을 만들고, 카메라에 잡힌 옷을 상품 사진과 비교하는 프로그램을 개발했습니다.'
              : 'I’m Myeongseong Kim. Questions like these led me to build a restaurant forecasting model and a program that compares a shirt on camera with product photos.'}
          </p>
          <p>
            {ko
              ? '맥으로 작업하다가 과제 마감일을 놓치지 않으려고 만든 DoIt처럼, 제가 직접 부딪힌 불편도 개발의 출발점이 됩니다. 논문에서 배운 개념을 구현해 보고, 실제로 쓸 때 무엇이 달라지는지 확인하는 걸 좋아합니다.'
              : 'I also make things for my own desk. DoIt keeps my assignment deadlines visible while I work on my Mac. I like taking an idea from a paper, building it and finding out what changes when I use it.'}
          </p>
        </div>
      </section>
    </>
  )
}

export function Footer({ lang }: { lang: Lang }) {
  const ko = lang === 'ko'
  const [copy, setCopy] = useState<'idle' | 'success' | 'manual'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopy('success')
    } catch {
      const link = document.getElementById('email')
      if (link) window.getSelection()?.selectAllChildren(link)
      setCopy('manual')
    }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopy('idle'), 2600)
  }
  return (
    <footer className="footer" id="contact">
      <div className="wrap">
        <div className="footer-heading">
          <h2 lang="en">
            Get in touch<span>.</span>
          </h2>
          <a className="top-arrow" aria-label={ko ? '맨 위로 이동' : 'Back to top'} href="#top">
            <Icon name="up" size={31} />
          </a>
        </div>
        <div className="contact-row">
          <div className="mail">
            <a href={'mailto:' + contact.email} id="email">
              {contact.email}
            </a>
            <button
              type="button"
              aria-label={ko ? '이메일 주소 복사' : 'Copy email address'}
              onClick={copyAddress}
            >
              <Icon name={copy === 'success' ? 'check' : 'copy'} size={21} />
            </button>
            <span role="status">
              {copy === 'success'
                ? ko
                  ? '복사했습니다'
                  : 'Copied'
                : copy === 'manual'
                  ? ko
                    ? '선택된 주소를 복사하세요'
                    : 'Copy the selected address'
                  : ''}
            </span>
          </div>
          <div className="con-links">
            {[
              ['GitHub', contact.github],
              ['LinkedIn', contact.linkedin],
              [ko ? '블로그' : 'Blog', contact.blog],
            ].map(([name, url]) => (
              <a className="jump-link" href={url} key={url}>
                {name} <Icon name="arrow" size={17} />
              </a>
            ))}
          </div>
        </div>
        <div className="colophon">
          <small>© {data.updatedAt.slice(0, 4)} Myeongseong Kim</small>
          <small>
            {ko
              ? '6시간마다 GitHub 공개 활동을 동기화합니다.'
              : 'Public GitHub activity syncs every six hours.'}
          </small>
        </div>
      </div>
    </footer>
  )
}
