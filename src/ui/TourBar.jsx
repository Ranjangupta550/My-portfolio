import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { STOPS } from '../content/profile.js'
import { goTo } from '../lib/scroll.js'
import { prefersReducedMotion } from '../lib/store.js'
import { startTour, stopTour, useTour } from '../guide/autopilot.js'

/* Shows where you are on the tour, and what comes next. */
export default function TourBar() {
  const [at, setAt] = useState(-1)
  const fills = useRef([])
  useEffect(() => {
    const sections = STOPS.map((s) => document.getElementById(s.id))
    const measure = () => {
      const middle = window.innerHeight * 0.5
      let now = -1
      sections.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        const done = Math.min(1, Math.max(0, (middle - r.top) / r.height))
        if (r.top <= middle) now = i
        if (fills.current[i]) fills.current[i].style.transform = `scaleX(${done})`
      })
      setAt(now)
    }
    gsap.ticker.add(measure)
    return () => gsap.ticker.remove(measure)
  }, [])
  const next = STOPS[at + 1]
  const [open, setOpen] = useState(false)
  const bar = useRef()
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !bar.current?.contains(e.target)) setOpen(false) }
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', away)
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', away) }
  }, [open])
  const { touring, saying } = useTour()
  /* Skipping ahead during the tour keeps the tour going from there. */
  const jump = (e) => {
    setOpen(false)
    if (!touring) return goTo(e)
    e.preventDefault()
    startTour(e.currentTarget.getAttribute('href').slice(1))
  }
  return (
    <AnimatePresence>
      {at >= 0 && (
        <motion.nav ref={bar} aria-label="Tour" data-tour-control initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="fixed bottom-4 left-1/2 z-40 flex w-[min(43rem,calc(100%-1.5rem))] -translate-x-1/2 items-center gap-4 max-[520px]:gap-2.5 rounded-full bg-panel p-1.5 motion-reduce:pl-6 text-white shadow-[0_0_0_1px_rgb(255_255_255/.16),0_14px_40px_-12px_rgb(0_0_0/.5)]">
          {!prefersReducedMotion() && (
            <button onClick={() => (touring ? stopTour() : startTour())} aria-label={touring ? 'Pause the tour' : 'Play the tour'} className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 transition-colors hover:bg-red">
              <svg viewBox="0 0 20 20" className="size-5 fill-current" aria-hidden="true">{touring ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M6 3l11 7-11 7z" />}</svg>
            </button>
          )}
          <AnimatePresence>
            {open && (
              <motion.ol id="parts" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.18 }} className="absolute inset-x-0 bottom-[calc(100%+0.6rem)] rounded-[24px] bg-panel p-2 shadow-[0_0_0_1px_rgb(255_255_255/.16),0_14px_40px_-12px_rgb(0_0_0/.5)] min-[521px]:left-auto min-[521px]:w-72">
                {STOPS.map((s, i) => <li key={s.id}><a href={`#${s.id}`} onClick={jump} aria-current={i === at ? 'step' : undefined} className={`block rounded-[16px] px-4 py-2.5 font-semibold transition-colors hover:bg-white hover:text-page ${i === at ? 'bg-red text-white' : ''}`}>{s.name}</a></li>)}
              </motion.ol>
            )}
          </AnimatePresence>
          <p className="min-w-0 flex-1 text-[13.5px] font-semibold leading-tight min-[521px]:hidden">{saying ?? STOPS[at].name}</p>
          <div className="min-w-0 flex-1 max-[520px]:hidden">
            <p className="text-[15px] font-semibold leading-tight" aria-live="polite">{saying ?? STOPS[at].name}</p>
            <ol className="mt-1.5 flex gap-1.5">
              {STOPS.map((s, i) => (
                <li key={s.id} className="flex-1">
                  <a href={`#${s.id}`} onClick={jump} aria-label={s.name} aria-current={i === at ? 'step' : undefined} className="block py-1.5">
                    <span className="block h-[3px] overflow-hidden rounded-full bg-white/25"><span ref={(e) => (fills.current[i] = e)} className="block h-full origin-left bg-red" style={{ transform: 'scaleX(0)' }} /></span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="parts" aria-label="All parts of the page" className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 transition-colors hover:bg-white hover:text-page max-[520px]:size-11">
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />}</svg>
          </button>
          {next ? (
            <a href={`#${next.id}`} onClick={jump} className="btn min-h-12 bg-white px-5 text-[15px] text-page max-[520px]:px-4 max-[520px]:text-sm hover:bg-red hover:text-white"><span className="max-[520px]:hidden">Next:&nbsp;</span>{next.name}</a>
          ) : (
            <a href="#top" onClick={goTo} className="btn min-h-12 bg-white px-5 text-[15px] text-page hover:bg-red hover:text-white">Back to start</a>
          )}
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
