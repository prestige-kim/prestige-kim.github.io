import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import snapshot from '../data/site'
import { calendarWindow } from '../archiveUtils'
import { Icon, type Lang } from '../ui'

const year = calendarWindow(snapshot.calendar.days, 12)
const weeks = Array.from({ length: year.weeks }, (_, index) => {
  const first = index * 7 - year.offset
  const days = year.days.slice(Math.max(0, first), first + 7)
  return { start: days[0].date, end: days.at(-1)!.date, count: days.reduce((n, d) => n + d.count, 0) }
})
const formats = ['Orbit', 'Double twist', 'Helix']

export function ActivityArt({ lang, paused, toggle }: { lang: Lang; paused: boolean; toggle: () => void }) {
  const node = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [mode, setMode] = useState(0)
  const [index, setIndex] = useState(-1)
  const week = weeks[index]
  const wakeUp = useRef<() => void>(() => {})
  const setHighlight = useRef<(n: number) => void>(() => {})
  const controls = useRef({ paused, mode })
  useEffect(() => {
    controls.current = { paused, mode }
    wakeUp.current()
  }, [paused, mode])
  const ko = lang === 'ko'
  useEffect(() => {
    const canvas = node.current!
    let disposed = false
    let teardown: (() => void) | undefined
    async function start() {
      if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) return
      const { createSculpture } = await import('./sculpture')
      if (disposed) return
      const art = createSculpture(
        canvas,
        weeks.map((w) => w.count),
      )
      let onScreen = false,
        frame = 0,
        time = 2.7,
        last = 0,
        form = 0,
        x = -0.5,
        y = 0.66,
        targetX = -0.5,
        targetY = 0.66
      let inspect = -1,
        contextLost = false
      const reduce = matchMedia('(prefers-reduced-motion: reduce)')
      function tick(now: number) {
        if (!onScreen || document.hidden || disposed || contextLost) return
        const { paused, mode } = controls.current
        if ((paused || inspect !== -1) && Math.abs(mode - form) < 0.0005) return
        frame = requestAnimationFrame(tick)
        const dt = Math.min(70, now - last)
        if (dt < 1000 / 34) return
        last = now
        if (!paused && inspect === -1) {
          time += dt * 0.00045
          x += (targetX - x) * 0.07
          y += (targetY - y) * 0.07
        }
        form += (mode - form) * (reduce.matches ? 1 : 0.09)
        art.draw(time, x, y, form)
      }
      function resize() {
        art.resize(canvas.clientWidth, canvas.clientHeight, Math.min(window.devicePixelRatio || 1, 1.8))
        art.draw(time, x, y, form)
      }
      function wake() {
        cancelAnimationFrame(frame)
        if (!document.hidden && onScreen) frame = requestAnimationFrame(tick)
      }
      function select(n: number) {
        if (n === inspect || contextLost) return
        inspect = n
        setIndex(n)
        art.highlight(n)
        wake()
      }
      setHighlight.current = select
      wakeUp.current = wake
      const size = new ResizeObserver(resize)
      const observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
        if (!onScreen) select(-1)
        wake()
      })
      const point = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        targetX = ((e.clientX - r.left) / r.width) * 2 - 1
        targetY = ((e.clientY - r.top) / r.height) * 2 - 1
        return art.pick(targetX, targetY)
      }
      const move = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        select(point(e))
      }
      const tap = (e: PointerEvent) => {
        const n = point(e)
        select(e.pointerType === 'touch' && n === inspect ? -1 : n)
      }
      const reset = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        targetX = -0.5
        targetY = 0.66
        select(-1)
      }
      const lost = () => {
        contextLost = true
        setIndex(-1)
        setReady(false)
      }
      canvas.addEventListener('pointermove', move)
      canvas.addEventListener('pointerup', tap)
      canvas.addEventListener('pointerleave', reset)
      canvas.addEventListener('webglcontextlost', lost)
      document.addEventListener('visibilitychange', wake)
      size.observe(canvas)
      observer.observe(canvas)
      resize()
      setReady(true)
      teardown = () => {
        setHighlight.current = () => {}
        wakeUp.current = () => {}
        cancelAnimationFrame(frame)
        document.removeEventListener('visibilitychange', wake)
        canvas.removeEventListener('pointermove', move)
        canvas.removeEventListener('pointerup', tap)
        canvas.removeEventListener('pointerleave', reset)
        canvas.removeEventListener('webglcontextlost', lost)
        size.disconnect()
        observer.disconnect()
        art.dispose()
      }
    }
    start().catch(() => {
      if (!disposed) setReady(false)
    })
    return () => {
      disposed = true
      teardown?.()
    }
  }, [])

  function keys(e: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: weeks.length - 1,
    }
    if (!Object.hasOwn(moves, e.key)) return
    e.preventDefault()
    setHighlight.current(Math.max(0, Math.min(weeks.length - 1, moves[e.key])))
  }
  const info = week
    ? week.start.slice(5).replace('-', '.') +
      ' – ' +
      week.end.slice(5).replace('-', '.') +
      ' · ' +
      week.count +
      (ko ? '회 기여' : week.count === 1 ? ' contribution' : ' contributions')
    : ''
  return (
    <figure className="activity-art" data-ready={ready}>
      <div className="art-window">
        <div className="art-still" />
        <canvas
          ref={node}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
          role={ready ? 'slider' : undefined}
          aria-label={ko ? '주별 GitHub 기여 기록' : 'Weekly GitHub contributions'}
          aria-valuemin={1}
          aria-valuemax={weeks.length}
          aria-valuenow={week ? index + 1 : weeks.length}
          aria-valuetext={info || undefined}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) setHighlight.current(weeks.length - 1)
          }}
          onBlur={() => setHighlight.current(-1)}
          onKeyDown={keys}
        />
        {week && (
          <div aria-hidden="true" className="week-bubble">
            {info}
          </div>
        )}
      </div>
      <figcaption>
        <a
          href="#archive"
          title={
            ko
              ? '한 주에 두 장, GitHub 기여가 많을수록 길어집니다.'
              : 'Two leaves per week. More contributions make longer leaves.'
          }
        >
          <Icon name="pulse" size={17} />
          {year.total}
          {ko ? '회 기여' : ' contributions'} <span>/</span> {ko ? '지난 1년' : 'Last year'}
        </a>
        <div className="art-controls">
          {ready && (
            <button
              type="button"
              onClick={() => {
                setHighlight.current(-1)
                setMode((mode + 1) % 3)
              }}
              className="form-swap"
              title={ko ? '다음 형태 보기' : 'Change sculpture'}
              aria-label={ko ? '조각 형태 변경' : 'Change sculpture'}
            >
              <span aria-hidden="true" className="swatches">
                {formats.map((name, i) => (
                  <i key={name} data-selected={i === mode} />
                ))}
              </span>
              <span className="sr" aria-live="polite">
                {formats[mode]}
              </span>
            </button>
          )}
          <button
            type="button"
            aria-pressed={paused}
            aria-label={ko ? '애니메이션 일시 정지' : 'Pause animations'}
            title={paused ? (ko ? '재생' : 'Play') : ko ? '일시 정지' : 'Pause'}
            onClick={() => {
              setHighlight.current(-1)
              toggle()
            }}
          >
            <Icon name={paused ? 'play' : 'pause'} size={12} />
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
