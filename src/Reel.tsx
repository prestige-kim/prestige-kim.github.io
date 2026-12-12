import { useEffect, useRef, useState } from 'react'
import { Dialog, type Lang } from './ui'
import type { HyperframesPlayer } from '@hyperframes/player'

export function Reel({ lang, close }: { lang: Lang; close: () => void }) {
  const holder = useRef<HTMLDivElement>(null)
  const [error, setError] = useState(false)
  const [ready, setReady] = useState(false)
  const ko = lang === 'ko'
  useEffect(() => {
    let removed = false
    let player: HyperframesPlayer | undefined
    async function load() {
      await import('@hyperframes/player')
      if (removed || !holder.current) return
      player = document.createElement('hyperframes-player') as HyperframesPlayer
      player.setAttribute('controls', '')
      player.setAttribute('autoplay', '')
      player.setAttribute('audio-locked', '')
      player.setAttribute('src-carries-runtime', '')
      player.setAttribute('aria-label', ko ? '14초 프로젝트 쇼릴' : '14-second project reel')
      player.addEventListener('ready', () => setReady(true))
      player.addEventListener('error', () => setError(true))
      player.setAttribute('src', '/reel/' + lang + '.html')
      holder.current.appendChild(player)
    }
    load().catch(() => {
      if (!removed) setError(true)
    })
    return () => {
      removed = true
      player?.pause()
      player?.remove()
    }
  }, [lang, ko])
  return (
    <Dialog
      close={close}
      title={ko ? '프로젝트 쇼릴' : 'Project reel'}
      label={ko ? '닫기' : 'Close'}
      variant="reel"
    >
      <div className="film-player" ref={holder}>
        {!ready && !error && <span role="status">{ko ? '쇼릴을 불러오는 중입니다.' : 'Loading reel…'}</span>}
        {error && (
          <p role="alert">
            {ko ? '쇼릴을 불러올 수 없습니다.' : 'The reel could not load.'}{' '}
            <a href="#work" onClick={close}>
              {ko ? '프로젝트 보기' : 'View projects'}
            </a>
          </p>
        )}
      </div>
    </Dialog>
  )
}
