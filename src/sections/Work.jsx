import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import SplitText from '../components/SplitText.jsx'
import { PROJECTS } from '../projects/index.js'
import ProjectTour from '../tour/ProjectTour.jsx'
import { holdScroll, useGsap } from '../lib/scroll.js'
import { setBusy } from '../guide/autopilot.js'
import Logo from '../ui/Logo.jsx'

const spring = { type: 'spring', stiffness: 260, damping: 32 }

/* Compact, balanced 2x2 grid so every project card feels crisp and scannable instead of oversized. */
const WALL = [
  { place: '', size: 'aspect-[16/10]', drift: 0 },
  { place: '', size: 'aspect-[16/10]', drift: -18 },
  { place: '', size: 'aspect-[16/10]', drift: 0 },
  { place: '', size: 'aspect-[16/10]', drift: -18 },
]

const pill = 'btn !min-h-9 bg-white !px-4 text-[13.5px] text-page transition-colors group-hover:bg-red group-hover:text-white'

/* The picture leans towards the pointer, like a print held in the hand. */
function Card({ project: p, onOpen, hidden, shape }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 220, damping: 22 })
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 220, damping: 22 })
  const move = (e) => {
    if (reduce || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const rest = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <li data-card className={shape.place}>
      <button onClick={onOpen} onPointerMove={move} onPointerLeave={rest} aria-haspopup="dialog" className="group block w-full cursor-pointer text-left [perspective:1100px]">
        <motion.span style={{ rotateX, rotateY, visibility: hidden ? 'hidden' : 'visible' }} data-point={`project-${p.id}`} className={`relative block overflow-hidden rounded-[10px] ${shape.size}`}>
          <span data-zoom className="absolute inset-0">
            <motion.img layoutId={`pic-${p.id}`} transition={spring} src={p.cover} alt="" width={1600} height={1200} loading="lazy" decoding="async" className="size-full object-cover" />
          </span>
          {/* a light that follows the pointer */}
          <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,50%),rgb(255_255_255/.2),transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {p.tag && <span className="absolute left-2.5 top-2.5 rounded-full bg-page/90 px-3 py-1.5 text-[12.5px] font-semibold leading-none text-ink backdrop-blur-sm min-[900px]:left-3.5 min-[900px]:top-3.5">{p.tag}</span>}
          <span className={`${pill} absolute bottom-3 right-3 max-[899px]:hidden`}>See how it works</span>
        </motion.span>
        <span className="display mt-3.5 block text-[clamp(1.85rem,2.8vw,2.75rem)] transition-[color,font-weight] duration-300 [font-weight:850] group-hover:text-red group-hover:[font-weight:400]">{p.Mark && <p.Mark className="mr-[0.22em] inline-block size-[0.82em] align-[-0.03em]" />}{p.name}</span>
        <span className="mt-1 block text-[clamp(0.98rem,1.15vw,1.1rem)] font-medium leading-[1.4] text-pretty">{p.line} <span className="font-normal text-soft">{p.part}</span></span>
        {/* on a phone the picture is too small to share with a button, so the button sits below */}
        <span className="mt-2.5 flex items-center gap-2.5 text-ink/80 min-[900px]:gap-3">
          <span className={`${pill} mr-1 min-[900px]:hidden`}>See how it works</span>
          {p.logos && <><span className="sr-only">Built with {p.stack}.</span>{p.logos.map((l) => <Logo key={l} name={l} className="size-6" />)}</>}
        </span>
      </button>
    </li>
  )
}

export default function Work() {
  const root = useRef()
  const opener = useRef()
  const [open, setOpen] = useState(null)
  useGsap(root, (gsap) => {
    gsap.utils.toArray('[data-card]').forEach((c, i) => {
      const drift = WALL[i % WALL.length].drift
      if (drift && window.innerWidth >= 900) gsap.to(c, { y: drift, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo(c.querySelector('[data-zoom]'), { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 30%', scrub: true } })
      gsap.from(c.querySelector('button > span'), { clipPath: 'inset(14% 0% 0% 0% round 10px)', duration: 0.45, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 99%' } })
    })
  })
  /* Held here, not in the tour: going to the next project swaps one tour for another,
     and the page must stay still in between. */
  useEffect(() => {
    holdScroll(!!open)
    setBusy(!!open)
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [open])
  const at = PROJECTS.findIndex((p) => p.id === open)
  const next = PROJECTS[(at + 1) % PROJECTS.length]
  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="page pb-[clamp(6rem,18svh,11rem)] pt-[clamp(5rem,14svh,9rem)]">
      <SplitText id="work-title" text="Projects" tag="h2" textAlign="left" delay={35} duration={0.9} mask className="display mb-[0.28em] max-[899px]:mb-[0.45em] text-[clamp(3.8rem,12vw,11rem)] pt-[0.06em]" />
      <ul className="grid max-w-[74rem] gap-x-7 gap-y-10 min-[760px]:grid-cols-2 max-[899px]:pr-7 min-[900px]:pr-[5vw]">
        {PROJECTS.map((p, i) => <Card key={p.id} project={p} shape={WALL[i % WALL.length]} hidden={open === p.id} onOpen={(e) => { opener.current = e.currentTarget; setOpen(p.id) }} />)}
      </ul>
      <AnimatePresence onExitComplete={() => opener.current?.focus({ preventScroll: true })}>
        {open && <ProjectTour key={open} project={PROJECTS[at]} next={next} onClose={() => setOpen(null)} onNext={() => setOpen(next.id)} />}
      </AnimatePresence>
    </section>
  )
}
