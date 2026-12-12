import { projects } from './data/projects.js'
import { icon } from './icons.js'

export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  )
export const outside = (href, label, cls = '') =>
  `<a href="${escape(href)}" class="${cls}" target="_blank" rel="noopener">${label}${icon('up-right', 15)}</a>`

export function selected({ repos, pinned }) {
  const pins = pinned.map((name) => repos.find((r) => r.name === name)).filter(Boolean)
  return pins.length
    ? pins
    : repos.filter((r) => !r.fork && !r.archived && !r.name.endsWith('.github.io')).slice(0, 4)
}

export function repository(repo, lang) {
  const project = Object.hasOwn(projects, repo.name) ? projects[repo.name] : undefined
  const tags = project?.tags ?? [repo.language, ...repo.topics.slice(0, 3)].filter(Boolean)
  const summary = project?.[lang].summary || repo.description
  return {
    title: escape(project?.title || repo.name),
    summary: escape(summary),
    description: project?.[lang],
    demo: project?.demo || repo.homepage,
    tags: tags.map((tag) => `<span>${escape(tag)}</span>`).join(''),
    image: project?.image
      ? `<div class="cover ${project.image.split('.')[0]}"><img loading="lazy" src="/work/${project.image}" alt=""></div>`
      : `<div class="cover fallback">${icon('repo', 56)}${escape(repo.name)}</div>`,
  }
}

export function cards(data, lang) {
  return selected(data)
    .map((repo, i) => {
      const c = repository(repo, lang)
      return `<article>
      <button data-card="${i}" aria-label="${c.title} · ${lang === 'ko' ? '자세히 보기' : 'View details'}">
        ${c.image}<span class="project-name">${c.title}${icon('up-right', 23)}</span>
      </button>
      <p>${c.summary}</p><div class="tags">${c.tags}</div>
    </article>`
    })
    .join('')
}

export function calendar({ days, total }, lang) {
  const ko = lang === 'ko'
  const weeks = Math.ceil(days.length / 7)
  const cells = days
    .map((day, index) => {
      const label = ko
        ? `${day.date} · 기여 ${day.count}건`
        : `${day.date} · ${day.count} contribution${day.count === 1 ? '' : 's'}`
      return `<button class="l${day.level}" tabindex="${index === days.length - 1 ? 0 : -1}" data-day="${index}" aria-label="${label}"></button>`
    })
    .join('')
  let previousMonth
  const months = days
    .map(({ date }, i) => {
      const month = Number(date.slice(5, 7))
      if (i % 7 || month === previousMonth || i / 7 >= weeks - 1) return ''
      previousMonth = month
      const title = ko
        ? month + '월'
        : new Date(date).toLocaleString('en', { month: 'short', timeZone: 'UTC' })
      return `<span style="grid-column:${i / 7 + 1}">${title}</span>`
    })
    .join('')
  return `<div class="chart">
    <div class="chart-caption"><div>${ko ? '기여 ' : ''}<strong>${total.toLocaleString('en')}</strong>${ko ? '건' : ' contributions'}</div>
      <span>${days[0].date} – ${days.at(-1).date}</span>
    </div>
    <div class="calendar" style="--weeks:${weeks}"><div>
      <div class="months">${months}</div>
      <div class="days" role="group" aria-label="${ko ? '일별 기여 내역' : 'Daily contributions'}">${cells}</div>
    </div></div>
    <div class="chart-base">
      <output aria-live="polite"></output>
      <div class="legend">${ko ? '적음' : 'Less'} <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> ${ko ? '많음' : 'More'}</div>
    </div>
  </div>`
}

export function activity(data, lang) {
  const ko = lang === 'ko'
  const labels = ko
    ? {
        push: '코드 업데이트',
        release: '릴리스',
        pr: '풀 리퀘스트',
        issue: '이슈',
        create: '저장소 생성',
        fork: '포크',
      }
    : {
        push: 'Push',
        release: 'Release',
        pr: 'Pull request',
        issue: 'Issue',
        create: 'New repository',
        fork: 'Fork',
      }
  const items = data.activity
    .map(({ url, date, repo, type }) =>
      outside(
        url,
        `<time>${date.slice(0, 10).replaceAll('-', '.')}</time><span>${escape(repo)}</span>
    <small>${labels[type]}</small>`,
        'event',
      ),
    )
    .join('')
  const stamp = new Date(data.updatedAt).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16)
  return `<div class="section-title"><h2>GitHub Activity</h2>
    ${outside('https://github.com/' + data.login, icon('github') + '@' + data.login, 'muted')}</div>
    ${calendar(data.calendar, lang)}
    ${items ? `<h3>${ko ? '최근 활동' : 'Recent activity'}</h3><div class="events short">${items}</div>` : ''}
    <div class="updated"><span>${ko ? '마지막 동기화' : 'Last synced'} · ${stamp} KST</span>
      ${data.activity.length > 4 ? `<button id="expand" aria-expanded="false"><span>${ko ? '더 보기' : 'Show more'}</span>${icon('chevron', 16)}</button>` : ''}
    </div>`
}

