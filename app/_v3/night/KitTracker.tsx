'use client'
import { useEffect } from 'react'
import { useEngagement, send } from '@/app/_components/LandingTracker'
import { landingTapId } from '@/lib/landing-taps'

// 👉 What visitors do on the Night and gold client pages: which sections they reach, how far and how
// long, and what they tap. Same /kit/… beacons as the slide deck (lib/site-visits.ts KIT_EVENT), so
// Site analytics → Media kit counts both. The page view itself comes from the root Tracker.
export default function KitTracker() {
  useEngagement('/kit')
  useEffect(() => {
    const lang = (navigator.language || '').slice(0, 2).toLowerCase()
    if (/^[a-z]{2}$/.test(lang)) send(`/kit/lang/${lang}`)

    // A section counts once its middle has been on screen — works for sections taller than a phone.
    const parts = [...document.querySelectorAll<HTMLElement>('[data-part]')]
    // The last one, Contact, can sit below the middle on a tall screen, so half of it showing is enough.
    const watch = (opts: IntersectionObserverInit) => {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return
        io.unobserve(e.target)
        send(`/kit/part/${(e.target as HTMLElement).dataset.part}`)
      }), opts)
      return io
    }
    const can = 'IntersectionObserver' in window
    const middle = can ? watch({ rootMargin: '-45% 0px -45% 0px' }) : null
    const end = can ? watch({ threshold: 0.5 }) : null
    parts.forEach(p => (p.dataset.part === 'contact' ? end : middle)?.observe(p))

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-t], a[href]')
      const id = el && landingTapId(el.getAttribute('href'), el.getAttribute('data-t'), window.location.origin)
      if (id) send(`/kit/out/${id}`)
    }
    document.addEventListener('click', onClick, true)
    return () => { middle?.disconnect(); end?.disconnect(); document.removeEventListener('click', onClick, true) }
  }, [])
  return null
}
