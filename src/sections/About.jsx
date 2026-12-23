import { lazy, Suspense, useEffect, useRef } from 'react'
import { fetchAhead, setFor } from '../avatar/frames.js'
import { ABOUT } from '../content/profile.js'
import { useGsap } from '../lib/scroll.js'
import { whenOpened } from '../lib/start.js'
import { prefersReducedMotion } from '../lib/store.js'
import Art from '../ui/Art.jsx'
import CodeRain from '../ui/CodeRain.jsx'
import SceneGuard from '../ui/SceneGuard.jsx'
import { useOnScreen } from '../ui/useOnScreen.js'

/* add ?avatar=3d to the address to see the older, modelled avatar */
const Portrait = lazy(() => new URLSearchParams(location.search).get('avatar') === '3d' ? import('../three/Portrait.jsx') : import('../avatar/Turntable.jsx'))

/* One question fills the screen at a time. It is typed like a message the visitor has just
   sent, on the side where your own messages sit in every chat. Then the answer rises in,
   holds long enough to read, and makes room for the next. The last one is my name: the face
   becomes solid as it rises, then the room turns red. */
const CHIN = 0.5 // how much of the picture, from the bottom, can be solid without showing the face
export default function About() {
  const root = useRef()
  /* arrived: how far the avatar has turned towards you. solid: how much of it is real. */
  const reveal = useRef(null)
  reveal.current ??= prefersReducedMotion() ? { arrived: 1, solid: 1 } : { arrived: 0, solid: 0 }
  const [box, near, on] = useOnScreen('0px', 0.02)
  /* The scroll does not wait for pictures, so fetch them while the visitor is still reading
     the landing page. */
  useEffect(() => {
    let soon
    whenOpened.then(() => { soon = setTimeout(() => fetchAhead(setFor(window.innerWidth)), 1500) })
    return () => clearTimeout(soon)
  }, [])
  useGsap(root, (gsap) => {
    const lines = gsap.utils.toArray('[data-line]')
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 45%', end: 'bottom bottom', scrub: 0.5 } })
    const starts = []
    let landed = 0
    lines.forEach((line, i) => {
      const last = i === lines.length - 1
      const words = line.querySelectorAll('[data-w]')
      const proof = line.querySelector('[data-proof]')
      const ask = line.querySelector('[data-ask-me]')
      const at = i ? tl.duration() - 0.05 : 0
      tl.fromTo(ask, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'back.out(1.8)' }, at)
      tl.fromTo(ask.querySelectorAll('[data-key]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, stagger: { amount: 0.26 }, ease: 'none' }, at + 0.08)
      /* time to read the question; the last one is made to wait */
      starts.push(at + (last ? 0.62 : 0.4))
      tl.fromTo(words, { yPercent: 105 }, { yPercent: 0, duration: 0.3, stagger: last ? 0.14 : 0.06, ease: 'power2.out' }, starts[i])
      landed = tl.duration()
      const art = line.querySelector('[data-art]')
      if (art) tl.fromTo(art, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: 'back.out(2)' }, landed - 0.16)
      /* the claim lands first, then its evidence */
      tl.fromTo(proof, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.22 }, '>-0.04')
      if (last) tl.fromTo('[data-room]', { backgroundColor: 'rgba(200, 16, 34, 0)' }, { backgroundColor: 'rgba(200, 16, 34, 1)', duration: 0.35 }, '<').to({}, { duration: 0.6 })
      else tl.to([ask, proof, art].filter(Boolean), { autoAlpha: 0, duration: 0.12 }, '>0.5').to(words, { yPercent: -105, duration: 0.22, stagger: 0.02, ease: 'power2.in' }, '<')
    })
    /* The picture rides on the same timeline as the words, so it keeps to them at any scroll
       speed. But it is revealed only once: `reveal` takes the furthest point reached and never
       goes back, until the page is loaded again. */
    const now = { arrived: 0, solid: 0 }
    const name = starts.at(-1)
    const part = (what, from, to, start, end) => tl.fromTo(now, { [what]: from }, { [what]: to, duration: end - start, ease: 'none', immediateRender: false }, start)
    part('arrived', 0, 1, 0, name)
    part('solid', 0, CHIN, starts[1], name)
    part('solid', CHIN, 1, name, landed)
    tl.eventCallback('onUpdate', () => {
      const r = reveal.current
      r.arrived = Math.max(r.arrived, now.arrived)
      r.solid = Math.max(r.solid, now.solid)
    })
  })
  const flat = <img src="/turn/large/000.webp" alt="Ranjan, wearing clear glasses and a black hoodie" width={620} height={880} decoding="async" className="size-full object-contain object-bottom" />
  return (
    <section ref={root} id="about" aria-label="Who I am" className="relative h-[570svh] motion-reduce:h-auto">
      <div data-room className="sticky top-0 flex h-svh overflow-hidden max-[899px]:flex-col motion-reduce:h-auto motion-reduce:min-h-svh">
        <CodeRain active={on} className="absolute inset-0 size-full opacity-70 [mask-image:linear-gradient(to_right,#000_25%,rgb(0_0_0/.16)_58%,rgb(0_0_0/.1))] max-[899px]:[mask-image:linear-gradient(to_top,#000_40%,rgb(0_0_0/.12)_60%)]" />
        <div ref={box} className="relative h-full w-[52%] shrink-0 max-[899px]:order-2 max-[899px]:h-[56svh] max-[899px]:w-full motion-reduce:min-[900px]:h-svh">
          <div className="absolute inset-x-0 bottom-0 h-[92%] max-[899px]:h-full">
            {near && <SceneGuard fallback={flat}><Suspense fallback={null}><Portrait active={on} reveal={reveal} fallback={flat} /></Suspense></SceneGuard>}
          </div>
        </div>
        <div className="display relative flex-1 pr-[3vw] text-[min(11vw,19svh)] max-[899px]:order-1 max-[899px]:px-[4.4vw] max-[899px]:text-[min(19vw,9svh)] motion-reduce:space-y-[0.3em] motion-reduce:self-center motion-reduce:py-20 motion-reduce:text-[min(7vw,9svh)]">
          {ABOUT.map(({ ask, line, proof, art, after }, n) => (
            <div key={line} data-line className="motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-1/2 motion-safe:-translate-y-[56%] motion-safe:max-[899px]:-translate-y-1/2 motion-safe:max-[899px]:inset-x-[4.4vw]">
              <p data-ask-me className="mb-3 ml-auto mr-[1.9rem] w-fit origin-bottom-right rounded-[1.25em] rounded-br-[0.3em] bg-ink px-[0.85em] py-[0.5em] font-sans text-[1.05rem] font-semibold normal-case leading-[1.2] tracking-normal text-page min-[900px]:mb-6 min-[900px]:mr-[9.2vw] min-[900px]:text-[clamp(1.1rem,1.75vw,1.9rem)] motion-reduce:ml-0">
                <span className="sr-only">You ask: {ask}</span>
                <span aria-hidden="true">{[...ask].map((c, k) => <span key={k} data-key>{c}</span>)}</span>
              </p>
              <h2 aria-label={line.replaceAll('\n', ' ')}>
                {line.split('\n').map((row, r) => (
                  <span key={r} aria-hidden="true" className="block">
                    {row.split(' ').map((w, i) => <span key={i} className="mr-[0.2em] inline-block overflow-hidden pt-[0.05em] align-top"><span data-w className="inline-block">{w}</span></span>)}
                    {art && r === after && <span data-art className="-ml-[0.08em] inline-block align-top"><Art name={art} /></span>}
                  </span>
                ))}
              </h2>
              <p data-proof data-point={`proof-${n}`} className="mt-3 min-[900px]:mt-6 w-fit max-w-[min(21em,calc(43.7vw-5.5rem))] text-balance font-sans text-[1.12rem] max-[899px]:max-w-[min(21em,calc(100%-2.4rem))] min-[900px]:text-[clamp(1.1rem,1.95vw,2.1rem)] font-medium normal-case leading-[1.25] tracking-normal">{proof}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
