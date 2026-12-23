/* What happens in each picture, as a pure function of seconds. The drawings only draw it,
   so the rules each pattern promises can be tested. */
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
/* Someone scrolling stays for less than a second, so a story makes its point on the way in:
   it runs quickly from `from` to `to` in the first `within` seconds, then goes on calmly. */
const opening = (story, { from, to, within }) => (clock) => story(clock < within ? from + (clock / within) * (to - from) : to + clock - within)
const fadeEnds = (t) => Math.min(1, t * 6, (1 - t) * 6)

/* MVVM: 0 is the screen, 1 the logic, 2 the data. A press travels down, the answer comes
   back up, and only then does the number change. Each round uses another screen. */
const PATH = [[0.12, 0, 1], [0.3, 1, 2], [0.56, 2, 1], [0.74, 1, 0]]
function mvvmStory(time) {
  const round = Math.floor(time / 4.4)
  const u = time / 4.4 - round
  const leg = PATH.find(([start]) => u >= start && u < start + 0.18)
  return {
    kind: round % 3,
    pressed: u > 0.04 && u < 0.13,
    saving: u >= 0.48 && u < 0.56,
    count: 7 + round + (u >= 0.92 ? 1 : 0),
    dot: leg && { from: leg[1], to: leg[2], t: (u - leg[0]) / 0.18 },
  }
}

/* Microservices: one service goes down each round. It gets no messages, the others do. */
export const SERVICES = 6
function servicesStory(time) {
  const round = Math.floor(time / 5)
  const u = time / 5 - round
  const down = u > 0.22 && u < 0.8 ? (round * 2 + Math.floor(round / 3) + 1) % SERVICES : -1
  const dots = Array.from({ length: SERVICES }, (_, i) => {
    if (i === down) return null
    const p = (time / 2 + i * 0.37) % 1
    const back = p >= 0.5
    const t = (p % 0.5) * 2
    return { t: back ? 1 - t : t, back, fade: fadeEnds(t) }
  })
  return { down, dots }
}

/* Overlays: 1 is pulled apart, 0 is folded into one screen. */
function overlayStory(time) {
  const u = (time / 6.5) % 1
  return u < 0.5 ? 1 - ease((u - 0.3) / 0.2) : ease((u - 0.85) / 0.15)
}

/* Adapters: two devices are always connected. A third keeps arriving, and talks only once
   it is plugged in. Whatever a device says, the app hears one language (translated). */
function adaptersStory(time) {
  const round = Math.floor(time / 6)
  const u = time / 6 - round
  const joined = Math.min(ease(u / 0.2), 1 - ease((u - 0.88) / 0.12))
  const dots = [0, 1, 2].map((lane) => {
    if (lane === 2 && (u < 0.22 || u > 0.86)) return null
    const p = lane === 2 ? ((u - 0.22) * 6 / 1.9) % 1 : (time / 1.9 + lane * 0.4) % 1
    const translated = p >= 0.5
    const t = (p % 0.5) * 2
    return { t, translated, fade: fadeEnds(t) }
  })
  return { joined, kind: round % 2, dots }
}

export const mvvm = opening(mvvmStory, { from: 0.1, to: 4.1, within: 0.9 })
export const services = opening(servicesStory, { from: 0.8, to: 1.5, within: 0.4 })
export const overlay = opening(overlayStory, { from: 1.75, to: 3.3, within: 0.7 })
export const adapters = opening(adaptersStory, { from: 0, to: 1.7, within: 0.7 })
