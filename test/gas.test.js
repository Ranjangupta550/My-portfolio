import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ALARM_PPM, PEAK_PPM, gasState } from '../src/projects/gas/safety.js'

test('step 1 detects rising LPG/CNG leak past alarm threshold', () => {
  const start = gasState(1, 0)
  const peak = gasState(1, 3)
  assert.equal(start.leak, false)
  assert.equal(peak.ppm, PEAK_PPM)
  assert.ok(peak.ppm > ALARM_PPM && peak.leak)
  assert.equal(peak.valveClosed, false)
})

test('step 2 closes regulator and runs exhaust to vent gas', () => {
  const s = gasState(2, 2.8)
  assert.equal(s.valveClosed, true)
  assert.equal(s.exhaustOn, true)
  assert.equal(s.powerCut, false)
  assert.ok(s.ppm < PEAK_PPM)
})

test('step 3 cuts off house electrical line for spark safety', () => {
  const s = gasState(3, 1.5)
  assert.equal(s.valveClosed, true)
  assert.equal(s.exhaustOn, true)
  assert.equal(s.powerCut, true)
  assert.equal(s.callActive, false)
})

test('step 4 completes all safety interlocks and sends mobile push + call', () => {
  const s = gasState(4, 1.2)
  assert.equal(s.valveClosed, true)
  assert.equal(s.exhaustOn, true)
  assert.equal(s.powerCut, true)
  assert.equal(s.notifySent, true)
  assert.equal(s.callActive, true)
})
