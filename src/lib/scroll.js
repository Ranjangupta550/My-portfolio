import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { prefersReducedMotion } from './store.js'

gsap.registerPlugin(ScrollTrigger)
let lenis = null

/* Who animates what: GSAP owns everything tied to the scrollbar, Motion owns
   everything tied to a click or hover. They never touch the same element. */
export function useSmoothScroll() {
  /* The page is drawn after the browser has looked for the #section in the address. */
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  useEffect(() => {
    if (prefersReducedMotion()) return
    lenis = new Lenis({ lerp: 0.11 })
    lenis.on('scroll', ScrollTrigger.update)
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
  if (lenis) lenis.scrollTo(target, { duration: 1.4 })
  else target.scrollIntoView()
  history.replaceState(null, '', event.currentTarget.getAttribute('href'))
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

/* Runs GSAP code scoped to a component and undoes it on unmount. */
export function useGsap(ref, setup) {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => setup(gsap), ref)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
