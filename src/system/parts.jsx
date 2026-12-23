import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from '../lib/store.js'

/* Runs a drawing on every frame while it is on screen, always from the start of its story.
   With reduced motion it draws one telling moment (`still`, in seconds) and stops. */
export function useDraw(active, still, draw) {
  const parts = useRef({})
  const latest = useRef(draw)
  latest.current = draw
  useEffect(() => {
    if (prefersReducedMotion()) return latest.current(still, parts.current)
    if (!active) return latest.current(0, parts.current) // ready to start, not blank
    const start = gsap.ticker.time
    const tick = (time) => latest.current(time - start, parts.current)
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [active, still])
  /* React clears refs just before the ticker stops, so keep the last element */
  return (name) => (el) => { if (el) parts.current[name] = el }
}

export const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]) }
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const RED = '#e3172a'
export const INK = '#f6f1eb'

/* A message on its way. Hidden when there is none. */
export const moveDot = (el, at, fade = 1, fill = RED) => set(el, at ? { cx: at[0], cy: at[1], opacity: fade, fill } : { opacity: 0 })

/* On wide screens the picture sits against the right, next to the drone's line. */
export const fit = (narrow) => (narrow ? 'xMidYMid' : 'xMaxYMid')

export const wire = 'stroke-white/22 [stroke-width:2.5]'
export const box = 'fill-panel stroke-ink [stroke-width:2.5]'

/* Phones shrink the drawing, so words are set larger there. */
export const Label = ({ at: [x, y], narrow, anchor = 'middle', note }) => (
  <text x={x} y={y} textAnchor={anchor} className="fill-ink font-sans font-semibold" fontSize={narrow ? 28 : 23}>{note}</text>
)
