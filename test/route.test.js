import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ROUTE, SAFE, ground, PAD, STOPS } from '../src/projects/skynet/route.js'

const gaps = (heights) => heights.map((h, i) => h - ROUTE.land[i])
test('the first plan comes too close to the ground', () => assert.ok(Math.min(...gaps(ROUTE.low)) < SAFE))
test('the raised plan is safe everywhere', () => assert.ok(Math.min(...gaps(ROUTE.high)) >= SAFE))
test('raising the route never lowers it', () => ROUTE.high.forEach((h, i) => assert.ok(h >= ROUTE.low[i] - 1e-9)))
test('the landing spot is level', () => assert.ok(Math.abs(ground(PAD[0] + 0.4, PAD[1]) - ground(...PAD)) < 0.01))
test('every stop has a place on the route', () => assert.equal(ROUTE.at.length, STOPS.length))
