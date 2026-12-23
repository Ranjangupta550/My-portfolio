/* How the avatar turns: one full turn to arrive, a full turn on "Spin me", and after a
   drag it glides on, then comes back to face you. Angles are in radians, 0 is the front. */
export const TURN = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
export const damp = (from, to, speed, dt) => to + (from - to) * Math.exp(-speed * dt)
const front = (angle) => Math.round(angle / TURN) * TURN

export const newTurn = (still) => ({ intro: still ? 1 : 0, turn: 1, from: 0 })

export function stepTurn(m, h, dt, seen) {
  if (m.intro < 1 && !seen) h.angle = -TURN
  else if (m.intro < 1) {
    m.intro = h.held ? 1 : Math.min(1, m.intro + dt / 3.4)
    h.angle = h.held ? h.angle : -TURN * (1 - m.intro) ** 2.3
  } else if (h.held) {
    m.turn = 1
    h.spin = false
  } else if (h.spin) {
    h.spin = false
    m.from = h.angle
    m.turn = 0
  } else if (m.turn < 1) {
    m.turn = Math.min(1, m.turn + dt / 4)
    h.angle = m.from + TURN * ease(m.turn)
  } else {
    h.angle += h.speed * dt
    h.speed = damp(h.speed, 0, 3, dt)
    if (Math.abs(h.speed) < 1.2) h.angle = damp(h.angle, front(h.angle), 2.6, dt)
  }
}

/* 1 while it faces you, 0 once it has turned away. It only looks at you from the front. */
export const facing = (m, h) => (m.intro < 1 ? 0 : clamp(1 - Math.abs(h.angle - front(h.angle)) * 1.4, 0, 1))
