import { useEffect, useRef, useState } from 'react'
import { VOICES } from '../content/voices.js'
import { useGsap } from '../lib/scroll.js'
import { prefersReducedMotion } from '../lib/store.js'
import Deck from '../ui/Deck.jsx'
import { wrap } from '../ui/deck.js'
import { useOnScreen } from '../ui/useOnScreen.js'

const EVERY = 6000 // ms each comment stays on top
const REST = 12000 // ms the deck leaves alone after someone moved it

const initials = (name) => name.split(' ').map((w) => w[0]).join('')
const Face = ({ face, who, className }) => (face
  ? <img src={face} alt="" width={100} height={100} loading="lazy" decoding="async" draggable="false" className={`shrink-0 rounded-full object-cover ${className}`} />
  : <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-red font-semibold text-white ${className}`}>{initials(who)}</span>)

/* One comment, in the order it is understood: who said it, what they said, on which post. */
function Comment({ post, photo, focus, link, who, how, face, words }) {
  return (
    <article className="flex size-full select-none flex-col rounded-[24px] bg-ink p-[clamp(1.1rem,2.2vw,2rem)] text-page shadow-[0_24px_60px_-20px_rgb(0_0_0/.8)]">
      <header className="flex items-center gap-3.5">
        <Face face={face} who={who} className="size-[clamp(3rem,4vw,3.75rem)] text-[1.1rem]" />
        <div className="leading-tight">
          <p className="text-[clamp(1.1rem,1.5vw,1.4rem)] font-semibold">{who}</p>
          <p className="mt-0.5 text-[clamp(0.95rem,1.1vw,1.05rem)] text-[#6b625b]">{how}</p>
        </div>
      </header>
      <blockquote className="my-auto py-2 text-[clamp(1.3rem,2.35vw,2.25rem)] font-semibold leading-[1.22] text-balance max-[899px]:text-[min(1.45rem,2.9svh)]">“{words}”</blockquote>
      <footer className="flex items-center gap-3.5 border-t border-page/15 pt-[clamp(0.8rem,1.5vw,1.25rem)]">
        <img src={photo} alt="" width={160} height={110} loading="lazy" decoding="async" draggable="false" className="h-14 w-20 shrink-0 rounded-[8px] object-cover max-[420px]:hidden" style={{ objectPosition: focus }} />
        <p className="min-w-0 flex-1 text-[clamp(0.9rem,1.05vw,1rem)] leading-snug"><span className="block text-[#6b625b]">On my post</span><span className="line-clamp-2 font-semibold">{post}</span></p>
        <a href={link} target="_blank" rel="noreferrer" draggable="false" aria-label={`See ${who}’s comment on LinkedIn`} className="btn !min-h-11 shrink-0 gap-2 bg-page !px-4 text-[14.5px] text-ink hover:bg-red">
          <svg viewBox="0 0 20 20" className="size-4 fill-current" aria-hidden="true"><path d="M2.300 7h3.200v10.200H2.300zM3.900 1.900a1.850 1.850 0 1 1 0 3.700 1.850 1.850 0 0 1 0-3.700zM7.600 7h3.050v1.400h.04c.43-.8 1.470-1.650 3.020-1.650 3.230 0 3.830 2.130 3.830 4.890v5.560h-3.190v-4.930c0-1.180-.02-2.690-1.640-2.690-1.640 0-1.890 1.280-1.890 2.600v5.020H7.600z" /></svg>
          See it
        </a>
      </footer>
    </article>
  )
}

/* What other people said about me. One screen, however many there are: add one to
   content/voices.js and the deck gets another card. */
export default function Voices() {
  const root = useRef()
  const [box, , on] = useOnScreen('0px', 0.4)
  const [{ at, way, side }, setPlace] = useState({ at: 0, way: 1, side: -1 })
  const [held, setHeld] = useState(false)
  const touched = useRef(-REST)
  const count = VOICES.length
  const top = wrap(at, count)

  const step = (by, side = -1) => setPlace((p) => ({ at: p.at + by, way: by, side }))
  const move = (by, side) => {
    touched.current = performance.now()
    step(by, side)
  }

  useEffect(() => {
    if (!on || held || count < 2 || prefersReducedMotion()) return
    const t = setInterval(() => { if (!document.hidden && performance.now() - touched.current > REST) step(1) }, EVERY)
    return () => clearInterval(t)
  }, [on, held, at, count])

  useGsap(root, (gsap) => {
    gsap.fromTo('[data-title]', { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 55%' } })
    gsap.from('[data-deck]', { y: 120, rotation: 5, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: root.current, start: 'top 50%' } })
  })

  const arrow = 'grid size-12 cursor-pointer place-items-center rounded-full bg-panel transition-colors hover:bg-red max-[899px]:size-11'
  const Arrow = ({ by, label, d }) => <button onClick={() => move(by)} aria-label={label} className={arrow}><svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></button>
  return (
    <section ref={root} id="voices" aria-labelledby="voices-title" className="relative h-svh min-h-[34rem] overflow-hidden">
      <div ref={box} className="page grid h-full grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-x-[4vw] pb-24 pt-8 max-[899px]:grid-cols-1 max-[899px]:grid-rows-[auto_minmax(0,1fr)] min-[600px]:max-[899px]:grid-rows-[auto_20rem] min-[600px]:max-[899px]:content-center max-[899px]:gap-y-[max(2.6rem,6svh)] max-[899px]:pt-[4.5svh] max-[899px]:!pr-12 min-[900px]:!pr-[10.5vw]">
        <div>
          <h2 id="voices-title" aria-label="In their words" className="display text-[min(8.2vw,17svh)] max-[899px]:text-[min(15.5vw,8.5svh)]">
            {['In their', 'words'].map((row) => <span key={row} aria-hidden="true" className="block overflow-hidden whitespace-nowrap pt-[0.06em]"><span data-title className="block">{row}</span></span>)}
          </h2>
          <p className="mt-3 text-[clamp(1rem,1.6vw,1.5rem)] font-medium leading-snug text-soft">Real comments on my LinkedIn posts.</p>
          <div className="mt-[clamp(0.8rem,3svh,2rem)] flex flex-wrap items-center gap-2.5">
            <Arrow by={-1} label="Previous comment" d="M12 4l-6 6 6 6" />
            <Arrow by={1} label="Next comment" d="M8 4l6 6-6 6" />
            <p className="ml-1.5 text-[1.05rem] font-semibold tabular-nums" aria-live="polite">{top + 1} <span className="text-soft">of {count}</span></p>
          </div>
        </div>
        <div data-deck data-point="voices" className="h-[min(100%,27rem)] max-[899px]:h-full max-[899px]:max-h-[26rem] max-[899px]:self-start" onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <Deck at={at} way={way} side={side} onMove={move} items={VOICES} render={(v) => <Comment {...v} />} className="size-full" />
        </div>
      </div>
    </section>
  )
}
