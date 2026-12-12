'use client'

import { useEffect, useRef, useState } from 'react'
import { ActivityArt } from '../src/art/ActivityArt'
import data from '../src/data/site'
import shots from '../src/data/reel.json'
import { Projects } from '../src/Projects'
import { Archive } from '../src/Archive'
import { Icon, Monogram, profile, type Lang } from '../src/ui'
import { Journey, Footer } from '../src/Journey'
import { ScrollMotion } from '../src/ScrollMotion'
import { Reel } from '../src/Reel'

const hasReel = shots.some((shot) => data.repos.some((repo) => repo.name === shot.repo))
const nav = [
  ['work', 'Work', '프로젝트'],
  ['archive', 'Archive', '아카이브'],
  ['journey', 'Journey', '이력'],
  ['about', 'About', '소개'],
] as const

function Header({ lang, change }: { lang: Lang; change: () => void }) {
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const header = bar.current!
    const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('nav a'))
    const anchors = links.map((a) => document.getElementById(a.hash.slice(1)))
    let last = scrollY,
      raf = 0
    function update() {
      raf = 0
      const y = window.scrollY
      if (Math.abs(y - last) > 6 || y < 120) {
        header.dataset.away = String(y > last && y > 155)
        last = y
      }
      header.dataset.moved = String(y > 35)
      const current = anchors.findLastIndex(
        (el) => el && el.getBoundingClientRect().top <= innerHeight * 0.32,
      )
      links.forEach((link, i) => {
        if (current === i) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    function track() {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
      cancelAnimationFrame(raf)
    }
  }, [])
  const btn = useRef<HTMLButtonElement>(null)
  const ko = lang === 'ko'
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>('#navigation a')?.focus({ preventScroll: true })
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
        btn.current?.focus()
      }
    }
    const onOutside = (e: Event) => {
      if (!(e.target as HTMLElement).closest('.site-header')) setOpen(false)
    }
    document.addEventListener('keydown', onEscape)
    document.addEventListener('pointerdown', onOutside)
    return () => {
      document.removeEventListener('keydown', onEscape)
      document.removeEventListener('pointerdown', onOutside)
    }
  }, [open])
  return (
    <div ref={bar} className="nav-bar" data-expanded={open}>
      <header
        className="site-header wrap"
        data-open={open}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
      >
        <a
          aria-label={ko ? '김명성 홈' : 'Myeongseong Kim home'}
          href="#top"
          onClick={() => setOpen(false)}
          className="brand"
        >
          <Monogram />
        </a>
        <nav id="navigation" aria-label={ko ? '주요 메뉴' : 'Main navigation'} className="site-nav">
          {nav.map(([id, en, kr]) => (
            <a key={id} href={'#' + id} onClick={() => setOpen(false)}>
              {ko ? kr : en}
            </a>
          ))}
          <a href="#contact" className="mobile-contact" onClick={() => setOpen(false)}>
            {ko ? '연락하기' : 'Contact'} <Icon name="arrow" size={19} />
          </a>
        </nav>
        <div className="nav-actions">
          <button
            type="button"
            className="language"
            onClick={change}
            aria-label={ko ? 'EN · Switch to English' : 'KO · 한국어로 전환'}
          >
            <Icon name="globe" size={17} />
            {ko ? 'EN' : 'KO'}
          </button>
          <a href="#contact" className="contact-link" onClick={() => setOpen(false)}>
            {ko ? '연락하기' : 'Get in touch'} <Icon name="arrow" size={16} />
          </a>
          <button
            aria-label={ko ? '메뉴' : 'Menu'}
            aria-expanded={open}
            ref={btn}
            aria-controls="navigation"
            className="menu-toggle"
            type="button"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} size={25} />
          </button>
        </div>
      </header>
    </div>
  )
}

export default function Page() {
  const [lang, setLang] = useState<Lang>('ko')
  const [paused, setPaused] = useState(true)
  const [reel, setReel] = useState(false)
  const ko = lang === 'ko'
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    try {
      const preference = params.get('lang') || localStorage.getItem('mk.language')
      if (preference === 'en') setLang('en')
    } catch {
      /* restricted browsing keeps the default */
    }
    const setting = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () =>
      setPaused(
        setting.matches ||
          !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
      )
    update()
    setting.addEventListener('change', update)
    return () => setting.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  function change() {
    const next = ko ? 'en' : 'ko'
    setLang(next)
    try {
      localStorage.setItem('mk.language', next)
    } catch {}
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      history.replaceState(null, '', url)
    }
  }
  return (
    <>
      <a className="skip" href="#work">
        {ko ? '프로젝트로 건너뛰기' : 'Skip to projects'}
      </a>
      <div id="top" />
      <Header lang={lang} change={change} />
      <main>
        <section className="hero wrap" aria-labelledby="name">
          <div className="intro">
            <div className="role" lang="en">
              <Icon name="burst" size={23} />
              AI Developer
            </div>
            <h1 id="name" lang="en">
              Myeongseong
              <br />
              Kim<span className="period">.</span>
            </h1>
            <p className="lede">
              {ko ? (
                <>
                  머신러닝과 컴퓨터 비전으로 일상의 문제를 해결하는
                  <br className="wide-break" /> AI 개발자 김명성입니다.
                </>
              ) : (
                <>I build tools for everyday problems with machine learning and computer vision.</>
              )}
            </p>
            <div className="hero-actions">
              {hasReel ? (
                <button className="pill" onClick={() => setReel(true)} type="button" aria-haspopup="dialog">
                  <Icon name="play" size={17} />
                  {ko ? '쇼릴 재생' : 'Play reel'} <span className="duration">0:14</span>
                </button>
              ) : (
                <a href="#work" className="pill">
                  {ko ? '프로젝트 보기' : 'View projects'}
                  <Icon name="down" />
                </a>
              )}
              <a className="jump-link github-link" href={profile}>
                <Icon name="github" size={21} />
                GitHub
                <Icon name="arrow" size={16} />
              </a>
            </div>
          </div>
          <ActivityArt lang={lang} paused={reel || paused} toggle={() => setPaused(!paused)} />
          <a className="scroll-link" href="#work" lang="en">
            <Icon name="down" size={17} />
            Scroll to explore
          </a>
        </section>
        <Projects lang={lang} paused={reel || paused} />
        <Archive lang={lang} />
        <Journey lang={lang} />
      </main>
      <Footer lang={lang} />
      <ScrollMotion paused={paused} />
      {reel && <Reel lang={lang} close={() => setReel(false)} />}
    </>
  )
}
