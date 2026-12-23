import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import SplitText from '../components/SplitText.jsx'
import { PROJECTS } from '../projects/index.js'
import ProjectTour from '../tour/ProjectTour.jsx'
import { holdScroll, useGsap } from '../lib/scroll.js'
import { setBusy } from '../guide/autopilot.js'
import Logo from '../ui/Logo.jsx'

const spring = { type: 'spring', stiffness: 260, damping: 32 }

/* An uneven wall of pictures. The first one leads and takes the full width. For each: where
   it hangs, its shape, and how far it drifts from its neighbours while you scroll. */
const WALL = [
  { place: 'min-[900px]:col-span-12', size: 'w-full aspect-[4/3] min-[900px]:aspect-[2/1] min-[900px]:max-h-[min(72svh,calc(100svh-17rem))]', big: true, drift: 0 },
  { place: 'min-[900px]:col-span-5 min-[900px]:pt-[4vw]', size: 'aspect-[4/3]', drift: -50 },
  { place: 'min-[900px]:col-span-7', size: 'aspect-[4/3]', drift: 0 },
  { place: 'min-[900px]:col-span-7', size: 'aspect-[4/3]', drift: 0 },
  { place: 'min-[900px]:col-span-5 min-[900px]:pt-[6vw]', size: 'aspect-[4/3]', drift: -60 },
]

const pill = 'btn min-h-11 bg-white px-5 text-[15px] text-page transition-colors group-hover:bg-red group-hover:text-white'

/* The picture leans towards the pointer, like a print held in the hand. */
function Card({ project: p, onOpen, hidden, shape }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 220, damping: 22 })
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 220, damping: 22 })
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
          <span data-zoom className="absolute inset-0"><motion.img layoutId={`pic-${p.id}`} transition={spring} src={p.cover} alt="" className={`size-full object-cover ${shape.big ? 'min-[900px]:[@media(max-height:720px)]:object-[50%_70%]' : ''}`} /></span>
          {/* a light that follows the pointer */}
          <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,50%),rgb(255_255_255/.2),transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {p.tag && <span className="absolute left-2 top-2 rounded-full bg-page px-3 py-1.5 text-[13.5px] min-[900px]:px-3.5 min-[900px]:py-2 min-[900px]:text-[15px] font-semibold leading-none text-ink min-[900px]:left-4 min-[900px]:top-4">{p.tag}</span>}
          <span className={`${pill} absolute bottom-4 right-4 max-[899px]:hidden`}>See how it works</span>
        </motion.span>
        <span className={`display mt-5 block ${shape.big ? 'text-[clamp(2.4rem,6vw,6.5rem)]' : 'text-[clamp(2.4rem,3.7vw,4rem)]'} transition-[color,font-weight] duration-300 [font-weight:850] group-hover:text-red group-hover:[font-weight:400]`}>{p.name}</span>
        <span className="mt-1.5 block text-[clamp(1.05rem,1.3vw,1.25rem)] font-medium text-pretty">{p.line} <span className="font-normal text-soft">{p.part}</span></span>
        {/* on a phone the picture is too small to share with a button, so the button sits below */}
        <span className="mt-3.5 flex items-center gap-2.5 text-ink/80 min-[900px]:gap-3.5">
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
      gsap.fromTo(c.querySelector('[data-zoom]'), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 25%', scrub: true } })
      gsap.from(c.querySelector('button > span'), { clipPath: 'inset(45% 0% 0% 0% round 10px)', duration: 0.7, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 97%' } })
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
      <h2 id="work-title" className="display mb-[0.22em] max-[899px]:mb-[0.5em] text-[clamp(5rem,19vw,21rem)]"><SplitText text="Projects" tag="span" textAlign="left" delay={35} duration={0.9} mask className="pt-[0.06em]" /></h2>
      <ul className="grid gap-x-5 gap-y-12 min-[900px]:grid-cols-12 max-[899px]:pr-7 min-[900px]:pr-[5vw]">
        {PROJECTS.map((p, i) => <Card key={p.id} project={p} shape={WALL[i % WALL.length]} hidden={open === p.id} onOpen={(e) => { opener.current = e.currentTarget; setOpen(p.id) }} />)}
      </ul>
      <AnimatePresence onExitComplete={() => opener.current?.focus({ preventScroll: true })}>
        {open && <ProjectTour key={open} project={PROJECTS[at]} next={next} onClose={() => setOpen(null)} onNext={() => setOpen(next.id)} />}
      </AnimatePresence>
    </section>
  )
}
