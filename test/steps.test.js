import assert from 'node:assert/strict'
import { test } from 'node:test'
import { edgeBetween, nearestStop, nextStop, pushes, zonesFrom } from '../src/guide/steps.js'

const ZONES = zonesFrom([[0, 1000, 2000], [2002, 3000], [6000, 7000, 8000]])

test('groups that touch become one zone, without the same place twice', () => {
  assert.deepEqual(ZONES, [[0, 1000, 2000, 3000], [6000, 7000, 8000]])
})
test('a push goes to the very next rest, never past it, both ways', () => {
  assert.equal(nextStop(ZONES, 0, true), 1000)
  assert.equal(nextStop(ZONES, 1001, true), 2000)
  assert.equal(nextStop(ZONES, 1400, false), 1000)
  assert.equal(nextStop(ZONES, 0, false), null)
})
test('after the last rest, and between zones, the page scrolls freely', () => {
  assert.equal(nextStop(ZONES, 3000, true), null)
  assert.equal(nextStop(ZONES, 4500, true), null)
})
test('however far a free scroll jumps, it stops at the edge of a zone', () => {
  assert.equal(edgeBetween(ZONES, 4500, 9000), 6000)
  assert.equal(edgeBetween(ZONES, 4500, 5000), null)
  assert.equal(edgeBetween(ZONES, 9000, 100), 8000)
  assert.equal(edgeBetween(ZONES, 3000, 3400), null)
  assert.equal(edgeBetween(ZONES, 8000, 8200), null)
})
test('a page left between two rests goes to the closer one', () => {
  assert.equal(nearestStop(ZONES, 1600), 2000)
  assert.equal(nearestStop(ZONES, 4500), null)
})
test('one trackpad flick is one push, however long it glides on', () => {
  const push = pushes()
  let count = 0
  let size = 90
  for (let t = 0; t < 1500; t += 16) {
    if (push(t, size, count === 0 || t > 1100)) count++
    size = Math.max(1, size * 0.96)
  }
  assert.equal(count, 1)
  assert.ok(push(1700, 6, true) || push(1716, 14, true), 'a new flick after a pause counts')
})
test('each click of a mouse wheel counts, but not while the page is moving', () => {
  const push = pushes()
  assert.equal(push(0, 100, true), true)
  assert.equal(push(50, 100, false), false)
  assert.equal(push(100, 100, true), true)
  assert.equal(push(150, -100, true), true)
})
test('brushing the trackpad does nothing', () => {
  assert.equal(pushes()(0, 2, true), false)
})
