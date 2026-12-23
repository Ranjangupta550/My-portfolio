import { useSyncExternalStore } from 'react'
import { GUIDE } from '../content/guide.js'
import { glide, stopGlide } from '../lib/scroll.js'
import { afterFlight } from './handoff.js'
import { headFor } from './heading.js'
import { TAKEOFF_SECONDS, buildSuffixSeconds, formatTourTime, remainingFromStep } from './timing.js'

export { formatTourTime }

/* The autopilot only moves the scrollbar. The plane, the words and the pictures all follow
   the scrollbar, so a visitor who scrolls by hand sees exactly the same tour. */
let state = { touring: false, launching: false, busy: false, saying: null }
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
const SUFFIX_SECONDS = buildSuffixSeconds(GUIDE)

export const tourRemainingFromStep = (stepIndex) => remainingFromStep(GUIDE, stepIndex, SUFFIX_SECONDS)

let activeClock = { endAt: 0 }

export function tourRemainingSeconds(currentStep) {
  if (state.touring && activeClock.endAt > 0) {
    return Math.max(0, (activeClock.endAt - performance.now()) / 1000)
  }
  return tourRemainingFromStep(currentStep)
}

/* Measure step scroll positions on demand and reuse them until viewport or scrollHeight changes,
   keeping 60fps ticker checks completely free of forced layout reflows. */
let layoutKey = ''
let cachedPlaces = null

function measureStep({ stop, at, card }) {
  if (card) {
    const el = document.querySelector(`[data-point="project-${card}"]`)?.closest('[data-card]')
    if (el) {
      const box = el.getBoundingClientRect()
      return window.scrollY + box.top - Math.max(44, (window.innerHeight - BAR - box.height) / 2)
    }
  }
  const el = document.getElementById(stop)
  if (!el) return 0
  return el.offsetTop + Math.max(0, el.offsetHeight - window.innerHeight) * (at ?? 0)
}

export function invalidatePlaces() {
  layoutKey = ''
}

function getPlaces() {
  const key = `${window.innerWidth} ${window.innerHeight} ${document.documentElement.scrollHeight}`
  if (key !== layoutKey || !cachedPlaces) {
    layoutKey = key
    cachedPlaces = GUIDE.map(measureStep)
  }
  return cachedPlaces
}

/* Page position of one step. */
export const placeOf = (step) => {
  const idx = GUIDE.indexOf(step)
  return idx >= 0 ? getPlaces()[idx] : measureStep(step)
}

/* The step the page is at now, or -1 on the landing page. */
export const stepNow = () => {
  if (window.scrollY < window.innerHeight * 0.45) return -1
  const places = getPlaces()
  const here = window.scrollY + window.innerHeight * 0.3
  let now = 0
  for (let i = 0; i < places.length; i++) if (places[i] <= here) now = i
  return now
}

const wait = (s) => new Promise((done) => setTimeout(done, s * 1000))
let run = 0

/* Play from a section, or carry on from where the page is. */
export async function startTour(section) {
  const me = ++run
  invalidatePlaces()
  const now = stepNow()
  let i = section ? GUIDE.findIndex((s) => s.stop === section) : now + 1
  if (i >= GUIDE.length) i = 0
  const fromTop = !section && now < 0
  activeClock.endAt = performance.now() + ((fromTop ? TAKEOFF_SECONDS : 0) + SUFFIX_SECONDS[i]) * 1000
  set({ touring: true, launching: fromTop })
  if (fromTop) {
    /* Brief liftoff beat with rotor wash, then begin scrolling while the drone completes its
       bank into the right-hand timeline rail so the aircraft visibly leads us into the tour. */
    await wait(TAKEOFF_SECONDS)
    if (me !== run) return
    afterFlight(() => { if (me === run) set({ launching: false }) })
  }
  for (; i < GUIDE.length; i++) {
    if (me !== run) return
    activeClock.endAt = performance.now() + SUFFIX_SECONDS[i] * 1000
    headFor(placeOf(GUIDE[i]))
    await glide(placeOf(GUIDE[i]), GUIDE[i].fly)
    if (me !== run) return
    activeClock.endAt = performance.now() + (GUIDE[i].hold + SUFFIX_SECONDS[i + 1]) * 1000
    await wait(GUIDE[i].hold)
  }
  if (me === run) {
    activeClock.endAt = 0
    set({ touring: false, launching: false })
  }
}

/* The same take-off for someone who just scrolls: the aircraft is on its way before the page is. */
export function takeOff() {
  const me = ++run
  set({ launching: true })
  afterFlight(() => { if (me === run) set({ launching: false }) })
}

export function stopTour() {
  if (!state.touring) return
  run++
  activeClock.endAt = 0
  stopGlide()
  set({ touring: false, launching: false })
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
