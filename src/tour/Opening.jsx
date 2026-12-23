import { motion } from 'motion/react'

const rise = (delay) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] } })

/* The first screen of every project. The whole picture on one side; on the other what it
   is, what I did, and the steps you are about to see. */
export default function Opening({ project: p, onStep }) {
  return (
    <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="page absolute inset-x-0 bottom-[clamp(5.5rem,13svh,8rem)] top-20 grid items-center gap-x-[5vw] gap-y-6 overflow-y-auto pb-4 pt-4 max-[899px]:pb-1 max-[899px]:pt-2 min-[900px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] max-[899px]:content-start">
      <div className="min-[900px]:order-2">
        <motion.img layoutId={`pic-${p.id}`} src={p.cover} alt="" width={1600} height={1200} decoding="async" transition={{ type: 'spring', stiffness: 220, damping: 30 }} className="aspect-[4/3] max-h-[min(66svh,calc(100svh-15rem))] w-full rounded-[14px] object-cover max-[899px]:aspect-[9/5] max-[899px]:object-[50%_30%]" />
      </div>
      <div>
        <h2 id="tour-title" aria-label={p.name} className={`display ${p.name.includes(' ') || p.Mark ? 'text-[clamp(3.2rem,min(6.9vw,14svh),7.4rem)]' : 'text-[clamp(3.6rem,min(8.6vw,19svh),9rem)]'}`}>
          {p.Mark && <motion.span aria-hidden="true" className="mr-[0.16em] inline-block align-top" initial={{ opacity: 0, rotate: -180, scale: 0.4 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}><p.Mark className="mt-[0.09em] size-[0.72em]" /></motion.span>}
          {p.name.split(' ').map((w, i) => (
            <span key={w} aria-hidden="true" className="mr-[0.2em] inline-block overflow-hidden pt-[0.06em] align-top"><motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>{w}</motion.span></span>
          ))}
        </h2>
        {p.tag && <motion.p {...rise(0.2)} className="mt-4 w-fit rounded-full bg-red px-3.5 py-2 text-[15px] font-semibold leading-none text-white">{p.tag}</motion.p>}
        <motion.p {...rise(0.25)} className="mt-4 text-[clamp(1.2rem,1.75vw,1.65rem)] font-medium leading-[1.3] text-pretty">{p.line} <span className="text-soft">{p.part}</span></motion.p>
        <ol className="mt-[clamp(1rem,4svh,2.4rem)] max-[899px]:grid max-[899px]:grid-cols-2 max-[899px]:gap-x-3 [@media(max-height:720px)]:grid [@media(max-height:720px)]:grid-cols-2 [@media(max-height:720px)]:gap-x-6">
          {p.steps.map((s, i) => (
            <motion.li key={s.title} {...rise(0.34 + i * 0.06)}>
              <button onClick={() => onStep(i + 1)} className="group flex w-full cursor-pointer items-baseline gap-4 max-[899px]:gap-1 border-t border-white/15 py-[clamp(0.45rem,1.3svh,0.8rem)] text-left text-[clamp(1.05rem,1.4vw,1.3rem)] font-semibold transition-colors hover:text-red">
                <span className="w-5 shrink-0 text-red max-[899px]:w-4">{i + 1}</span>{s.title}
              </button>
            </motion.li>
          ))}
        </ol>
      </div>
    </motion.div>
  )
}
