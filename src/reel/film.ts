import { gsap } from 'gsap'
import { mountScene } from '../motion'
import './film.css'

declare global {
  interface Window {
    __timelines: Record<string, gsap.core.Timeline>
  }
}

// All motion belongs to the parent clock. Nested scenes never run on their own.
const film = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } })
const lang = document.documentElement.lang === 'ko' ? 'ko' : 'en'
const cells = document.querySelectorAll<HTMLElement>('.signal i')
const beat = document.querySelector<HTMLElement>('.focus-cell')!
const opening = document.querySelector<HTMLElement>('.intro-motion')!
const clips = document.querySelectorAll<HTMLElement>('.project-shot')

film
  .fromTo(
    cells,
    { scale: 0.52, opacity: 0.35 },
    { scale: 1, opacity: 1, duration: 0.34, stagger: { amount: 0.56, from: 'start' }, ease: 'power3.out' },
    0,
  )
  .from('.film-intro strong', { y: 35, opacity: 0.78, ease: 'power3.out', duration: 0.54 }, 0)
  .from('.film-intro span', { y: 38, opacity: 0, ease: 'power3.out', duration: 0.46 }, 0.15)
  .to(opening, { scale: 1.045, duration: 1.05, ease: 'sine.out' }, 0)
  .to('.signal i:not(.focus-cell), .film-intro', { opacity: 0, duration: 0.32 }, 0.9)
  .to(beat, { scale: 2.5, backgroundColor: '#171715', duration: 0.26 }, 0.94)
  .to(
    beat,
    { scaleX: 32, scaleY: 8, x: 300, y: -351, borderRadius: '11%', duration: 0.46, ease: 'power3.inOut' },
    1.02,
  )

clips.forEach((clip, i) => {
  const start = Number(clip.dataset.start)
  const span = Number(clip.dataset.duration)
  const block = clip.querySelector<HTMLElement>('.panel')!
  const stage = clip.querySelector<HTMLElement>('.shot-art')!
  const name = clip.dataset.repo!
  mountScene(stage, name, {
    lang,
    reduced: false,
    capture(timeline) {
      timeline.timeScale(timeline.duration() / (span + 0.05))
      film.add(timeline, start - 0.05)
      timeline.paused(false)
    },
  })
  if (i === 0) {
    film.fromTo(
      block,
      { clipPath: 'inset(18% 17% 67% 49% round 38px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.48, ease: 'power4.inOut' },
      start,
    )
  } else {
    const directions = ['100% 0 0 0', '0 0 0 100%', '0 0 100% 0', '0 100% 0 0']
    film.fromTo(
      block,
      { clipPath: 'inset(' + directions[i] + ')' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.51, ease: 'power4.inOut' },
      start,
    )
  }
  film
    .fromTo(
      stage,
      { scale: 1.14, rotation: i % 2 === 0 ? -3 : 3 },
      { scale: 1, rotation: 0, duration: 0.84, ease: 'power3.out' },
      start,
    )
    .from(
      clip.querySelectorAll('.shot-label,.shot-title,.shot-detail'),
      { opacity: 0, y: 60, stagger: 0.07, duration: 0.47, ease: 'power3.out' },
      start + 0.11,
    )
    .from(
      clip.querySelector('.shot-number'),
      { opacity: 0, x: -30, duration: 0.38, ease: 'power3.out' },
      start + 0.14,
    )
    .to(stage, { scale: 1.045, duration: span - 0.84, ease: 'sine.inOut' }, start + 0.84)
    .to(
      clip.querySelector('.ruler-line'),
      { scaleX: 1, transformOrigin: 'left', duration: span - 0.58, ease: 'none' },
      start + 0.2,
    )
})

film
  .fromTo(
    '.end-title',
    { clipPath: 'circle(0% at 50% 50%)' },
    { clipPath: 'circle(72% at 50% 50%)', duration: 0.51 },
    12.37,
  )
  .from('.end-title strong', { scale: 0.9, opacity: 0, duration: 0.34, ease: 'power3.out' }, 12.54)
  .from('.end-title p', { y: 25, opacity: 0, duration: 0.34, ease: 'power2.out' }, 12.69)
  .to({}, { duration: 14 }, 0)

window.__timelines = window.__timelines || {}
window.__timelines['selected-work'] = film
