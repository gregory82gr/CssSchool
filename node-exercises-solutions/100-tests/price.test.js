import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingPrice } from './price.js';

// An example: 2 adults at €42 pay €84
test('2 adults pay the full price', () => {
  assert.equal(bookingPrice(42, 2), 84);
});

test('a child pays half', () => {
  assert.equal(bookingPrice(42, 1, 1), 63);
});

test('3 people get no discount', () => {
  assert.equal(bookingPrice(10, 3), 30);
});

test('4 people get 10% off', () => {
  assert.equal(bookingPrice(10, 2, 2), 27);
});

test('the result is rounded to cents', () => {
  assert.equal(bookingPrice(33.33, 4), 119.99);
});
