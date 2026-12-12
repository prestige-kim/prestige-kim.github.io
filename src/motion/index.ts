import { gsap } from 'gsap'
import { spot } from './spot'
import { shirt } from './shirt'
import { doit } from './doit'
import { lab } from './lab'
import type { Scene } from './art'
import './scene.css'

type Options = {
  lang: 'en' | 'ko'
  reduced: boolean
  capture?: (timeline: gsap.core.Timeline) => void
}

const gallery = new Map<string, Scene>([
  ['SPOTLINE_statistical_analysis_model', spot],
  ['CV_Term_Project', shirt],
  ['DoIt', doit],
  ['claude-mods', lab],
])

let serial = 0

export function mountScene(container: HTMLElement, repoName: string, { lang, reduced, capture }: Options) {
  const scene = gallery.get(repoName)
  if (!scene) return () => {}

  // A project can appear in both the film and the grid. Keep SVG paint servers local.
  const prefix = 'portfolio-scene-' + ++serial + '-'
  const root = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  root.setAttribute('class', 'portfolio-scene')
  root.setAttribute('aria-hidden', 'true')
  root.setAttribute('viewBox', '0 0 960 600')
  root.setAttribute('preserveAspectRatio', 'xMidYMid slice')
  root.innerHTML = scene.artwork((en, ko) => (lang === 'ko' ? ko : en)).replace(/@/g, prefix)
  container.appendChild(root)

  if (reduced && !capture) return () => root.remove()

  const timeline = gsap.timeline({ paused: true })
  scene.animate(timeline, (selector) => Array.from(root.querySelectorAll(selector)))
  timeline.to({}, { duration: 5 }, 0)

  if (capture) {
    capture(timeline)
    return () => {
      timeline.kill()
      root.remove()
    }
  }

  let visible = false
  timeline.repeat(-1).repeatDelay(1.7)
  const sync = () => timeline.paused(!visible || document.hidden)
  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    sync()
  })
  observer.observe(root)
  document.addEventListener('visibilitychange', sync)

  return () => {
    document.removeEventListener('visibilitychange', sync)
    observer.disconnect()
    timeline.kill()
    root.remove()
  }
}
