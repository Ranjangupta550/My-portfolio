import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PERSON } from '../content/profile.js'
import { goTo, useGsap } from '../lib/scroll.js'
import { prefersReducedMotion } from '../lib/store.js'
import { formatTourTime, startTour, tourRemainingFromStep, useTour } from '../guide/autopilot.js'
import { markSceneReady, setHurry, whenOpened } from '../lib/start.js'
import CopyEmail from '../ui/CopyEmail.jsx'
import Resume, { hasResume } from '../ui/Resume.jsx'
import SceneGuard from '../ui/SceneGuard.jsx'
import { useOnScreen } from '../ui/useOnScreen.js'

const Studio = lazy(() => import('../three/Studio.jsx'))

export default function Hero() {
  const [root, , on] = useOnScreen()
  const [ready, setReady] = useState(false)
  const [primed, setPrimed] = useState(false)
  const { launching } = useTour()

  /* The order: the question the visitor came with, then the plane sweeps past and my name
     answers it, then who I am. The landing plays behind the words, so nobody has to wait. */
  const cue = useRef({})
  const once = (step, run) => {
    if (cue.current[step] || prefersReducedMotion() || !root.current) return
    cue.current[step] = run(gsap.utils.selector(root))
    cue.current[`${step}At`] = performance.now()
  }
  const passed = () => once('name', (q) => gsap.timeline()
    /* overwrite: the question may still be rising, and two animations must not share it */
      .to(q('[data-ask]'), { yPercent: -110, duration: 0.42, ease: 'power3.in', stagger: 0.05, overwrite: true })
      .to(q('[data-letter]'), { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: { each: 0.03, from: 'center' } }, 0.35)
      .to(q('[data-intro]'), { yPercent: 0, duration: 0.75, ease: 'power4.out', stagger: 0.1 }, 0.8)
      .set(q('[data-actions]'), { visibility: 'inherit' }, 1.15)
      .to(q('[data-actions]'), { clipPath: 'inset(-10% -10% -10% -10%)', y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'clipPath' }, 1.15))
  const landed = () => {
    passed()
    once('touch', (q) => gsap.timeline()
      .to(q('[data-letter]'), {
        keyframes: [{ fontWeight: 640, duration: 0.25, ease: 'power2.out' }, { fontWeight: 900, duration: 0.9, ease: 'power3.out' }],
        stagger: { each: 0.045, from: 'center' },
      }))
  }

  const takeTour = (e) => {
    if (prefersReducedMotion()) return goTo(e)
    e.preventDefault()
    startTour()
  }

  useGsap(root, (g) => {
    const swap = cue.current.name
    if (swap) {
      /* This runs again when the page is updated while open. The question has had its answer
         by then, so go straight to the end: starting over would show both at once. */
      swap.kill()
      g.set('[data-ask]', { yPercent: -110 })
      g.set('[data-letter], [data-intro]', { yPercent: 0 })
      g.set('[data-actions]', { visibility: 'inherit', clipPath: 'none', y: 0 })
    } else {
      g.set('[data-letter]', { yPercent: 112 })
      g.set('[data-ask]', { yPercent: 110 })
      const ask = g.to('[data-ask]', { yPercent: 0, duration: 0.65, ease: 'power4.out', stagger: 0.12, delay: 0.1, paused: true })
      whenOpened.then(() => ask.play())
      g.set('[data-intro]', { yPercent: 110 })
      /* wiped in, never faded: a half-faded button looks switched off */
      g.set('[data-actions]', { visibility: 'hidden', clipPath: 'inset(100% -10% -10% -10%)', y: 14 })
    }
    /* leaving: the two names slide apart and let you through */
    g.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      .to('[data-word="0"]', { xPercent: -34, ease: 'none' }, 0)
      .to('[data-word="1"]', { xPercent: 34, ease: 'none' }, 0)
      .fromTo('[data-hero-copy]', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.2 }, 0.14)
  }, { first: true })
  /* Nobody should wait for 3D: if it is slow or cannot run, show everything anyway. */
  useEffect(() => {
    let late
    whenOpened.then(() => { late = setTimeout(() => passedRef.current(), 2000) })
    return () => clearTimeout(late)
  }, [])
  const passedRef = useRef(passed)
  passedRef.current = passed
  useEffect(() => {
    setHurry(() => {
      passedRef.current()
      cue.current.name?.timeScale(1.7)
      return cue.current.nameAt ?? -Infinity
    })
  }, [])

  return (
    <section ref={root} id="top" aria-label="Introduction" className="relative h-svh min-h-[600px] overflow-hidden">
      <p className="display pointer-events-none absolute inset-x-0 z-10 top-[clamp(2rem,9svh,6rem)] flex flex-col items-center text-center text-[min(12.4vw,24svh)] motion-reduce:hidden max-[760px]:top-[9svh] max-[760px]:text-[14.6vw]">
        {PERSON.question.map((l) => <span key={l} className="block overflow-hidden pt-[0.06em]"><span data-ask className="block whitespace-nowrap">{l}{' '}</span></span>)}
      </p>
      <h1 aria-label={PERSON.name} className="display absolute inset-x-0 top-[clamp(2rem,9svh,6rem)] flex justify-center gap-[0.17em] text-[min(16vw,58svh)] text-red max-[760px]:top-[7svh] max-[760px]:flex-col max-[760px]:items-center max-[760px]:gap-0 max-[760px]:text-[28.5vw]">
        {PERSON.name.split(' ').map((word, w) => (
          <span key={word} data-word={w} aria-hidden="true" className="flex shrink-0 overflow-hidden pt-[0.06em]">
            {[...word].map((l, i) => <span key={i} data-letter className="origin-bottom" style={{ fontWeight: 900 }}>{l}</span>)}
          </span>
        ))}
      </h1>
      <div className={`${launching ? 'fixed inset-0 z-20 pointer-events-none' : 'absolute inset-0'} transition-opacity duration-300 ${ready ? '' : 'opacity-0'}`} aria-hidden="true">
        <SceneGuard><Suspense fallback={null}><Studio active={on || launching} primed={primed} onReady={() => { setReady(true); markSceneReady() }} onPass={passed} onLand={landed} /></Suspense></SceneGuard>
      </div>
      {/* tall screens: the floor mirrors the plane right behind the words, so it fades out there */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[40svh] bg-[linear-gradient(to_top,var(--color-page)_72%,transparent)] portrait:block" />
      <div data-hero-copy className="page z-[21] pointer-events-none absolute inset-x-0 bottom-[clamp(1.5rem,5svh,3rem)] flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <p className="display text-[min(4.6vw,9svh)] transition-opacity duration-200 max-[760px]:text-[min(10.6vw,7svh)] max-[899px]:[section:has([data-nodes])_&]:opacity-10">
          <span className="sr-only">{PERSON.roles.join(', ')}</span>
          {PERSON.roles.map((l) => <span key={l} aria-hidden="true" className="block overflow-hidden whitespace-nowrap pt-[0.06em]"><span data-intro className="block">{l}</span></span>)}
        </p>
        <div data-actions className="pointer-events-auto flex gap-3">
          <a
            href="#about"
            data-tour-control
            onClick={takeTour}
            onPointerEnter={() => setPrimed(true)}
            onPointerLeave={() => setPrimed(false)}
            aria-label={`Takeoff ${formatTourTime(tourRemainingFromStep(-1))}, a guided tour`}
            className="btn gap-2 max-[480px]:!px-4 bg-red text-white hover:bg-white hover:text-page"
          >
            <svg viewBox="0 0 20 20" className="size-4 fill-current" aria-hidden="true"><path d="M10 2.5 14.5 9h-3v8.5h-3V9h-3L10 2.5Z" /></svg>
            <span>Takeoff</span>
            <span className="text-xs font-semibold tabular-nums">{formatTourTime(tourRemainingFromStep(-1))}</span>
          </a>
          <Resume className="max-[480px]:!px-4 bg-white text-page" />
          {/* a phone has room for two; the email is also on the last screen */}
          <CopyEmail className={`max-[480px]:!px-4 bg-white/12 hover:bg-white hover:text-page ${hasResume ? 'max-[520px]:hidden' : ''}`} />
        </div>
      </div>
    </section>
  )
}
