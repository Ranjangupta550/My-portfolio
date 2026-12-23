/* The little world Vaayu flies over: how dirty the air is at each place, the route
   that covers all of it, and live readings sent to the GCS. Plain functions, so they can be tested. */
export const WIDE = 15
export const DEEP = 9
export const HEIGHT = 2.9 // how high the drone flies
export const GCS = [-6.3, 0.28, 3.6] // ground control station receiver at the edge of the zone
const PASSES = 5
const LANE = 1.7

const bump = (x, z, cx, cz, size) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / size)
export const dirt = (x, z) => 1.0 * bump(x, z, 2.6, -0.9, 2.6) + 0.52 * bump(x, z, -3.6, 1.3, 1.9) + 0.05

/* Up and down the area like a lawnmower, with round turns. f goes from 0 to 1. */
const turn = (Math.PI * LANE) / 2
const LENGTH = PASSES * WIDE * 0.86 + (PASSES - 1) * turn
export function route(f) {
  const half = (WIDE * 0.86) / 2
  let left = Math.min(1, Math.max(0, f)) * LENGTH
  for (let i = 0; i < PASSES; i++) {
    const way = i % 2 ? -1 : 1
    const z = (i - (PASSES - 1) / 2) * LANE
    if (left <= half * 2 || i === PASSES - 1) return { x: way * (Math.min(left, half * 2) - half), z, dx: way, dz: 0 }
    left -= half * 2
    if (left <= turn) {
      const a = (left / turn) * Math.PI
      return { x: way * (half + Math.sin(a) * (LANE / 2)), z: z + (1 - Math.cos(a)) * (LANE / 2), dx: way * Math.cos(a), dz: Math.sin(a) }
    }
    left -= turn
  }
}
/* When the drone first comes close enough to measure this place, 0 to 1. */
const PATH = Array.from({ length: 361 }, (_, i) => ({ f: i / 360, ...route(i / 360) }))
export function seenAt(x, z) {
  let best = Infinity
  let when = 1
  for (const p of PATH) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d < best) [best, when] = [d, p.f]
  }
  return when
}

/* Simulated AQI and packet counter sent from the aircraft to the GCS along progress f. */
export function telemetryAt(f) {
  const p = route(f)
  const level = dirt(p.x, p.z)
  return {
    aqi: Math.round(62 + level * 290),
    packets: Math.max(1, Math.round(Math.min(1, Math.max(0, f)) * 240)),
  }
}
