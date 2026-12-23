import { useSyncExternalStore } from 'react'
import { GUIDE } from '../content/guide.js'
import { glide, stopGlide } from '../lib/scroll.js'

/* The autopilot only moves the scrollbar. The plane, the words and the pictures all follow
   the scrollbar, so a visitor who scrolls by hand sees exactly the same tour. */
let state = { touring: false, busy: false, saying: null }
const listeners = new Set()
const set = (next) => {
  state = { ...state, ...next }
  listeners.forEach((f) => f())
}
export const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}
export const tourState = () => state
export const useTour = () => useSyncExternalStore(subscribe, tourState)
/* busy: a project is open on top of the page, so the plane has nothing to do */
export const setBusy = (busy) => set({ busy })
export const setSaying = (saying) => saying !== state.saying && set({ saying })

const BAR = 90 // the tour bar covers this much at the bottom

/* Page position of one step. */
export const placeOf = ({ stop, at, card }) => {
  if (card) {
    const box = document.querySelector(`[data-point="project-${card}"]`).closest('[data-card]').getBoundingClientRect()
    return window.scrollY + box.top - Math.max(44, (window.innerHeight - BAR - box.height) / 2)
  }
  const el = document.getElementById(stop)
  return el.offsetTop + Math.max(0, el.offsetHeight - window.innerHeight) * at
}
/* The step the page is at now, or -1 on the landing page. */
export const stepNow = () => {
  if (window.scrollY < window.innerHeight * 0.45) return -1
  const here = window.scrollY + window.innerHeight * 0.3
  let now = 0
  GUIDE.forEach((step, i) => { if (placeOf(step) <= here) now = i })
  return now
}

const wait = (s) => new Promise((done) => setTimeout(done, s * 1000))
let run = 0

/* Play from a section, or carry on from where the page is. */
export async function startTour(section) {
  const me = ++run
  const now = stepNow()
  let i = section ? GUIDE.findIndex((s) => s.stop === section) : now + 1
  if (i >= GUIDE.length) i = 0
  set({ touring: true })
  if (now < 0) await wait(1.5) // let it take off first
  for (; i < GUIDE.length; i++) {
    if (me !== run) return
    await glide(placeOf(GUIDE[i]), GUIDE[i].fly)
    if (me !== run) return
    await wait(GUIDE[i].hold)
  }
  if (me === run) set({ touring: false })
}

export function stopTour() {
  if (!state.touring) return
  run++
  stopGlide()
  set({ touring: false })
}

/* The visitor always wins: any scroll, touch, key or click hands control straight back. */
const KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape', 'Tab']
if (typeof window !== 'undefined') {
  const outside = (e) => { if (!e.target.closest?.('[data-tour-control]')) stopTour() }
  window.addEventListener('wheel', stopTour, { passive: true })
  window.addEventListener('touchmove', stopTour, { passive: true })
  window.addEventListener('pointerdown', outside)
  window.addEventListener('keydown', (e) => { if (KEYS.includes(e.key) && !(e.key === ' ' && e.target.closest?.('[data-tour-control]'))) stopTour() })
}
