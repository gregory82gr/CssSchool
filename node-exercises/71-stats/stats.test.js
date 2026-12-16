import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('./stats.js', import.meta.url));
const run = (...args) => {
  const r = spawnSync(process.execPath, [file, ...args], { encoding: 'utf8' });
  return { out: r.stdout.trim(), code: r.status };
};

test('node stats.js 4 8 15 prints "3 numbers · total 27 · average 9"', () => {
  assert.equal(run('4', '8', '15').out, '3 numbers · total 27 · average 9');
});

test('node stats.js 10 20 prints "2 numbers · total 30 · average 15"', () => {
  assert.equal(run('10', '20').out, '2 numbers · total 30 · average 15');
});

test('with no numbers it explains how to use it', () => {
  assert.equal(run().out, 'Give me some numbers, like: node stats.js 4 8 15');
});

test('with no numbers the exit code is 1', () => {
  assert.equal(run().code, 1);
});

test('with numbers the exit code is 0', () => {
  assert.equal(run('1', '2').code, 0);
});
