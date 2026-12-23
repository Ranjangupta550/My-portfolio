/* Where the page rests when it is scrolled by hand, and what counts as one push. Plain
   functions, so they can be tested without a browser. See useSteps.js for the rest. */
const NEAR = 3 // closer than this many pixels is the same place

/* groups: lists of resting places. Groups that touch become one zone. Inside a zone the page
   moves from one rest to the next; between zones it scrolls freely. */
export function zonesFrom(groups) {
  const zones = []
  for (const group of groups.map((g) => [...g].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0])) {
    const last = zones.at(-1)
    if (last && group[0] <= last.at(-1) + NEAR) last.push(...group)
    else zones.push(group)
  }
  return zones.map((z) => z.sort((a, b) => a - b).filter((y, i) => !i || y - z[i - 1] > NEAR))
}

const zoneAt = (zones, y) => zones.find((z) => y >= z[0] - NEAR && y <= z.at(-1) + NEAR)

/* The rest after this one, or null when the page may scroll freely from here. */
export function nextStop(zones, y, down) {
  const zone = zoneAt(zones, y)
  if (!zone) return null
  return (down ? zone.find((s) => s > y + NEAR) : zone.findLast((s) => s < y - NEAR)) ?? null
}

/* The edge of a zone that a free scroll would run into, or null. */
export function edgeBetween(zones, from, to) {
  if (to > from) return zones.map((z) => z[0]).find((e) => e > from + NEAR && e <= to) ?? null
  return zones.map((z) => z.at(-1)).findLast((e) => e < from - NEAR && e >= to) ?? null
}

export function nearestStop(zones, y) {
  const zone = zoneAt(zones, y)
  return zone ? zone.reduce((best, s) => (Math.abs(s - y) < Math.abs(best - y) ? s : best)) : null
}

/* One flick of a trackpad sends events for a second after the fingers have left, each a
   little smaller than the one before. Those must not count as more pushes. A real push
   comes after a pause, or is stronger than the last event, or is a steady wheel click. */
export function pushes() {
  let [last, size, armed, sum] = [-Infinity, 0, false, 0]
  return (now, delta, ready) => {
    const big = Math.abs(delta)
    const fresh = now - last > 140 || big > size * 1.4 + 4 || (big >= 40 && big >= size)
    ;[last, size] = [now, big]
    if (!ready) {
      ;[armed, sum] = [false, 0]
      return false
    }
    if (fresh && !armed) [armed, sum] = [true, 0]
    sum += delta
    if (!armed || Math.abs(sum) < 8) return false
    ;[armed, sum] = [false, 0]
    return true
  }
}
