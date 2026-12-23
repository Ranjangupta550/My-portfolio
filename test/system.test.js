import test from 'node:test'
import assert from 'node:assert/strict'
import { adapters, mvvm, overlay, services } from '../src/system/stories.js'

const times = Array.from({ length: 1200 }, (_, i) => i * 0.05)

test('MVVM: the screen never talks to the data directly', () => {
  for (const t of times) { const d = mvvm(t).dot; if (d) assert.equal(Math.abs(d.from - d.to), 1) }
})
test('MVVM: changing the screen never changes the number', () => {
  for (let i = 1; i < times.length; i++) {
    const [a, b] = [mvvm(times[i - 1]), mvvm(times[i])]
    if (a.kind !== b.kind) assert.equal(a.count, b.count)
  }
})
test('microservices: when one is down, only that one goes quiet', () => {
  const downs = new Set()
  for (const t of times) {
    const { down, dots } = services(t)
    if (down >= 0) downs.add(down)
    dots.forEach((d, i) => assert.equal(d === null, i === down))
  }
  assert.equal(downs.size, 6)
})
test('overlays: the layers come fully apart and fold fully together', () => {
  const all = times.map(overlay)
  assert.ok(Math.max(...all) === 1 && Math.min(...all) === 0)
})
test('adapters: a new device only talks once it is plugged in', () => {
  for (const t of times) { const s = adapters(t); if (s.dots[2]) assert.ok(s.joined > 0.98) }
})
