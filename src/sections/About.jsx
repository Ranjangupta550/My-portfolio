import { lazy, Suspense, useRef } from 'react'
import { ABOUT } from '../content/profile.js'
import { useGsap } from '../lib/scroll.js'
import CodeRain from '../ui/CodeRain.jsx'
import SceneGuard from '../ui/SceneGuard.jsx'
import { useOnScreen } from '../ui/useOnScreen.js'

/* add ?avatar=3d to the address to see the older, modelled avatar */
const Portrait = lazy(() => new URLSearchParams(location.search).get('avatar') === '3d' ? import('../three/Portrait.jsx') : import('../avatar/Turntable.jsx'))

/* One statement fills the screen at a time. Its words rise in as you scroll, it holds
   long enough to read, then makes room for the next. The last one turns the room red. */
export default function About() {
  const root = useRef()
  const [box, near, on] = useOnScreen('300px')
  useGsap(root, (gsap) => {
    const lines = gsap.utils.toArray('[data-line]')
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 45%', end: 'bottom bottom', scrub: 0.5 } })
    lines.forEach((line, i) => {
      const words = line.querySelectorAll('[data-w]')
      const proof = line.querySelector('[data-proof]')
      tl.fromTo(words, { yPercent: 105 }, { yPercent: 0, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, i ? '>-0.05' : 0)
      /* the claim lands first, then its evidence */
      tl.fromTo(proof, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.22 }, '>-0.04')
      if (i === lines.length - 1) tl.fromTo('[data-room]', { backgroundColor: 'rgba(200, 16, 34, 0)' }, { backgroundColor: 'rgba(200, 16, 34, 1)', duration: 0.35 }, '<').to({}, { duration: 0.6 })
      else tl.to(proof, { autoAlpha: 0, duration: 0.12 }, '>0.55').to(words, { yPercent: -105, duration: 0.22, stagger: 0.02, ease: 'power2.in' }, '<')
    })
  })
  const flat = <img src="/turn/large/000.webp" alt="Ranjan, wearing clear glasses and a black hoodie" className="size-full object-contain object-bottom" />
  return (
    <section ref={root} id="about" aria-label="Who I am" className="relative h-[480svh] motion-reduce:h-auto">
      <div data-room className="sticky top-0 flex h-svh overflow-hidden max-[899px]:flex-col motion-reduce:h-auto motion-reduce:min-h-svh">
        <CodeRain active={on} className="absolute inset-0 size-full opacity-70 [mask-image:linear-gradient(to_right,#000_25%,rgb(0_0_0/.16)_58%,rgb(0_0_0/.1))] max-[899px]:[mask-image:linear-gradient(to_top,#000_40%,rgb(0_0_0/.12)_60%)]" />
        <div ref={box} className="relative h-full w-[52%] shrink-0 max-[899px]:order-2 max-[899px]:h-[56svh] max-[899px]:w-full motion-reduce:min-[900px]:h-svh">
          <div className="absolute inset-x-0 bottom-0 h-[92%] max-[899px]:h-full">
            {near && <SceneGuard fallback={flat}><Suspense fallback={null}><Portrait active={on} fallback={flat} /></Suspense></SceneGuard>}
          </div>
        </div>
        <div className="display relative flex-1 pr-[3vw] text-[min(11.6vw,21svh)] max-[899px]:order-1 max-[899px]:px-[4.4vw] max-[899px]:text-[min(19vw,11.5svh)] motion-reduce:space-y-[0.3em] motion-reduce:self-center motion-reduce:py-20 motion-reduce:text-[min(7vw,9svh)]">
          {ABOUT.map(({ line, proof }, n) => (
            <div key={line} data-line className="motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-1/2 motion-safe:-translate-y-[56%] motion-safe:max-[899px]:inset-x-[4.4vw]">
              <h2 aria-label={line}>
                {line.split(/ |(\n)/).filter(Boolean).map((w, i) => w === '\n' ? <br key={i} /> : <span key={i} aria-hidden="true" className="mr-[0.2em] inline-block overflow-hidden pt-[0.05em] align-top"><span data-w className="inline-block">{w}</span></span>)}
              </h2>
              <p data-proof data-point={`proof-${n}`} className="mt-6 w-fit max-w-[21em] font-sans text-[1.35rem] min-[900px]:text-[clamp(1.1rem,1.95vw,2.1rem)] font-medium normal-case leading-[1.25] tracking-normal">{proof}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
