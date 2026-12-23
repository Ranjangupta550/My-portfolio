import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SYSTEM } from '../content/system.js'
import { prefersReducedMotion } from '../lib/store.js'
import { SCENES } from '../system/index.js'
import { useOnScreen } from '../ui/useOnScreen.js'

const row = 'page grid content-center items-center gap-x-6 gap-y-6 min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]'
const stage = 'min-[900px]:h-[min(64svh,36rem)] min-[900px]:mr-[4.5vw] max-[899px]:mr-8 max-[899px]:h-[46svh]'

function Words({ word, pattern, text, still }) {
  const later = (delay) => (still ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.4 } })
  return (
    <>
      <h3 className="display whitespace-nowrap [overflow-y:clip] pt-[0.06em] text-[min(9.4vw,21svh)] max-[899px]:text-[min(22vw,12svh)]"><motion.span className="block" initial={still ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>{word}</motion.span></h3>
      <motion.p {...later(0.16)} className="mt-3 text-[clamp(1.35rem,2.2vw,2.1rem)] font-semibold leading-[1.25] text-[#ff4355]">{pattern}</motion.p>
      <motion.p {...later(0.26)} className="mt-1 max-w-[15em] text-[clamp(1.35rem,2.2vw,2.1rem)] font-medium leading-[1.25] max-[899px]:min-h-[2.5em]">{text}</motion.p>
    </>
  )
}

/* How I design, one principle per screen: a plain word, the pattern's real name, and a
   small moving picture that shows why it matters. */
export default function System() {
  const [root, , on] = useOnScreen()
  const still = prefersReducedMotion()
  const [step, setStep] = useState(0)
  const [locked, setLocked] = useState(false) // the story starts when the screen holds still, not on the way in
  const [narrow, setNarrow] = useState(() => window.innerWidth < 900)
  useEffect(() => {
    const size = () => setNarrow(window.innerWidth < 900)
    window.addEventListener('resize', size)
    return () => window.removeEventListener('resize', size)
  }, [])
  useEffect(() => {
    if (still) return
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onToggle: (s) => setLocked(s.isActive), onUpdate: (s) => setStep(Math.min(SYSTEM.length - 1, Math.floor(s.progress * SYSTEM.length))) })
    return () => st.kill()
  }, [still, root])
  const title = <h2 id="system-title" className="text-[clamp(1.1rem,1.5vw,1.4rem)] font-semibold text-soft">How I design a system</h2>
  if (still) return (
    <section ref={root} id="system" aria-labelledby="system-title" className="py-28">
      <div className="page mb-10">{title}</div>
      {SYSTEM.map((s) => {
        const Scene = SCENES[s.scene]
        return <div key={s.scene} className={`${row} py-10`}><div><Words {...s} still /></div><div className={stage}><Scene narrow={narrow} /></div></div>
      })}
    </section>
  )
  const now = SYSTEM[step]
  const Scene = SCENES[now.scene]
  return (
    <section ref={root} id="system" aria-labelledby="system-title" className="relative" style={{ height: `${SYSTEM.length * 105}svh` }}>
      <div className={`${row} sticky top-0 h-svh overflow-hidden pb-24 pt-10 max-[899px]:content-start`}>
        <div className="min-[900px]:min-h-[min(48svh,26rem)]">
          {title}
          <AnimatePresence mode="wait">
            <motion.div key={now.scene} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.15 }} className="mt-3"><Words {...now} /></motion.div>
          </AnimatePresence>
        </div>
        {/* always here, so the drone has something to point at while the pictures change */}
        <div data-point="design" className={stage}>
          <AnimatePresence mode="wait">
            <motion.div key={now.scene} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="size-full"><Scene active={on && locked} narrow={narrow} /></motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
