import { AnimatePresence, motion } from 'motion/react'
import { prefersReducedMotion } from '../lib/store.js'
import { showing, wrap } from './deck.js'

/* A stack of cards. Swipe the top one away, either side, and the next is already there.
   It takes the same space for four cards or forty.

   at      which card is on top (see deck.js)
   way     1 when the last move was forwards, -1 when it was back
   side    where the last card went: -1 to the left, 1 to the right
   onMove  called with (1, side) when the visitor swipes the top card away */
const under = (d) => ({ x: 0, y: d * -17, scale: 1 - d * 0.05, rotate: d * 1.1, opacity: 1, zIndex: 10 - d })
const SPRING = { type: 'spring', stiffness: 260, damping: 26 }
const FAR = 90 // pixels of swipe that count as "next"

const gone = (side) => ({ x: `${side * 115}%`, rotate: side * 12, opacity: 0, zIndex: 20 })

const moves = {
  enter: ({ way, side }) => (way > 0 ? { ...under(3), opacity: 0 } : { ...under(0), ...gone(side) }),
  /* forwards the top card is thrown off; backwards the lowest one just disappears */
  leave: ({ way, side }) => (way > 0 ? gone(side) : { ...under(3), opacity: 0 }),
}

export default function Deck({ at, way, side, onMove, items, render, className = '' }) {
  const still = prefersReducedMotion()
  const last = { way, side }
  return (
    <div className={`relative ${className}`}>
      <AnimatePresence initial={false} custom={last}>
        {showing(at, items.length).map((n) => {
          const d = n - at
          return (
            <motion.div
              key={n}
              custom={last}
              variants={moves}
              initial="enter"
              animate={under(d)}
              exit="leave"
              transition={still ? { duration: 0 } : SPRING}
              drag={d === 0 && items.length > 1 ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.7}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, { offset, velocity }) => { if (Math.abs(offset.x) > FAR || Math.abs(velocity.x) > 500) onMove(1, Math.sign(offset.x || velocity.x)) }}
              inert={d > 0}
              className={`absolute inset-0 origin-top ${d === 0 ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
              {render(items[wrap(n, items.length)])}
              {/* the lower a card lies, the less light it gets */}
              <motion.span aria-hidden="true" initial={false} animate={{ opacity: d * 0.34 }} className="pointer-events-none absolute inset-0 rounded-[24px] bg-page" />
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
