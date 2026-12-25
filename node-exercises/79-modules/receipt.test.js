import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const run = (...args) => {
  const r = spawnSync(process.execPath, [here('./receipt.js'), ...args], { encoding: 'utf8' });
  return (r.stdout.trim() || r.stderr.split('\n').find((l) => /Error/.test(l)) || '').trim();
};

test('prices.js exports money()', async () => {
  const prices = await import('./prices.js');
  assert.equal(typeof prices.money, 'function', 'money is not exported');
  assert.equal(prices.money(5), '€5.00');
});

test('prices.js exports withVat()', async () => {
  const prices = await import('./prices.js');
  assert.equal(typeof prices.withVat, 'function', 'withVat is not exported: add export in front of it');
  assert.equal(Math.round(prices.withVat(100) * 100) / 100, 124);
});

test('receipt.js imports the helpers with import … from \'./prices.js\'', () => {
  const src = readFileSync(here('./receipt.js'), 'utf8');
  assert.doesNotMatch(src, /require\(/, 'receipt.js still uses require()');
  assert.match(src, /import\s*\{[^}]*\}\s*from\s*['"]\.\/prices\.js['"]/, 'write: import { withVat, money } from \'./prices.js\';');
});

test('node receipt.js 10 15 prints "Net €25.00 · with VAT €31.00"', () => {
  assert.equal(run('10', '15'), 'Net €25.00 · with VAT €31.00');
});
