import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heightAt, scale, share } from '../src/guide/height.js'

test('scrolling on only ever brings the plane down, and back only up', () => {
  const line = scale(1440, 900)
  let last = -1
  for (let y = 0; y <= 24000; y += 250) {
    const now = heightAt(share(y, 24000), line)
    assert.ok(now > last)
    last = now
  }
})
test('it starts at the top of its line and lands at the end, on any screen', () => {
  for (const [w, h] of [[1440, 900], [1366, 600], [390, 844], [360, 640]]) {
    const line = scale(w, h)
    assert.equal(heightAt(share(-40, 9000), line), line.from)
    assert.equal(heightAt(share(9100, 9000), line), line.to)
    assert.ok(line.to < h - 90 && line.to - line.from > h * 0.4)
  }
})
