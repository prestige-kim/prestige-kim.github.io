import { gsap } from 'gsap'
import { icon } from '../icons.js'
import { createField } from './field.js'

export function mountMotion() {
  const root = document.querySelector('#visual')
  const canvas = root.querySelector('canvas')
  const controls = document.querySelector('#controls')
  const play = document.querySelector('#play')
  const label = document.querySelector('#scene-name')
  const tracks = controls.querySelector('.tracks')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const segments = [...root.querySelectorAll('.clip')]
  const duration = Number(root.dataset.duration)
  let field
  try {
    field = createField(canvas)
  } catch (error) {
    console.warn(error)
  }
  const fallback = () => {
    controls.hidden = true
    canvas.hidden = true
    root.classList.add('poster')
  }
  if (!field) return fallback()

  const state = { time: 0, amount: 0 }
  const target = { x: 0, y: 0 }
  let x = 0,
    y = 0,
    visible = false,
    playing = !reduced.matches,
    lost = false
  let locale = 'ko'
  const timeline = gsap.timeline({ paused: true })
  timeline.to(state, { time: duration, duration, ease: 'none' }, 0)
  const buttons = segments.map((el, i) => {
    const start = Number(el.dataset.start)
    const length = Number(el.dataset.duration)
    timeline.addLabel(el.id, start)
    timeline.fromTo(
      state,
      { amount: 0 },
      { amount: 1, duration: 2.1, ease: 'sine.inOut', immediateRender: false },
      start + length - 2.1,
    )
    timeline.set(state, { amount: 0 }, start + length)
    const button = document.createElement('button')
    button.innerHTML = '<span></span>'
    button.setAttribute('aria-label', el.dataset.label)
    button.title = el.dataset.label
    button.addEventListener('click', () => {
      timeline.seek(start, false)
      draw()
    })
    tracks.append(button)
    return button
  })

  function draw() {
    if (lost) return
    const time = state.time % duration
    const from = segments.findLastIndex((el) => time >= Number(el.dataset.start))
    const { start, duration: length } = segments[from].dataset
    const progress = (time - start) / length
    x += (target.x - x) * 0.075
    y += (target.y - y) * 0.075
    field.draw({ time, from, to: (from + 1) % segments.length, amount: state.amount, x, y })
    buttons.forEach((button, i) => {
      button.style.setProperty('--progress', i === from ? progress : 0)
      if (i === from) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })
    const text = '0' + (from + 1)
    if (label.firstElementChild.textContent !== text) label.firstElementChild.textContent = text
  }
  timeline.eventCallback('onUpdate', draw)
  timeline.eventCallback('onComplete', () => {
    if (!timeline.paused()) timeline.restart()
  })
  window.__timelines ??= {}
  window.__timelines[root.dataset.compositionId] = timeline
  function update() {
    const run = visible && playing && !document.hidden && !lost && !document.querySelector('dialog[open]')
    if (run) timeline.play()
    else timeline.pause()
    play.innerHTML = icon(playing ? 'pause' : 'play', 15)
    const title =
      locale === 'ko'
        ? playing
          ? '애니메이션 멈추기'
          : '애니메이션 재생'
        : playing
          ? 'Pause animation'
          : 'Play animation'
    play.title = title
    play.setAttribute('aria-label', title)
  }
  play.addEventListener('click', () => {
    playing = !playing
    update()
  })
  reduced.addEventListener('change', () => {
    playing = !reduced.matches
    update()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  }).observe(root)
  new ResizeObserver(() => {
    if (!lost) {
      field.resize()
      draw()
    }
  }).observe(canvas)
  new MutationObserver(update).observe(document.querySelector('dialog'), {
    attributes: true,
    attributeFilter: ['open'],
  })
  document.addEventListener('visibilitychange', update)
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    update()
    fallback()
  })
  root.parentElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !playing) return
    const r = root.getBoundingClientRect()
    target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    target.y = ((e.clientY - r.top) / r.height) * 2 - 1
  })
  root.parentElement.addEventListener('pointerleave', () => {
    target.x = target.y = 0
  })
  draw()
  update()
  return (lang) => {
    locale = lang
    update()
  }
}
