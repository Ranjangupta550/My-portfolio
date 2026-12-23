import { useRef } from 'react'
import { JOURNEY, MOVE } from '../content/profile.js'
import { useGsap } from '../lib/scroll.js'
import Mark from '../projects/vaayu/Mark.jsx'

/* Scrolling down walks you sideways through four stops. Each one fills the screen and holds
   still for a while, so there is only ever one thing to read. */
export default function Journey() {
  const root = useRef()
  const track = useRef()
  useGsap(root, (gsap) => {
    const scroll = { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true }
    gsap.fromTo('[data-rail]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { ...scroll } })
    const trip = gsap.timeline({ scrollTrigger: scroll })
    gsap.utils.toArray('[data-stop]').forEach((stop, i) => {
      const at = i * (1 + MOVE)
      const tl = i ? trip : gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'top top', scrub: true } })
      if (i) tl.to(track.current, { xPercent: (-100 * i) / JOURNEY.length, duration: MOVE, ease: 'power2.inOut' }, at - MOVE)
      const begin = i ? at - MOVE * 0.5 : 0
      const words = stop.querySelectorAll('[data-w]')
      tl.from(stop.querySelector('[data-title]'), { fontWeight: 100, duration: 0.45, ease: 'none' }, begin)
        .from(words, { opacity: 0.5, stagger: 0.3 / words.length, duration: 0.15, ease: 'none' }, begin)
    })
    trip.to({}, { duration: 1 }, (JOURNEY.length - 1) * (1 + MOVE))
  })
  return (
    <section ref={root} id="journey" aria-label="My journey" className="relative h-[430svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pb-20 motion-reduce:static motion-reduce:h-auto motion-reduce:py-24">
        <ol ref={track} className="flex w-max motion-reduce:w-auto motion-reduce:flex-col motion-reduce:gap-20">
          {JOURNEY.map((j, i) => (
            <li key={j.title} data-stop className="flex w-screen shrink-0 flex-col overflow-hidden pl-[clamp(1.1rem,4.4vw,4.5rem)] pr-[clamp(1.4rem,9.4vw,6rem)] motion-reduce:w-full">
              <div className="flex items-end justify-between gap-6">
                <span aria-hidden="true" className="display text-[min(34vw,40svh,calc(50svh-6rem))] text-red">{i + 1}</span>
                {/* the product it is about, with its own logo */}
                {j.product && <span data-product aria-hidden="true" className="display mb-[0.12em] mr-[clamp(0.6rem,3.5vw,4rem)] flex items-center gap-[0.2em] text-[min(9vw,15svh)]"><Mark className="size-[0.86em]" />{j.product}</span>}
              </div>
              <h3 data-title className="display mt-[0.16em] whitespace-nowrap text-[min(12vw,26svh)] max-[760px]:text-[13.2vw]" style={{ fontWeight: 900 }}>{j.title}</h3>
              <p className="mt-[clamp(1rem,3svh,2rem)] min-h-[3.8em] max-w-[24em] text-[clamp(1.35rem,2.3vw,2.2rem)] font-medium leading-[1.25]">
                {j.text.split(' ').map((w, k) => <span key={k} data-w>{w} </span>)}
              </p>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-white/10 motion-reduce:hidden"><div data-rail className="h-full origin-left bg-red" /></div>
      </div>
    </section>
  )
}
