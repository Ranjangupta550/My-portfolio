/* What happens in each picture, as a pure function of seconds. The drawings only draw it,
   so the rules each pattern promises can be tested. */
const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
/* A visitor may stay for only two seconds, so every story gets to its point at once: the
   clock starts just before it, or the first round runs at double speed. */
const fadeEnds = (t) => Math.min(1, t * 6, (1 - t) * 6)

/* MVVM: 0 is the screen, 1 the logic, 2 the data. A press travels down, the answer comes
   back up, and only then does the number change. Each round uses another screen. */
const PATH = [[0.12, 0, 1], [0.3, 1, 2], [0.56, 2, 1], [0.74, 1, 0]]
export function mvvm(clock) {
  const time = clock < 2.2 ? clock * 2 : clock + 2.2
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
export function services(clock) {
  const time = clock + 0.8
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
export function overlay(clock) {
  const u = ((clock + 1.7) / 6.5) % 1
  return u < 0.5 ? 1 - ease((u - 0.3) / 0.2) : ease((u - 0.85) / 0.15)
}

/* Adapters: two devices are always connected. A third keeps arriving, and talks only once
   it is plugged in. Whatever a device says, the app hears one language (translated). */
export function adapters(time) {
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
