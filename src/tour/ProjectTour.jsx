import { Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { pushes } from '../guide/steps.js'
import SceneGuard from '../ui/SceneGuard.jsx'
import Opening from './Opening.jsx'
import PictureStage from './PictureStage.jsx'
import StepText from './StepText.jsx'

/* Plays any project from src/projects as a full-screen tour. Arrow keys, number keys (1..N),
   touch swipes, and the scroll wheel all move steps cleanly. */
export default function ProjectTour({ project, next, onNext, onClose }) {
  const ref = useRef()
  const forward = useRef()
  const touch = useRef(null)
  const [step, setStep] = useState(0) // 0 is the opening screen
  const last = project.steps.length
  const go = (by) => setStep((s) => Math.max(0, Math.min(last, s + by)))

  useEffect(() => {
    ref.current.showModal()
    forward.current.focus()
  }, [])

  useEffect(() => {
    const keys = (e) => {
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key >= '1' && e.key <= String(last)) setStep(Number(e.key))
    }
    /* One flick of the wheel is many events; count it as one step. Someone who keeps turning
       it goes on to the next. */
    const push = pushes()
    let last = -Infinity
    const wheel = (e) => {
      const now = performance.now()
      if (!push(now, e.deltaY, now - last > 550)) return
      last = now
      go(Math.sign(e.deltaY))
    }
    const onTouchStart = (e) => {
      if (e.touches.length === 1) touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
    const onTouchEnd = (e) => {
      if (!touch.current || e.changedTouches.length !== 1) return
      const dx = e.changedTouches[0].clientX - touch.current.x
      const dy = e.changedTouches[0].clientY - touch.current.y
      touch.current = null
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1)
    }
    const el = ref.current
    window.addEventListener('keydown', keys)
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('keydown', keys)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last])

  const { Scene } = project
  const now = project.steps[step - 1]
  return (
    <motion.dialog
      ref={ref}
      aria-labelledby="tour-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      data-lenis-prevent
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-page text-ink"
    >
      {!Scene && (
        <motion.div className="absolute inset-0" initial={false} animate={{ opacity: step ? 1 : 0 }} transition={{ duration: 0.5 }}>
          <PictureStage project={project} focus={now?.focus} />
        </motion.div>
      )}
      {Scene && (
        <motion.div className="absolute inset-0 bg-page" initial={false} animate={{ opacity: step ? 1 : 0 }} transition={{ duration: 0.6 }}>
          <SceneGuard><Suspense fallback={null}><Scene step={step} /></Suspense></SceneGuard>
        </motion.div>
      )}
      <AnimatePresence>
        {now?.photo && (
          <motion.div key={now.photo.src} className="absolute inset-0 bg-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <motion.img src={now.photo.src} alt={now.photo.alt} decoding="async" initial={{ clipPath: 'inset(0% 0% 100% 0% round 14px)' }} animate={{ clipPath: 'inset(0% 0% 0% 0% round 14px)' }} transition={{ duration: 0.8, ease: [0.65, 0, 0.2, 1] }} className="absolute right-[4.4vw] top-24 h-[62svh] w-[min(58vw,56rem)] object-cover object-[50%_35%] max-[899px]:h-[40svh] max-[899px]:w-[91.2vw]" />
          </motion.div>
        )}
      </AnimatePresence>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(13_11_10/.8),transparent_20%),linear-gradient(to_top,var(--color-page)_4%,rgb(13_11_10/.82)_30%,transparent_66%)]" />

      <AnimatePresence>{step === 0 && <Opening key="open" project={project} onStep={setStep} />}</AnimatePresence>

      <div className="page absolute inset-x-0 top-0 flex items-center gap-6 pt-6">
        <ol aria-label={`Step ${step} of ${last}`} className="flex flex-1 gap-1.5">
          {project.steps.map((s, i) => (
            <li key={s.title} className="flex-1">
              <button onClick={() => setStep(i + 1)} aria-label={s.title} aria-current={step === i + 1 ? 'step' : undefined} className="group block w-full cursor-pointer py-4">
                <span className="block h-1 overflow-hidden rounded-full bg-white/25 group-hover:bg-white/45"><span className={`block h-full origin-left bg-red transition-transform duration-500 ${step > i ? 'scale-x-100' : 'scale-x-0'}`} /></span>
              </button>
            </li>
          ))}
        </ol>
        <button onClick={onClose} className="btn min-h-12 bg-black/50 px-5 hover:bg-white hover:text-page">Close</button>
      </div>

      <div className="page pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-x-10 gap-y-6 pb-[clamp(1.4rem,5svh,3.2rem)] max-[899px]:flex-col max-[899px]:items-start">
        {now ? <StepText id={`${project.id}-${step}`} title={now.title} text={now.text} after={step === last ? `Built with ${project.stack}.` : null} /> : <p className="text-soft max-[899px]:text-[15px]"><span className="max-[899px]:hidden">Built with {project.stack}. </span>{project.note && <span className="min-[900px]:block">{project.note}</span>}</p>}
        <div className="pointer-events-auto flex shrink-0 flex-wrap gap-3 max-[520px]:gap-2 max-[520px]:[&>*]:px-4 max-[520px]:[&>*]:text-[15px]">
          {(step === 0 || step === last) && project.link && <a href={project.link.href} target="_blank" rel="noreferrer" className="btn bg-white/15 hover:bg-white hover:text-page">{project.link.label}</a>}
          {step > 0 && <button onClick={() => go(-1)} className="btn bg-white/15 hover:bg-white hover:text-page">Back</button>}
          <button ref={forward} onClick={step === last ? onNext : () => go(1)} className="btn bg-red text-white hover:bg-white hover:text-page">
            {step === 0 ? 'Show me how it works' : step === last ? <>Next<span className="max-[520px]:hidden">: {next.name}</span><span className="min-[521px]:hidden">&nbsp;project</span></> : 'Next'}
          </button>
        </div>
      </div>
    </motion.dialog>
  )
}
