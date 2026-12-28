// The tests that were here before the feature. Do not change this file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listFerries, ferries } from './ferries.js';

const ask = (query) => listFerries(new URLSearchParams(query));

test('without a query: all ferries', () => {
  assert.deepEqual(ask(''), { status: 200, body: ferries });
});

test('to: only the ferries to that island, in any case', () => {
  assert.deepEqual(ask('to=aegina').body.map((f) => f.time), ['08:00', '13:15']);
});
