import { AnimatePresence, motion } from 'motion/react'

/* One title and one sentence. Words of the title rise in, then the sentence follows. */
export default function StepText({ id, title, text, after }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={id} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.16 }} aria-live="polite">
        <h2 id="tour-title" aria-label={title} className="display text-[clamp(3.9rem,min(10.5vw,21svh),11rem)]">
          {title.split(' ').map((w, i) => (
            <span key={i} aria-hidden="true" className="mr-[0.2em] inline-block overflow-hidden pt-[0.06em] align-top">
              <motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.06 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>{w}</motion.span>
            </span>
          ))}
        </h2>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.45 }}>
          <p className="mt-4 max-w-[25em] text-[clamp(1.2rem,1.75vw,1.65rem)] font-medium leading-[1.3]">{text}</p>
          {after && <p className="mt-3 text-soft">{after}</p>}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
