import { useLayoutEffect, useRef, type ReactNode } from 'react'

export type Lang = 'en' | 'ko'
export type Localized = { en: string; ko: string }
export const profile = 'https://github.com/prestige-kim'
export const contact = {
  github: profile,
  linkedin: 'https://www.linkedin.com/in/myeongseong-kim-b87038402',
  blog: 'https://drum-computer.tistory.com/',
  email: 'proudchris@icloud.com',
}

export function Monogram() {
  return (
    <svg width="61" height="34" viewBox="0 0 61 34" fill="currentColor" aria-hidden="true">
      <path d="M0 33V1h7.9l9.8 16.6L27.5 1h8.1v13.35L49.15 1h10.6L44.06 16.52 60.55 33H49.1L35.6 19.2V33h-8.05V16.6L17.7 32.05 8 16.6V33Z" />
    </svg>
  )
}

const paths = {
  arrow: <path d="M5 19 19 5M5 5h14v14" />,
  right: <path d="M3 12h18m-8-8 8 8-8 8" />,
  left: <path d="M21 12H3m8 8-8-8 8-8" />,
  down: <path d="M12 2v19m-8-8 8 8 8-8" />,
  up: <path d="M12 22V3M4 11l8-8 8 8" />,
  plus: <path d="M12 3v18M3 12h18" />,
  close: <path d="m4 4 16 16M4 20 20 4" />,
  menu: <path d="M1 8h22M1 16h22" />,
  play: (
    <path
      fill="currentColor"
      stroke="none"
      d="M5 3.8c0-1.2 1.3-1.9 2.3-1.3l13.5 8.2a1.5 1.5 0 0 1 0 2.6L7.3 21.5A1.5 1.5 0 0 1 5 20.2z"
    />
  ),
  pause: <path strokeWidth="4" d="M7.5 3v18M16.5 3v18" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9.7" />
      <ellipse cx="12" cy="12" rx="4.4" ry="9.7" />
      <path d="M2 12h20" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M14 6V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h2" />
    </>
  ),
  check: <path d="m3 12 6 6L21 6" />,
  pulse: <path d="M1.5 12h5l3-9 5 18 3-9h5" />,
  burst: (
    <g strokeWidth="3">
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d="M12 0v24" transform={`rotate(${i * 30} 12 12)`} />
      ))}
    </g>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.14c-3.2.7-3.88-1.35-3.88-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11.1 11.1 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.77.12 3.06a4.46 4.46 0 0 1 1.19 3.1c0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.14c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .7Z"
    />
  ),
}

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: keyof typeof paths
  size?: number
  className?: string
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      {paths[name]}
    </svg>
  )
}

export function Dialog({
  close,
  title,
  label,
  children,
  variant,
}: {
  close: () => void
  title: string
  label: string
  children: ReactNode
  variant: string
}) {
  const node = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = node.current!
    const origin = document.activeElement
    const scroll = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.documentElement.style.overflow = scroll
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={node}
      className={'dialog ' + variant}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-body">
        <button type="button" className="close-dialog circle-btn" aria-label={label} onClick={close}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
