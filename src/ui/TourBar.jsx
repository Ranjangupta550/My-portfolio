import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { STOPS } from '../content/profile.js'
import { goTo } from '../lib/scroll.js'
import { prefersReducedMotion } from '../lib/store.js'
import { formatTourTime, startTour, stepNow, stopTour, tourRemainingSeconds, useTour } from '../guide/autopilot.js'

/* The words in the bar are the plane speaking, so its picture stands in front of them. */
const Speaker = () => <svg viewBox="0 0 48 48" className="mr-1.5 inline size-[0.95em] rotate-90 fill-red align-[-0.1em]" aria-hidden="true"><path d="M24 3c2 0 3 4 3 8v6l18 7v4l-18-2v9l6 4v3l-9-2-9 2v-3l6-4v-9L3 28v-4l18-7v-6c0-4 1-8 3-8z" /></svg>
/* Sections that scroll freely run on under the bar, so the page fades out behind it there. */
const FREE = ['skills', 'work']

/* Shows where you are on the tour, remaining time from your current screen, and what comes next. */
export default function TourBar() {
  const [at, setAt] = useState(-1)
  const [guideAt, setGuideAt] = useState(-1)
  const [liveSec, setLiveSec] = useState(0)
  const fills = useRef([])
  useEffect(() => {
    const sections = STOPS.map((s) => document.getElementById(s.id))
    let metrics = []
    let maxScroll = 1
    let prevAt = -1
    let prevGuide = -2
    const prevDone = new Array(sections.length).fill(-1)
    const measureLayout = () => {
      metrics = sections.map((el) => (el ? { top: el.offsetTop, height: Math.max(1, el.offsetHeight) } : { top: 0, height: 1 }))
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }
    measureLayout()
    const watch = new ResizeObserver(measureLayout)
    watch.observe(document.body)
    document.fonts.ready.then(measureLayout)
    const update = () => {
      const middle = window.scrollY + window.innerHeight * 0.5
      let now = -1
      for (let i = 0; i < metrics.length; i++) {
        const { top, height } = metrics[i]
        let done
        if (i === metrics.length - 1) {
          const startY = Math.max(0, top - window.innerHeight * 0.5)
          done = window.scrollY >= maxScroll - 2 ? 1 : Math.min(1, Math.max(0, (window.scrollY - startY) / Math.max(1, maxScroll - startY)))
        } else {
          done = Math.min(1, Math.max(0, (middle - top) / height))
        }
        if (top <= middle) now = i
        const rounded = Math.round(done * 1000) / 1000
        if (fills.current[i] && prevDone[i] !== rounded) {
          prevDone[i] = rounded
          fills.current[i].style.transform = `scaleX(${rounded})`
        }
      }
      if (now !== prevAt) {
        prevAt = now
        setAt(now)
      }
      const g = stepNow()
      if (g !== prevGuide) {
        prevGuide = g
        setGuideAt(g)
      }
    }
    gsap.ticker.add(update)
    return () => {
      gsap.ticker.remove(update)
      watch.disconnect()
    }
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

  /* Update remaining tour time from current screen immediately on scroll, and tick live while touring. */
  useEffect(() => {
    const sync = () => setLiveSec(Math.ceil(tourRemainingSeconds(guideAt)))
    sync()
    if (!touring) return
    const id = setInterval(sync, 250)
    return () => clearInterval(id)
  }, [touring, guideAt])

  const leftLabel = liveSec > 0 ? `${formatTourTime(liveSec)} left` : 'Done'

  /* Skipping ahead during the tour keeps the tour going from there. */
  const jump = (e) => {
    setOpen(false)
    if (!touring) return goTo(e)
    e.preventDefault()
    startTour(e.currentTarget.getAttribute('href').slice(1))
  }
  return (
    <>
    <div aria-hidden="true" className={`pointer-events-none fixed inset-x-0 bottom-0 z-[25] h-36 bg-[linear-gradient(to_top,var(--color-page)_34%,transparent)] transition-opacity duration-300 ${FREE.includes(STOPS[at]?.id) ? '' : 'opacity-0'}`} />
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
          <div className="min-w-0 flex-1 min-[521px]:hidden">
            <p className="line-clamp-2 text-[13px] font-semibold leading-[1.15]">{saying && <Speaker />}{saying ?? STOPS[at].name}</p>
            <p className="text-[11px] font-medium leading-tight text-soft tabular-nums">{leftLabel}</p>
          </div>
          <div className="min-w-0 flex-1 max-[520px]:hidden">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-[15px] font-semibold leading-tight" aria-live="polite">{saying && <Speaker />}{saying ?? STOPS[at].name}</p>
              <span className="shrink-0 text-[12px] font-medium text-soft tabular-nums">{leftLabel}</span>
            </div>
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
            <a href={`#${next.id}`} onClick={jump} aria-label={`Next: ${next.name}`} className="btn min-h-12 bg-white px-5 text-[15px] text-page max-[520px]:px-4 max-[520px]:text-sm hover:bg-red hover:text-white">Next<span className="max-[520px]:hidden">: {next.name}</span></a>
          ) : (
            <a href="#top" onClick={goTo} className="btn min-h-12 bg-white px-5 text-[15px] text-page hover:bg-red hover:text-white">Back to start</a>
          )}
        </motion.nav>
      )}
    </AnimatePresence>
    </>
  )
}
