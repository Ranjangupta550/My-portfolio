import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { holdScroll } from '../lib/scroll.js'
import { begin, sceneReady } from '../lib/start.js'
import { prefersReducedMotion } from '../lib/store.js'

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

/* A real loading screen: each part of the line is something that has finished loading.
   It never keeps anyone longer than four seconds, even if the 3D cannot start. */
export default function Loader() {
  const [gone, setGone] = useState(prefersReducedMotion)
  const root = useRef()
  const line = useRef()
  const plane = useRef()
  const number = useRef()
  useEffect(() => {
    if (gone) return begin()
    let alive = true
    let closing = false
    holdScroll(true)
    const p = { v: 0 }
    const show = () => {
      if (!line.current) return
      line.current.style.transform = `scaleX(${p.v})`
      plane.current.style.left = `${p.v * 100}%`
      number.current.textContent = Math.round(p.v * 100)
    }
    let done = 0.12
    const to = (v, duration = 0.5) => gsap.to(p, { v, duration, ease: 'power2.out', overwrite: true, onUpdate: show })
    to(done, 0.3)
    const portrait = new Image()
    portrait.src = `/turn/${window.innerWidth < 900 ? 'small' : 'large'}/000.webp`
    const jobs = [document.fonts.ready, portrait.decode().catch(() => {}), sceneReady]
    jobs.forEach((job, i) => job.then(() => { if (alive && !closing) to((done += [0.2, 0.2, 0.4][i])) }))
    Promise.race([Promise.all([...jobs, wait(1100)]), wait(4000)]).then(async () => {
      if (!alive) return
      /* From here nothing else may move the line. A late job would replace this animation,
         and a replaced animation never finishes, so the page would never open. */
      closing = true
      await to(1, 0.4)
      if (!alive) return
      holdScroll(false)
      begin()
      gsap.to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: 'power4.inOut', onComplete: () => setGone(true) })
    })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (gone) return null
  return (
    <div ref={root} role="status" aria-label="Loading" className="fixed inset-0 z-[60] flex flex-col justify-end bg-page p-[clamp(1.25rem,4vw,3.5rem)]" style={{ clipPath: 'inset(0% 0% 0% 0%)' }}>
      <p aria-hidden="true" className="display text-[min(34vw,52svh)] text-ink"><span ref={number}>0</span></p>
      <div aria-hidden="true" className="relative mb-[2svh] mt-[5svh] h-0.5 bg-white/15">
        <span ref={line} className="absolute inset-0 origin-left bg-red" style={{ transform: 'scaleX(0)' }} />
        <svg ref={plane} viewBox="0 0 48 48" className="absolute top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rotate-90 fill-ink" style={{ left: 0 }}><path d="M24 3c2 0 3 4 3 8v6l18 7v4l-18-2v9l6 4v3l-9-2-9 2v-3l6-4v-9L3 28v-4l18-7v-6c0-4 1-8 3-8z" /></svg>
      </div>
    </div>
  )
}
