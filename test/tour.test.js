import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildSuffixSeconds, formatTourTime, remainingFromStep } from '../src/guide/timing.js'

const SAMPLE = [
  { fly: 2, hold: 2 },
  { fly: 1.5, hold: 2.5 },
  { fly: 2, hold: 0 },
]

test('formats seconds as m:ss cleanly without negative values', () => {
  assert.equal(formatTourTime(-2), '0:00')
  assert.equal(formatTourTime(0), '0:00')
  assert.equal(formatTourTime(9.2), '0:10')
  assert.equal(formatTourTime(65), '1:05')
  assert.equal(formatTourTime(126), '2:06')
})

test('remaining tour time decreases monotonically from hero through the last stop', () => {
  const suffix = buildSuffixSeconds(SAMPLE)
  const fromHero = remainingFromStep(SAMPLE, -1, suffix)
  const fromFirst = remainingFromStep(SAMPLE, 0, suffix)
  const fromMid = remainingFromStep(SAMPLE, 1, suffix)
  const fromEnd = remainingFromStep(SAMPLE, 2, suffix)
  assert.ok(fromHero > fromFirst && fromFirst > fromMid && fromMid > fromEnd)
  assert.equal(fromFirst, 6)
  assert.equal(fromMid, 2)
  assert.equal(fromEnd, 0)
})
