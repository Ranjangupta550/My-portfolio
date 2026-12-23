import { GUIDE } from '../content/guide.js'
import { placeOf } from './autopilot.js'

/* Where the plane waits on its line, as a share of the window height. */
const HEIGHTS = { high: 0.13, low: 0.8 }

/* One clean line for the whole site: straight down the empty right margin, where it never
   crosses words or pictures, then a single turn to the landing spot at the end. */
export function buildRoute() {
  const [w, h] = [window.innerWidth, window.innerHeight]
  const narrow = w < 900
  const x = narrow ? w - 16 : Math.min(w * 0.957, document.documentElement.clientWidth - Math.min(144, Math.max(87, w * 0.09)) / 2 - 6)
  const top = h * 1.02
  const stops = GUIDE.map((s) => ({ scroll: placeOf(s), y: placeOf(s) + h * (HEIGHTS[s.spot] ?? 0.8) }))
  const end = stops.at(-1)
  const [endX, endY] = [w * (narrow ? 0.74 : 0.76), end.scroll + h * (narrow ? 0.47 : 0.6)]
  const r = 60
  const d = `M${x} ${top}V${endY - r}Q${x} ${endY} ${x - r} ${endY}H${endX}`
  return { d, x, top, stops, w, h }
}

/* How far along the line the plane is, for a scroll position. */
export function lengthAt(scroll, { stops, top }, total) {
  const at = (i) => (i === stops.length - 1 ? total : stops[i].y - top)
  if (scroll <= stops[0].scroll) return at(0) - (stops[0].scroll - scroll)
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]]
    if (scroll <= b.scroll) return at(i - 1) + (at(i) - at(i - 1)) * ((scroll - a.scroll) / Math.max(1, b.scroll - a.scroll))
  }
  return total
}
