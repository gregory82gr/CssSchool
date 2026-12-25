// Do not change this file. It checks YOUR tests in price.test.js:
// it gives them three broken versions of price.js, and each one must make them fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
// The inner test run must not report to this one
const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;
const real = `export function bookingPrice(price, adults, children = 0) {
  let total = price * adults + (price / 2) * children;
  if (adults + children >= 4) total = total * 0.9;
  return Math.round(total * 100) / 100;
}`;

function runMyTests(code) {
  const dir = mkdtempSync(join(tmpdir(), 'my-tests-'));
  try {
    cpSync(join(here, 'price.test.js'), join(dir, 'price.test.js'));
    writeFileSync(join(dir, 'package.json'), '{ "type": "module" }');
    writeFileSync(join(dir, 'price.js'), code);
    return spawnSync(process.execPath, ['--test', 'price.test.js'], { cwd: dir, encoding: 'utf8', env }).status;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('your tests pass with the real price.js', () => {
  assert.equal(runMyTests(real), 0, 'Your tests fail with the correct price.js: check the expected values.');
});

test('your tests catch it when children pay the full price', () => {
  assert.notEqual(runMyTests(real.replace('(price / 2) * children', 'price * children')), 0, 'Add a test with children.');
});

test('your tests catch it when the discount starts at 3 people instead of 4', () => {
  assert.notEqual(runMyTests(real.replace('>= 4', '>= 3')), 0, 'Add a test with exactly 3 people: no discount.');
});

test('your tests catch it when there is no discount at all', () => {
  assert.notEqual(runMyTests(real.replace('total = total * 0.9', 'total = total * 1')), 0, 'Add a test with 4 or more people: 10% off.');
});
