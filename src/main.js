import data from './data/github.json'
import { cards, activity, experience, contact } from './content.js'
import { icon } from './icons.js'
import { initDialog } from './dialog.js'
import { mountMotion } from './motion/playback.js'

const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => [...document.querySelectorAll(selector)]
$$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
const header = $('header')
const links = $$('nav a')
const languages = $('#languages')
const toggle = $('#toggle')
const language = $('#lang')
let lang = 'ko'
try {
  if (localStorage.getItem('language') === 'en') lang = 'en'
} catch {}
const motionLanguage = mountMotion()
initDialog(data, () => lang)

function menu(show) {
  header.classList.toggle('open', show)
  toggle.setAttribute('aria-expanded', String(show))
  toggle.innerHTML = icon(show ? 'close' : 'menu', 24)
}
function dropdown(show) {
  languages.hidden = !show
  language.setAttribute('aria-expanded', String(show))
}
toggle.onclick = () => {
  dropdown(false)
  menu(!header.classList.contains('open'))
}
language.onclick = () => {
  menu(false)
  dropdown(languages.hidden)
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.languages')) dropdown(false)
  if (header.classList.contains('open') && !e.composedPath().includes(toggle)) menu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (!languages.hidden) {
    dropdown(false)
    language.focus()
  }
  if (header.classList.contains('open')) {
    menu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.languages')) dropdown(false)
  if (!e.target.closest('header')) menu(false)
})
function track() {
  header.classList.toggle('scrolled', window.scrollY > 20)
  const current = links.findLast(
    (link) => $(link.hash).getBoundingClientRect().top <= window.innerHeight * 0.35,
  )
  links.forEach((link) => {
    link.classList.toggle('active', current === link)
    if (current === link) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', track, { passive: true })
window.addEventListener('resize', track)

function chartEvents() {
  const grid = $('.days')
  const output = $('.chart-base output')
  const calendar = $('.calendar')
  calendar.scrollLeft = calendar.scrollWidth
  function select(cell) {
    if (!cell.matches('button')) return
    const old = grid.querySelector('[tabindex="0"]')
    old.tabIndex = -1
    cell.tabIndex = 0
    output.textContent = cell.getAttribute('aria-label')
  }
  grid.addEventListener('pointerover', (e) => {
    if (!grid.contains(document.activeElement) && e.target.matches('button'))
      output.textContent = e.target.getAttribute('aria-label')
  })
  grid.addEventListener('click', (e) => select(e.target))
  grid.addEventListener('focusin', (e) => select(e.target))
  grid.onkeydown = (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -7, ArrowRight: 7 }[e.key]
    if (!by) return
    e.preventDefault()
    grid.children[Number(e.target.dataset.day) + by]?.focus()
  }
  if ($('#expand'))
    $('#expand').onclick = () => {
      const short = $('.events').classList.toggle('short')
      $('#expand').setAttribute('aria-expanded', String(!short))
      $('#expand span').textContent =
        lang === 'ko' ? (short ? '더 보기' : '접기') : short ? 'Show more' : 'Show less'
      if (short && $('#expand').getBoundingClientRect().top < 100)
        $('#expand').scrollIntoView({ block: 'center' })
    }
}

function render() {
  document.documentElement.lang = lang
  $('#lang span').textContent = lang.toUpperCase()
  $$('[data-locale]').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(btn.dataset.locale === lang)),
  )
  $$('[data-ko]').forEach((el) => (el.textContent = el.dataset[lang]))
  $('#browse small').textContent = data.repos.length
  $('#cards').innerHTML = cards(data, lang)
  $('#activity').innerHTML = activity(data, lang)
  $('#experience').innerHTML = experience(data, lang)
  $('#contact').innerHTML = contact(data, lang)
  $('#copy').onclick = async (e) => {
    const button = e.currentTarget
    const message = $('.mail output')
    try {
      await navigator.clipboard.writeText($('.mail a').textContent)
      message.textContent = lang === 'ko' ? '복사했습니다' : 'Copied'
      button.innerHTML = icon('check', 22)
    } catch {
      const range = document.createRange()
      range.selectNodeContents($('.mail a'))
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      message.textContent = lang === 'ko' ? '선택한 이메일을 복사하세요' : 'Copy the selected address'
    }
    setTimeout(() => {
      message.textContent = ''
      button.innerHTML = icon('copy', 22)
    }, 2400)
  }
  motionLanguage?.(lang)
  chartEvents()
  track()
}
$$('[data-locale]').forEach((button) => {
  button.onclick = () => {
    lang = button.dataset.locale
    try {
      localStorage.setItem('language', lang)
    } catch {}
    dropdown(false)
    language.focus()
    render()
  }
})
render()
