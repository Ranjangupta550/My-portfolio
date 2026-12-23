import assert from 'node:assert/strict'
import { test } from 'node:test'
import { showing, wrap } from '../src/ui/deck.js'

test('the deck goes on past the last card, both ways', () => {
  assert.deepEqual([-1, 0, 3, 4, 9].map((i) => wrap(i, 4)), [3, 0, 3, 0, 1])
})
test('it never shows the same comment twice at once, for any number of them', () => {
  for (const n of [1, 2, 3, 4, 12, 40]) for (let at = -n; at <= 2 * n; at++) {
    const cards = showing(at, n).map((i) => wrap(i, n))
    assert.equal(new Set(cards).size, cards.length)
    assert.equal(cards[0], wrap(at, n))
  }
})
