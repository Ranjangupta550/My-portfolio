import { useRef } from 'react'
import { TURN } from './turn.js'

/* What the visitor's hand is doing. */
export const useHand = () => useRef({ held: false, spin: false, angle: 0, speed: 0, x: 0, at: 0 })

/* The part you can grab, plus the button. Whatever is inside does the drawing. */
export default function Stage({ hand, children }) {
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    Object.assign(hand.current, { held: true, speed: 0, x: e.clientX, at: e.timeStamp })
  }
  const move = (e) => {
    const h = hand.current
    if (!h.held) return
    const by = ((e.clientX - h.x) / e.currentTarget.clientWidth) * TURN
    const dt = Math.max(1, e.timeStamp - h.at) / 1000
    h.angle += by
    h.speed = Math.max(-9, Math.min(9, by / dt))
    h.x = e.clientX
    h.at = e.timeStamp
  }
  const up = (e) => {
    const h = hand.current
    if (e.timeStamp - h.at > 80) h.speed = 0
    h.held = false
  }
  return (
    <>
      <div role="img" aria-label="Avatar of Ranjan, wearing clear glasses and a black hoodie. It turns all the way round." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="size-full cursor-grab touch-pan-y active:cursor-grabbing">{children}</div>
      <button onClick={() => { hand.current.spin = true }} className="btn absolute left-[4.4vw] top-0 !min-h-11 bg-panel/80 !px-4 text-[15px] hover:bg-white hover:text-page"><svg viewBox="0 0 20 20" className="mr-1.5 size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16.500 10a6.500 6.500 0 1 1-2-4.700M16.500 2.500v4h-4" /></svg>Spin me</button>
    </>
  )
}
