import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { prefersReducedMotion } from './store.js'

gsap.registerPlugin(ScrollTrigger)
let lenis = null
let steer = null
let landing = null

/* Who animates what: GSAP owns everything tied to the scrollbar, Motion owns
   everything tied to a click or hover. They never touch the same element. */
export function useSmoothScroll() {
  /* The page is drawn after the browser has looked for the #section in the address. */
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  useEffect(() => {
    if (prefersReducedMotion()) return
    lenis = new Lenis({ lerp: 0.11, smoothKeyboard: true, virtualScroll: (push) => steer?.(push) ?? true })
    lenis.on('scroll', ScrollTrigger.update)
    lenis.on('scroll', ({ isScrolling }) => watchers.forEach((f) => f(isScrolling === 'native')))
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenis = null
    }
  }, [])
}

export function goTo(event) {
  const target = document.querySelector(event.currentTarget.getAttribute('href'))
  if (!target) return
  event.preventDefault()
  if (lenis) lenis.scrollTo(landing?.(target.id) ?? target, { duration: 1.4 })
  else target.scrollIntoView()
  history.replaceState(null, '', event.currentTarget.getAttribute('href'))
}

/* What guide/useSteps.js needs to turn a push into a step. */
const watchers = new Set()
const wave = (t) => (1 - Math.cos(Math.PI * t)) / 2
export const setSteer = (f) => { steer = f }
export const landAt = (f) => { landing = f }
export const onScroll = (f) => {
  watchers.add(f)
  return () => watchers.delete(f)
}
export const isHeld = () => !lenis || lenis.isStopped
export const scrollGoal = () => lenis.targetScroll
export const scrollEnd = () => lenis.limit
/* Full speed from the first frame, soft on arrival: the page must answer the push itself. */
const dash = (t) => 1 - (1 - t) ** 1.8
export const travel = (y, seconds) => lenis?.scrollTo(y, seconds ? { duration: seconds, easing: dash } : undefined)
/* Stops a phone's own scrolling, which carries on after the finger has left. */
export const seize = (y, seconds) => {
  lenis?.stop()
  lenis?.scrollTo(y, { duration: seconds, easing: wave, force: true, onComplete: () => lenis?.start() })
}

/* Scroll to a position over a set time. Resolves when it gets there or is stopped. */
let arrived = null
export const glide = (y, seconds) => new Promise((done) => {
  if (!lenis) return done()
  arrived = done
  lenis.scrollTo(y, { duration: seconds, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), onComplete: done })
})
export const stopGlide = () => {
  lenis?.scrollTo(lenis.scroll, { immediate: true })
  arrived?.()
}

/* Hold the page still while a project is open. */
export const holdScroll = (hold) => lenis?.[hold ? 'stop' : 'start']()

/* Sections set up their animations one at a time, with a breath between them, so the
   browser can answer a tap in the middle. They are all done before the loading screen lifts. */
const waiting = []
const next = () => {
  waiting.shift()?.()
  if (waiting.length) setTimeout(next)
}
const takeTurn = (run) => {
  if (waiting.push(run) === 1) setTimeout(next)
}

/* Runs GSAP code scoped to a component and undoes it on unmount. `first` skips the queue,
   for what is on screen from the start. */
export function useGsap(ref, setup, { first = false } = {}) {
  useEffect(() => {
    if (prefersReducedMotion()) return
    let ctx
    let gone = false
    const run = () => { if (!gone) ctx = gsap.context(() => setup(gsap), ref) }
    if (first) run()
    else takeTurn(run)
    return () => {
      gone = true
      ctx?.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
