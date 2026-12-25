import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingPrice } from './price.js';

// An example: 2 adults at €42 pay €84
test('2 adults pay the full price', () => {
  assert.equal(bookingPrice(42, 2), 84);
});

// Your tests here. Write at least three more, so that a mistake in any rule
// of price.js makes one of them fail.
