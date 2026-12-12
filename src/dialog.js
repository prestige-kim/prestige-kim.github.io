import { escape, outside, selected, repository } from './content.js'
import { icon } from './icons.js'

export function initDialog(data, locale) {
  const dialog = document.getElementById('dialog')
  function open(body, cls) {
    dialog.className = cls
    dialog.innerHTML = `<button class="close" aria-label="${locale() === 'ko' ? '닫기' : 'Close'}">${icon('close')}</button>${body}`
    dialog.querySelector('.close').onclick = () => dialog.close()
    dialog.showModal()
    dialog.scrollTop = 0
  }
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
  document.getElementById('cards').onclick = (e) => {
    const button = e.target.closest('button[data-card]')
    if (!button) return
    const repo = selected(data)[button.dataset.card]
    const { title, description: d, summary, tags, image, demo } = repository(repo, locale())
    const ko = locale() === 'ko'
    open(
      `${image}<div class="brief-body">
      <h2 id="dialog-title">${title}</h2><div class="tags">${tags}</div>
      ${d ? `<h3>${d.question}</h3><p>${d.story}</p><p>${d.result}</p>` : `<p>${summary}</p>`}
      ${d?.note ? `<div class="award">${icon('star', 16)}${d.note}</div>` : ''}
      <div class="links">${outside(repo.url, icon('github') + 'GitHub')}
        ${demo ? outside(demo, ko ? '사이트 보기' : 'Website') : ''}</div></div>`,
      'brief',
    )
  }
  document.getElementById('browse').onclick = () => {
    const ko = locale() === 'ko'
    const languages = [...new Set(data.repos.map((r) => r.language).filter(Boolean))].sort()
    const search = ko ? '저장소 이름, 설명, 기술 검색' : 'Search names, descriptions, tools'
    open(
      `<h2 id="dialog-title">${ko ? '모든 저장소' : 'All repositories'}</h2>
      <div class="filters">
        <label>${icon('search')}<input type="search" autocomplete="off" autofocus placeholder="${ko ? '저장소 검색' : 'Search repositories'}" aria-label="${search}"></label>
        <select aria-label="${ko ? '개발 언어' : 'Language'}"><option value="">${ko ? '모든 언어' : 'All languages'}</option>
          ${languages.map((l) => `<option>${escape(l)}</option>`).join('')}</select>
      </div>
      <div class="results-meta"><output aria-live="polite"></output>
        <label><input type="checkbox" checked> ${ko ? '포크 포함' : 'Include forks'}</label>
      </div>
      <div id="results"></div>`,
      'library',
    )
    const input = dialog.querySelector('[type=search]')
    const select = dialog.querySelector('select')
    const forks = dialog.querySelector('[type=checkbox]')
    const results = dialog.querySelector('#results')
    function filter() {
      const query = input.value.toLowerCase().trim()
      const matches = data.repos.filter((repo) => {
        if ((!forks.checked && repo.fork) || (select.value && repo.language !== select.value))
          return false
        const c = repository(repo, locale())
        return [
          repo.name,
          repo.description,
          repo.language,
          ...repo.topics,
          c.title,
          c.summary,
          c.tags.replace(/<[^>]+>/g, ' '),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)
      })
      dialog.querySelector('output').textContent = ko
        ? `공개 저장소 ${matches.length}개 · 최근 푸시순`
        : `${matches.length} public · Last pushed`
      results.innerHTML =
        matches
          .map((repo) => {
            const { summary } = repository(repo, locale())
            return outside(
              repo.url,
              `<div><strong>${repo.fork ? icon('fork', 16) : icon('repo', 16)}${escape(repo.name)}</strong>
          ${summary ? `<p>${summary}</p>` : ''}<small>${escape(repo.language)} ${repo.stars ? icon('star', 13) + repo.stars : ''}
          <time>${repo.pushedAt.slice(0, 10)}</time></small></div>`,
              'result',
            )
          })
          .join('') ||
        `<p class="empty">${ko ? '조건에 맞는 저장소가 없습니다.' : 'No matching repositories.'}</p>`
      results.scrollTop = 0
    }
    input.oninput = select.onchange = forks.onchange = filter
    filter()
  }
}
