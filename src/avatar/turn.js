/* How the avatar turns. Two turns are added together: the scroll brings it round once as it
   arrives, and the visitor's hand can turn it at any moment: a full turn on "Spin me", and
   after a drag it glides on, then comes back. Angles are in radians, 0 is the front. */
export const TURN = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
export const damp = (from, to, speed, dt) => to + (from - to) * Math.exp(-speed * dt)
const front = (angle) => Math.round(angle / TURN) * TURN

/* arrived: 0 when the section comes into view, 1 when the avatar must be facing you */
export const arrival = (arrived) => -TURN * (1 - arrived) ** 2.3

export const newTurn = () => ({ turn: 1, from: 0 })

/* the visitor's part of the turn */
export function stepTurn(m, h, dt) {
  if (h.held) {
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
export const facing = (arrived, h) => (arrived < 1 ? 0 : clamp(1 - Math.abs(h.angle - front(h.angle)) * 1.4, 0, 1))
