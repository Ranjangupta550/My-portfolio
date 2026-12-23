import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { makeBody, outline } from '../src/avatar/body.js'
import { makeGlasses } from '../src/avatar/glasses.js'
import { makeAvatar } from '../src/avatar/index.js'
import { hairline, makeHair } from '../src/avatar/hair.js'
import { H, W, place } from '../src/avatar/space.js'

const head = JSON.parse(readFileSync(new URL('../public/head.json', import.meta.url)))
const row = outline(() => 255, 40, 40)

test('seen from the front, every point lands on its own pixel of the photo', () => {
  const [scale, drop, camera] = [1.03, -0.02, 2.36] // as in Portrait.jsx
  for (const [x, y] of [[100, 80], [543, 480], [900, 1000]]) for (const z of [-250, 0, 300]) {
    const [px, py, pz] = place(x, y, z).map((q) => q * scale)
    const k = camera / (camera - pz)
    assert.ok(Math.abs(px * k - ((x - W / 2) / H) * scale) < 1e-6)
    assert.ok(Math.abs((py + drop) * k - ((0.5 - y / H) * scale + drop)) < 2e-4)
  }
})
test('every part is made of real numbers and points at real corners', () => {
  for (const part of [head, makeBody(row), makeGlasses(), makeHair(40, 5)]) {
    assert.ok(part.points.length > 300 && part.points.every(Number.isFinite))
    assert.equal(part.faces.length % 3, 0)
    assert.ok(part.faces.every((i) => i >= 0 && i < part.points.length / 3))
  }
})
test('hair has a direction and a normal for every point, and stays on the head', () => {
  const h = makeHair(60, 5)
  assert.deepEqual([h.normals.length, h.flow.length, h.tone.length * 3], [h.points.length, h.points.length, h.points.length])
  for (const i of h.faces) {
    const [x, y] = [h.points[i * 3], h.points[i * 3 + 1]]
    assert.ok(x > 220 && x < 890 && y > -30 && y < 640, `a strand strays to ${x}, ${y}`)
  }
})
test('the hairline is lowest at the nape and highest over the forehead', () => {
  assert.ok(hairline(300) < hairline(120) && hairline(120) < hairline(-60) && hairline(-60) < hairline(-200))
})
test('the avatar is the same on every visit', () => {
  const [a, b] = [makeAvatar(head, row, true), makeAvatar(head, row, true)]
  assert.equal(a.solids.length, 4)
  assert.deepEqual(a.solids[1].attributes.position.array.slice(0, 900), b.solids[1].attributes.position.array.slice(0, 900))
})
