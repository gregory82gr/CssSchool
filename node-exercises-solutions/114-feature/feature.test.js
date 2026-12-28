import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listFerries } from './ferries.js';

const ask = (query) => listFerries(new URLSearchParams(query));
const times = (query) => ask(query).body.map((f) => f.time);

test('1. without maxPrice: as before', () => {
  assert.equal(times('').length, 4);
});

test('2. a ferry that costs exactly maxPrice is in the list', () => {
  assert.deepEqual(times('maxPrice=20'), ['08:00', '13:15', '15:00']);
});

test('3. together with to', () => {
  // 20, not 10: at 10 there is only one ferry, so the test would pass without the filter for to
  assert.deepEqual(times('to=Aegina&maxPrice=20'), ['08:00', '13:15']);
});

test('4. nothing is cheap enough: status 200 and an empty list', () => {
  assert.deepEqual(ask('maxPrice=5'), { status: 200, body: [] });
  assert.deepEqual(ask('maxPrice=0'), { status: 200, body: [] });
});

test('5. empty, negative or not a number: status 400', () => {
  for (const bad of ['', '-1', 'cheap', '20euros']) {
    assert.deepEqual(ask('maxPrice=' + bad), { status: 400, body: { error: 'maxPrice must be a number, 0 or more' } }, `maxPrice=${bad}`);
  }
});
