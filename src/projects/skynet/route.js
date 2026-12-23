/* The land and the route for the Skynet tour. Plain maths, no drawing. */
import { MathUtils } from 'three'

const { smoothstep, clamp } = MathUtils
export const LAND = { width: 19, depth: 13 }
export const PAD = [5.4, 1.5]
export const HILL = [1.1, -0.1]
export const SAFE = 0.75 // how much air there must be between the route and the ground
const CRUISE = 2

const hill = (x, z, [cx, cz], wide, high) => high * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / wide)
export function ground(x, z) {
  const rolling = 0.22 * Math.sin(x * 1.1 + 0.6) * Math.cos(z * 0.9) + 0.13 * Math.sin(x * 2.3 - z * 1.7) + 0.35
  const peaks = hill(x, z, HILL, 1.5, 1.45) + hill(x, z, [-6.6, -3], 5, 2) + hill(x, z, [3.6, -4.9], 4, 2.3) + hill(x, z, [-2.6, 4.8], 3.2, 1.3) + hill(x, z, [8.4, -1.6], 2.6, 1.7)
  /* level the landing spot */
  return (rolling + peaks) * smoothstep(Math.hypot(x - PAD[0], z - PAD[1]), 0.7, 2.1)
}

export const STOPS = [[-5.6, 2.3], [-4, -1.9], [-1.2, -1.5], [1.4, 0.2], [3.4, -1.5], PAD]

/* Sample the route evenly, then work out two heights for every sample: the first plan,
   and the plan after it has been raised where the ground came too close. */
export const SAMPLES = 220
function build() {
  const legs = STOPS.slice(1).map((b, i) => ({ a: STOPS[i], b, length: Math.hypot(b[0] - STOPS[i][0], b[1] - STOPS[i][1]) }))
  const total = legs.reduce((sum, l) => sum + l.length, 0)
  const flat = []
  for (let i = 0; i <= SAMPLES; i++) {
    let d = (i / SAMPLES) * total
    let leg = legs[0]
    for (leg of legs) {
      if (d <= leg.length + 1e-6) break
      d -= leg.length
    }
    const f = clamp(d / leg.length, 0, 1)
    flat.push([leg.a[0] + (leg.b[0] - leg.a[0]) * f, leg.a[1] + (leg.b[1] - leg.a[1]) * f])
  }
  const smooth = (list, by) => list.map((_, i) => {
    let sum = 0
    for (let k = -by; k <= by; k++) sum += list[clamp(i + k, 0, list.length - 1)]
    return sum / (2 * by + 1)
  })
  const xs = smooth(flat.map((p) => p[0]), 4)
  const zs = smooth(flat.map((p) => p[1]), 4)
  const land = xs.map((x, i) => ground(x, zs[i]))
  /* The highest ground nearby, so the climb begins before the hill does. */
  const needed = land.map((_, i) => Math.max(CRUISE, Math.max(...land.slice(Math.max(0, i - 14), i + 15)) + SAFE + 0.35))
  const high = smooth(needed, 9)
  return { xs, zs, land, low: xs.map(() => CRUISE), high, at: STOPS.map((_, i) => legs.slice(0, i).reduce((s, l) => s + l.length, 0) / total) }
}
export const ROUTE = build()

/* Position along the route: t from 0 to 1, raised from 0 (first plan) to 1 (safe plan). */
export function along(t, raised, out) {
  const f = clamp(t, 0, 1) * SAMPLES
  const i = Math.min(SAMPLES - 1, Math.floor(f))
  const mix = (list) => list[i] + (list[i + 1] - list[i]) * (f - i)
  const low = mix(ROUTE.low)
  return out.set(mix(ROUTE.xs), low + (mix(ROUTE.high) - low) * raised, mix(ROUTE.zs))
}
