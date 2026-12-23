import { useRef } from 'react'
import { LENGTH, SWAP, WINS } from '../content/wins.js'
import { useGsap } from '../lib/scroll.js'

/* The first photo opens over the last part of the scroll before the screen locks. */
const ENTER = 0.75

/* One win fills the screen at a time. The photo changes like a shutter: the old one
   closes upwards while the next opens behind the same edge. */
export default function Wins() {
  const root = useRef()
  useGsap(root, (gsap) => {
    const wins = gsap.utils.toArray('[data-win]').map((el) => ({
      photo: el.querySelector('[data-photo]'), words: el.querySelectorAll('[data-w]'), line: el.querySelector('[data-say]'),
    }))
    const show = (tl, w, at) => tl
      .fromTo(w.photo, { clipPath: 'inset(100% 0% 0% 0% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: SWAP, ease: 'power2.inOut' }, at)
      .fromTo(w.photo.firstChild, { scale: 1.2 }, { scale: 1, duration: SWAP, ease: 'power2.out' }, at)
      .fromTo(w.words, { yPercent: 110 }, { yPercent: 0, duration: SWAP * 0.5, stagger: 0.05, ease: 'power2.out' }, at + SWAP * 0.4)
      .fromTo(w.line ?? [], { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: SWAP * 0.35, ease: 'power1.out' }, at + SWAP * 0.75)
    const hide = (tl, w, at) => tl
      .fromTo(w.photo, { clipPath: 'inset(0% 0% 0% 0% round 10px)' }, { clipPath: 'inset(0% 0% 100% 0% round 10px)', duration: SWAP, ease: 'power2.inOut', immediateRender: false }, at)
      .to(w.line ?? [], { autoAlpha: 0, duration: SWAP * 0.2 }, at)
      .to(w.words, { yPercent: -110, duration: SWAP * 0.4, stagger: 0.03, ease: 'power2.in' }, at)
    /* One timeline from the first photo opening to the end. Two would both move the first
       photo, and a fast scroll would leave it open under the next one. */
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: `top ${ENTER * 100}%`, end: 'bottom bottom', scrub: 0.15 } })
    const enter = (LENGTH * ENTER) / (WINS.length - 1) // the same scroll, in timeline units
    show(tl, wins[0], enter - SWAP)
    wins.slice(1).forEach((w, i) => {
      const at = enter + 1 + i * (1 + SWAP)
      hide(tl, wins[i], at)
      show(tl, w, at)
    })
    tl.to({}, { duration: 1 }, enter + (wins.length - 1) * (1 + SWAP))
  })
  return (
    <section ref={root} id="wins" aria-label="What I won" className="relative motion-reduce:!h-auto" style={{ height: `${WINS.length * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        {WINS.map(({ photo, alt, tall, focus, title, line }, i) => (
          <article key={photo} data-win className="page flex items-end gap-x-[3.4vw] gap-y-7 pb-[max(6.5rem,13svh)] pt-[7svh] max-[899px]:flex-col max-[899px]:items-start max-[899px]:justify-center max-[899px]:!pr-9 motion-safe:absolute motion-safe:inset-0 motion-reduce:py-12 min-[900px]:!pr-[10.5vw]">
            <div data-photo className={`shrink-0 overflow-hidden rounded-[10px] ${tall ? 'aspect-[3/4] h-[min(80svh,46vw)] max-[899px]:h-[46svh]' : 'aspect-[4/3] w-[min(52vw,106svh)] max-[899px]:w-full'}`}>
              <img src={photo} alt={alt} width={800} height={tall ? 1066 : 600} loading="lazy" decoding="async" className="size-full object-cover" style={{ objectPosition: focus }} />
            </div>
            <div className="min-w-0">
              <h2 aria-label={title.join(' ')} data-point={line ? undefined : `win-${i}`} className="display w-fit text-[min(6.8vw,17svh)] max-[899px]:text-[min(17vw,9svh)]">
                {title.map((row) => <span key={row} aria-hidden="true" className="block overflow-hidden whitespace-nowrap pt-[0.06em]"><span data-w className="block">{row}</span></span>)}
              </h2>
              {line && <p data-say data-point={`win-${i}`} className="mt-5 w-fit max-w-[17em] max-[899px]:mr-9 text-[clamp(1.25rem,1.9vw,1.9rem)] font-medium leading-[1.25]">{line}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
