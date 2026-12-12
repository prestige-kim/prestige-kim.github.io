import { useEffect } from 'react'

// No content depends on an entrance effect. Direct anchors, print, reduced
// motion and a failed lazy import all retain the full, untransformed page.
export function ScrollMotion({ paused }: { paused: boolean }) {
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let dead = false
    let dispose: (() => void) | undefined
    async function start() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (dead) return
      gsap.registerPlugin(ScrollTrigger)
      const context = gsap.context(() => {
        gsap.to('.art-window canvas', {
          yPercent: 3,
          scale: 0.92,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        })
        for (const panel of document.querySelectorAll('.art-box,.cover')) {
          // Only the media shifts. The button and its focus target stay still.
          gsap.fromTo(
            panel,
            { y: 18, scale: 0.978 },
            {
              y: 0,
              scale: 1,
              ease: 'power1.out',
              scrollTrigger: { trigger: panel.parentElement, start: 'top 102%', end: 'top 67%', scrub: true },
            },
          )
        }
        gsap.fromTo(
          '.archive-bar',
          { scaleX: 0.15 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.archive-languages', start: 'top 95%', once: true },
          },
        )
      })
      // Calendar ranges, unfolded experience and directory filtering all
      // affect document height independently of the viewport size.
      let raf = 0
      const layout = new ResizeObserver(() => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      layout.observe(document.body)
      dispose = () => {
        layout.disconnect()
        cancelAnimationFrame(raf)
        context.revert()
      }
    }
    start().catch(() => {
      /* scroll remains native without enhancement */
    })
    return () => {
      dead = true
      dispose?.()
    }
  }, [paused])
  return null
}
