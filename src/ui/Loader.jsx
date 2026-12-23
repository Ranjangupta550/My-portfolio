import { useEffect } from 'react'
import gsap from 'gsap'
import { holdScroll } from '../lib/scroll.js'
import { begin, sceneReady } from '../lib/start.js'
import { prefersReducedMotion } from '../lib/store.js'

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

/* Runs the loading screen that is written in index.html. The screen has to be there before
   any code is, so it cannot be drawn here: this only moves it and takes it away. */
export default function Loader() {
  useEffect(() => {
    const root = document.getElementById('loading')
    if (!root) return begin()
    if (prefersReducedMotion()) {
      root.remove()
      return begin()
    }
    let alive = true
    let closing = false
    const [number, line, plane] = ['number', 'line', 'plane'].map((name) => root.querySelector(`[data-${name}]`))
    const steps = [...root.querySelectorAll('[data-at]')]
    holdScroll(true)
    const p = { v: 0 }
    const show = () => {
      line.style.transform = `scaleX(${p.v})`
      plane.style.left = `${p.v * 100}%`
      number.textContent = String(Math.round(p.v * 100)).padStart(3, '0')
      steps.forEach((step) => step.toggleAttribute('data-on', p.v >= Number(step.dataset.at)))
    }
    const to = (v, duration = 0.5) => gsap.to(p, { v, duration, ease: 'power2.out', overwrite: true, onUpdate: show })
    to(0.12, 0.3)
    const portrait = new Image()
    portrait.src = `/turn/${window.innerWidth < 900 ? 'small' : 'large'}/000.webp`
    document.fonts.ready.then(() => { if (alive && !closing) to(0.55) })
    sceneReady.then(() => { if (alive && !closing) to(0.85) })
    Promise.race([Promise.all([document.fonts.ready, wait(420)]), wait(1200)]).then(async () => {
      if (!alive) return
      /* From here nothing else may move the line. A late job would replace this animation,
         and a replaced animation never finishes, so the page would never open. */
      closing = true
      await to(1, 0.24)
      if (!alive) return
      holdScroll(false)
      begin()
      gsap.to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.4, ease: 'power4.inOut', onComplete: () => root.remove() })
    })
    return () => { alive = false }
  }, [])
  return null
}
