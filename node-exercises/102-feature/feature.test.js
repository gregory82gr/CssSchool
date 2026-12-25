import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listFerries } from './ferries.js';

const ask = (query) => listFerries(new URLSearchParams(query));
const times = (query) => ask(query).body.map((f) => f.time);

// Write your tests here, one or more for each point of SPEC.md.
// For example:  assert.deepEqual(times('maxPrice=10'), ['08:00']);