const histories = [
  [
    'Data Search Intern · Impactive-AI · 2026.06.29 ~ 2026.08.28',
    '2026.06 – 08',
    [
      '경력',
      'Impactive-AI',
      'Data Search 인턴',
      '거시경제, 원자재, 농업, 에너지, 자동차 시장의 시계열 데이터를 조사했습니다. 발행 기관에서 데이터의 단위와 주기, 제공 기간을 대조하고 API와 파일로 수집할 수 있는지 확인했습니다.',
    ],
    [
      'Work',
      'Impactive-AI',
      'Data Search Intern',
      'I traced time series for macroeconomics, commodities, agriculture, energy and automotive markets to their original publishers. I checked units, frequency, coverage and access through APIs and files.',
    ],
  ],
  [
    'Google AI Agent Challenge 2026 우수상 수상',
    '2026',
    [
      '수상',
      'Google AI Agent Challenge',
      '우수상 · SPOTLINE',
      '식당 방문객 수를 예측하는 통계 모델을 맡았습니다.',
    ],
    [
      'Award',
      'Google AI Agent Challenge',
      'Excellence Award · SPOTLINE',
      'I built the statistical model that forecasts daily restaurant visits.',
    ],
  ],
  [
    '2026 경북 스타트업 AI 콘텐츠 마케팅 해커톤 · AI 콘텐츠 기획·제작 및 마케팅 프로젝트 과정 수료 · 2026.10.17',
    '2026.10',
    ['활동', '경북 스타트업 AI 콘텐츠 마케팅 해커톤', 'AI 콘텐츠 기획·제작 및 마케팅 프로젝트 과정 수료'],
    [
      'Activity',
      'Gyeongbuk Startup AI Content Marketing Hackathon',
      'Completed the AI content planning, production and marketing program',
    ],
  ],
  [
    'Big Data MicroDegree · Beginner Level · Handong Global University (2026.08.21)',
    '2026.08',
    ['교육', 'Big Data MicroDegree', '한동대학교 · 초급 과정'],
    ['Education', 'Big Data MicroDegree', 'Handong Global University · Beginner Level'],
  ],
  [
    'T-LAB (Technology Startup Advanced Lab)',
    '',
    ['연구', 'T-LAB', 'Technology Startup Advanced Lab · 학부 연구생'],
    ['Research', 'T-LAB', 'Technology Startup Advanced Lab · Undergraduate researcher'],
  ],
  [
    'Handong Global University · AI Computer Engineering',
    '',
    ['학력', '한동대학교', 'AI 컴퓨터공학'],
    ['Education', 'Handong Global University', 'AI Computer Engineering'],
  ],
  ['Solved.ac Gold V', '', ['알고리즘', 'Solved.ac', 'Gold V'], ['Algorithms', 'Solved.ac', 'Gold V']],
]

export function experience({ profileSections, login }, lang) {
  const ko = lang === 'ko'
  const raw = profileSections.flatMap(({ title, items }) => items.map((item) => ({ title, item })))
  const known = histories.filter(([key]) => raw.some((row) => row.item === key))
  const newItems = raw.filter((row) => !known.some(([key]) => row.item === key))
  const rows = [
    ...newItems.map(({ title, item }) => ['', [title, item]]),
    ...known.map((record) => [record[1], record[ko ? 2 : 3]]),
  ]
    .map(([date, [label, title, sub, detail]]) => {
      const row = `<span class="category">${escape(label)}</span><span class="entry"><strong>${escape(title)}</strong>
      ${sub ? `<span>${escape(sub)}</span>` : ''}</span><time>${date}</time>`
      return detail
        ? `<details><summary>${row}${icon('plus')}</summary><p>${escape(detail)}</p></details>`
        : `<div class="record">${row}</div>`
    })
    .join('')
  return `<div class="section-title"><h2>Experience</h2>${outside('https://github.com/' + login + '/' + login + '#readme', ko ? '프로필 원문' : 'Profile README', 'muted')}</div>
    ${rows || `<p>${ko ? 'GitHub 프로필에서 이력을 확인할 수 있습니다.' : 'See the GitHub profile for background.'}</p>`}`
}

export function contact(data, lang) {
  const ko = lang === 'ko'
  return `<div class="section-title"><h2>Contact</h2>
    <a href="#about" class="back">${ko ? '맨 위로' : 'Back to top'} ${icon('up', 15)}</a></div>
    <div class="mail"><a href="mailto:proudchris@icloud.com">proudchris@icloud.com</a>
      <button id="copy" aria-label="${ko ? '이메일 주소 복사' : 'Copy email address'}">${icon('copy', 22)}</button>
      <output role="status"></output>
    </div>
    <div class="bottom"><span>© ${data.updatedAt.slice(0, 4)} Myeongseong Kim</span>
      <div>${outside('https://github.com/' + data.login, 'GitHub')}
      ${outside('https://www.linkedin.com/in/myeongseong-kim-b87038402', 'LinkedIn')}
      ${outside('https://drum-computer.tistory.com/', 'Blog')}</div>
    </div>`
}
