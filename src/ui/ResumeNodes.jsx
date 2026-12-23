import { useState } from 'react'
import { motion } from 'motion/react'

/* The Resume button is a node. Two wires grow out of it, and each ends in a node of its own:
   see it, or download it. Small red messages run along the wires, like in the pictures under
   "How I design a system", and the wire you point at lights up. Nothing is drawn behind them:
   where they open over words, the words step back (see `data-nodes` in Hero and Contact). */
const WIDE = { h: 142, node: 52, gap: 40, widths: [170, 224] }
const NARROW = { h: 122, node: 48, gap: 30, widths: [102, 150] }
const total = (s) => s.widths[0] + s.gap + s.widths[1]

/* Where the graph goes: over the button, but never off the screen or under the plane's line. */
export function placeNodes(button) {
  const screen = document.documentElement.clientWidth
  const narrow = screen < 900
  const s = narrow ? NARROW : WIDE
  const b = button.getBoundingClientRect()
  const middle = b.left + b.width / 2
  const left = Math.max(16, Math.min(middle - total(s) / 2, screen - (narrow ? 42 : 20) - total(s)))
  return { ...s, narrow, w: total(s), root: middle - left, left: left - b.left }
}

const RED = 'group-hover/node:bg-red group-hover/node:text-white [.on-red_&]:group-hover/node:bg-page'
const icon = { viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'size-[1.15rem] shrink-0' }

export default function ResumeNodes({ id, at, download, onRead, onDone }) {
  const [aim, setAim] = useState(-1)
  const { w, h, node, root, widths, narrow } = at
  const ends = [widths[0] / 2, w - widths[1] / 2]
  const wires = ends.map((x) => `M${root} ${h - 5}C${root} ${h - 48} ${x} ${node + 46} ${x} ${node + 6}`)
  const pop = (i) => ({
    initial: { opacity: 0, scale: 0.3, y: 34 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 480, damping: 22, delay: 0.13 + i * 0.07 } },
    exit: { opacity: 0, scale: 0.4, y: 30, transition: { duration: 0.13 } },
  })
  const over = (i) => ({ onPointerEnter: () => setAim(i), onPointerLeave: () => setAim(-1), onFocus: () => setAim(i), onBlur: () => setAim(-1) })
  const face = `btn size-full gap-2.5 whitespace-nowrap !min-h-0 !px-0 bg-ink text-page shadow-[0_12px_30px_-12px_rgb(0_0_0/.8)] [.on-red_&]:bg-white ${RED}`
  return (
    <div id={id} data-nodes className="absolute bottom-full z-10" style={{ width: w, height: h, left: at.left }}>
      <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round">
        {wires.map((d, i) => (
          <g key={i}>
            <motion.path d={d} strokeWidth={aim === i ? 3.5 : 2.2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ pathLength: 0 }} transition={{ duration: 0.24, ease: 'easeOut' }} className={`transition-[stroke,stroke-width] duration-200 ${aim === i ? 'stroke-red [.on-red_&]:stroke-page' : 'stroke-ink/55 [.on-red_&]:stroke-white/80'}`} />
            {/* no message before there is a wire for it */}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.3, duration: 0.05 } }} exit={{ opacity: 0, transition: { duration: 0.05 } }}>
              <circle r="4.5" className="fill-red motion-reduce:hidden [.on-red_&]:fill-page"><animateMotion dur={aim === i ? '0.6s' : '1.5s'} repeatCount="indefinite" path={d} /></circle>
            </motion.g>
            <motion.circle cx={ends[i]} cy={node + 5} r="5" strokeWidth="2.5" initial={{ scale: 0 }} animate={{ scale: 1, transition: { delay: 0.18 + i * 0.07 } }} exit={{ scale: 0 }} className={`fill-page [.on-red_&]:fill-red ${aim === i ? 'stroke-red [.on-red_&]:stroke-page' : 'stroke-ink [.on-red_&]:stroke-white'}`} />
          </g>
        ))}
        <motion.circle cx={root} cy={h - 4} r="5.5" strokeWidth="2.5" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.12 }} className="fill-page stroke-ink [.on-red_&]:fill-red [.on-red_&]:stroke-white" />
      </svg>
      <motion.div {...pop(0)} {...over(0)} className="group/node absolute left-0 top-0 origin-bottom" style={{ width: widths[0], height: node }}>
        <button onClick={onRead} aria-haspopup="dialog" aria-label="See resume" className={face}>
          <svg {...icon}><path d="M1.500 10S4.500 4.500 10 4.500 18.500 10 18.500 10 15.500 15.500 10 15.500 1.500 10 1.500 10z" /><circle cx="10" cy="10" r="2.400" /></svg>
          {narrow ? 'See' : 'See resume'}
        </button>
      </motion.div>
      <motion.div {...pop(1)} {...over(1)} className="group/node absolute right-0 top-0 origin-bottom" style={{ width: widths[1], height: node }}>
        <a href={download} target="_blank" rel="noreferrer" onClick={onDone} aria-label="Download resume" className={face}>
          <svg {...icon}><path d="M10 2.500v9.500M6 8.300l4 4 4-4" className="transition-transform duration-300 group-hover/node:translate-y-[2px]" /><path d="M3.500 16.800h13" /></svg>
          {narrow ? 'Download' : 'Download resume'}
        </a>
      </motion.div>
    </div>
  )
}
