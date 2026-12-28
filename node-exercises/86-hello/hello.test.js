import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('./hello.js', import.meta.url));
const run = (...args) => execFileSync(process.execPath, [file, ...args], { encoding: 'utf8' }).trim();

test('node hello.js Eleni prints "Hello, Eleni!"', () => {
  assert.equal(run('Eleni'), 'Hello, Eleni!');
});

test('it works for any name: node hello.js Nikos', () => {
  assert.equal(run('Nikos'), 'Hello, Nikos!');
});

test('with no name it prints "Hello, world!"', () => {
  assert.equal(run(), 'Hello, world!');
});
