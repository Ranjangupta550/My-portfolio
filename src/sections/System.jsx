import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SYSTEM } from '../content/system.js'
import { GUIDE } from '../content/guide.js'
import { placeOf } from '../guide/autopilot.js'
import { onHeading } from '../guide/heading.js'
import { prefersReducedMotion } from '../lib/store.js'
import { SCENES } from '../system/index.js'
import { useOnScreen } from '../ui/useOnScreen.js'

const row = 'page grid content-center items-center gap-x-6 gap-y-6 min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]'
const stage = 'min-[900px]:h-[min(64svh,36rem)] min-[900px]:mr-[4.5vw] max-[899px]:mr-8 max-[899px]:h-[46svh]'

function Words({ word, pattern, text, still }) {
  const later = (delay) => (still ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.3 } })
  return (
    <>
      <h3 className="display whitespace-nowrap [overflow-y:clip] pt-[0.06em] text-[min(9.4vw,21svh)] max-[899px]:text-[min(22vw,12svh)]"><motion.span className="block" initial={still ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>{word}</motion.span></h3>
      <motion.p {...later(0.08)} className="mt-3 text-[clamp(1.35rem,2.2vw,2.1rem)] font-semibold leading-[1.25] text-[#ff4355]">{pattern}</motion.p>
      <motion.p {...later(0.14)} className="mt-1 max-w-[15em] text-[clamp(1.35rem,2.2vw,2.1rem)] font-medium leading-[1.25] max-[899px]:min-h-[2.5em]">{text}</motion.p>
    </>
  )
}

/* The last one is gone within a tenth of a second, in the direction of the scroll, and the
   next is already coming from the other side: no pause, and never two texts on each other. */
const pass = {
  enter: (way) => ({ opacity: 0, y: way * 70 }),
  here: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1], opacity: { delay: 0.08, duration: 0.14 } } },
  leave: (way) => ({ opacity: 0, y: way * -70, transition: { duration: 0.1, ease: 'linear' } }),
}

/* How I design, one principle per screen: a plain word, the pattern's real name, and a
   small moving picture that shows why it matters. */
export default function System() {
  const [root, , on] = useOnScreen()
  const still = prefersReducedMotion()
  const [{ step, way }, setPlace] = useState({ step: 0, way: 1 })
  const [near, setNear] = useState(false) // most of it is on the screen: the story may begin
  const [narrow, setNarrow] = useState(() => window.innerWidth < 900)
  useEffect(() => {
    const size = () => setNarrow(window.innerWidth < 900)
    window.addEventListener('resize', size)
    return () => window.removeEventListener('resize', size)
  }, [])
  useEffect(() => {
    if (still) return
    const show = (step) => setPlace((p) => (p.step === step ? p : { step, way: Math.sign(step - p.step) }))
    /* Heading for one of these: show it now. Otherwise, with the scrollbar or a link, it
       follows the scroll. */
    const rests = GUIDE.filter((s) => s.stop === 'system')
    let [aim, until] = [-1, 0]
    const off = onHeading((y) => {
      aim = rests.findIndex((s) => Math.abs(placeOf(s) - y) < 4)
      until = performance.now() + 1600
      if (aim >= 0) show(aim)
    })
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress }) => {
      const here = Math.min(SYSTEM.length - 1, Math.floor(progress * SYSTEM.length))
      if (here === aim || performance.now() > until) aim = -1
      if (aim < 0) show(here)
    } })
    const seen = ScrollTrigger.create({ trigger: root.current, start: 'top 35%', end: 'bottom 65%', onToggle: (s) => setNear(s.isActive) })
    return () => {
      off()
      st.kill()
      seen.kill()
    }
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
          <div className="mt-3 grid">
            <AnimatePresence initial={false} custom={way}>
              <motion.div key={now.scene} custom={way} variants={pass} initial="enter" animate="here" exit="leave" className="[grid-area:1/1]"><Words {...now} /></motion.div>
            </AnimatePresence>
          </div>
        </div>
        {/* always here, so the drone has something to point at while the pictures change */}
        <div data-point="design" className={`relative ${stage}`}>
          <AnimatePresence initial={false} custom={way}>
            <motion.div key={now.scene} custom={way} variants={pass} initial="enter" animate="here" exit="leave" className="absolute inset-0"><Scene active={on && near} narrow={narrow} /></motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
