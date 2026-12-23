import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { SETS, frameAt, nearest, order } from '../src/avatar/frames.js'
import { TURN, arrival, facing, newTurn, stepTurn } from '../src/avatar/turn.js'

const hand = (more) => ({ held: false, spin: false, angle: 0, speed: 0, ...more })
const run = (m, h, seconds) => { for (let t = 0; t < seconds; t += 1 / 60) stepTurn(m, h, 1 / 60) }

test('every picture the turn asks for exists', () => {
  for (const { dir, count } of Object.values(SETS)) for (let i = 0; i < count; i++) assert.ok(existsSync(new URL(`../public/turn/${dir}/${String(i).padStart(3, '0')}.webp`, import.meta.url)), `${dir} ${i}`)
})
test('any angle, either way round, lands on a real picture', () => {
  assert.deepEqual([0, TURN, -TURN, TURN / 2, -TURN / 4].map((a) => frameAt(a, 120)), [0, 0, 0, 60, 90])
  for (let a = -20; a < 20; a += 0.37) assert.ok(frameAt(a, 90) >= 0 && frameAt(a, 90) < 90)
})
test('pictures load once each, spread around the circle first', () => {
  for (const n of [90, 120]) assert.deepEqual([...order(n)].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i))
  assert.deepEqual(order(120).slice(0, 3), [0, 8, 16])
})
test('a missing picture is replaced by its closest neighbour, also across the front', () => {
  const f = new Array(10).fill(null)
  f[1] = 'one'; f[5] = 'five'
  assert.deepEqual([nearest(f, 9), nearest(f, 4), nearest(new Array(4).fill(null), 2)], ['one', 'five', null])
})
test('the scroll brings it round once, always the same way, and it ends facing you', () => {
  assert.equal(arrival(0), -TURN)
  assert.ok(Math.abs(arrival(1)) < 1e-9)
  for (let i = 0; i < 20; i++) assert.ok(arrival((i + 1) / 20) > arrival(i / 20))
})
test('it looks at the cursor only once it has arrived', () => {
  assert.equal(facing(0.99, hand()), 0)
  assert.equal(facing(1, hand()), 1)
})
test('spin makes one full turn, and a drag always comes back to the front', () => {
  const [m, h] = [newTurn(), hand({ spin: true })]
  run(m, h, 5)
  assert.ok(Math.abs(h.angle - TURN) < 0.01)
  Object.assign(h, { angle: 2, speed: -8 })
  run(m, h, 8)
  assert.ok(Math.abs(h.angle - Math.round(h.angle / TURN) * TURN) < 0.01)
})
