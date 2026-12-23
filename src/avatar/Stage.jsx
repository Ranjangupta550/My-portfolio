import { useEffect, useRef, useState } from 'react'
import { TURN } from './turn.js'

/* What the visitor's hand is doing, and whether the avatar is properly in view yet. */
export function useHand() {
  const hand = useRef({ held: false, spin: false, angle: 0, speed: 0, x: 0, at: 0 })
  const stage = useRef()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect() } }, { threshold: 0.45 })
    if (stage.current) o.observe(stage.current)
    return () => o.disconnect()
  }, [])
  return { hand, seen, stage }
}

/* The part you can grab, plus the button. Whatever is inside does the drawing. */
export default function Stage({ hand, stage, children }) {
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
      <div ref={stage} role="img" aria-label="Avatar of Ranjan, wearing clear glasses and a black hoodie. It turns all the way round." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="size-full cursor-grab touch-pan-y active:cursor-grabbing">{children}</div>
      <button onClick={() => { hand.current.spin = true }} className="btn absolute left-[4.4vw] top-0 !min-h-11 bg-panel/80 !px-4 text-[15px] hover:bg-white hover:text-page">Spin me</button>
    </>
  )
}
