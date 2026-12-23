import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEEP, WIDE, dirt, route, seenAt } from '../src/projects/vaayu/air.js'

test('the drone never jumps, and stays over the area', () => {
  for (let i = 1; i <= 2000; i++) {
    const [a, b] = [route((i - 1) / 2000), route(i / 2000)]
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.06, `jump at ${i}`)
    assert.ok(Math.abs(b.x) <= WIDE / 2 && Math.abs(b.z) <= DEEP / 2)
    assert.ok(Math.abs(Math.hypot(b.dx, b.dz) - 1) < 1e-6)
  }
})
test('every place gets measured, the start before the end', () => {
  for (let x = -7; x <= 7; x += 1) for (let z = -4; z <= 4; z += 1) assert.ok(seenAt(x, z) >= 0 && seenAt(x, z) <= 1)
  const [first, last] = [route(0.02), route(0.98)]
  assert.ok(seenAt(first.x, first.z) < 0.1 && seenAt(last.x, last.z) > 0.9)
})
test('the dirtiest air is at the big peak', () => {
  assert.ok(dirt(2.6, -0.9) > 1 && dirt(-3.6, 1.3) > 0.5 && dirt(7, 4) < 0.06)
})
