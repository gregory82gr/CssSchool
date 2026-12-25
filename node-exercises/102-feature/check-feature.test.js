// Do not change this file. It checks ferries.js against SPEC.md,
// and it tries YOUR tests in feature.test.js on broken versions of the feature.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { listFerries, ferries } from './ferries.js';

const here = import.meta.dirname;
const ask = (query) => listFerries(new URLSearchParams(query));
const times = (query) => {
  const { status, body } = ask(query);
  assert.equal(status, 200, `?${query} should give status 200`);
  return body.map((f) => f.time);
};
const error = { status: 400, body: { error: 'maxPrice must be a number, 0 or more' } };

test('spec 1: without maxPrice, as before', () => {
  assert.deepEqual(ask(''), { status: 200, body: ferries });
  assert.equal(ferries.length, 4, 'Do not change the data');
});
test('spec 2: maxPrice itself is included', () => {
  assert.deepEqual(times('maxPrice=20'), ['08:00', '13:15', '15:00']);
  assert.deepEqual(times('maxPrice=19.5'), ['08:00', '13:15']);
});
test('spec 3: together with to', () => {
  assert.deepEqual(times('to=Aegina&maxPrice=20'), ['08:00', '13:15']);
});
test('spec 4: nothing is cheap enough', () => {
  assert.deepEqual(times('maxPrice=5'), []);
  assert.deepEqual(times('maxPrice=0'), []);
});
test('spec 5: a wrong maxPrice gives status 400', () => {
  for (const bad of ['', '%20', '-1', 'cheap', '20euros']) assert.deepEqual(ask('maxPrice=' + bad), error, `?maxPrice=${bad}`);
});

/* ---------- your tests ---------- */
// The inner test run must not report to this one
const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;
const real = `export const ferries = ${JSON.stringify(ferries)};
export function listFerries(query) {
  const to = query.get('to'), text = query.get('maxPrice');
  let found = ferries;
  if (to) found = found.filter((f) => f.to.toLowerCase() === to.toLowerCase());
  if (text === null) return { status: 200, body: found };
  const max = text.trim() === '' ? NaN : Number(text);
  if (Number.isNaN(max) || max < 0) return { status: 400, body: { error: 'maxPrice must be a number, 0 or more' } };
  found = found.filter((f) => f.price <= max);
  return { status: 200, body: found };
}`;
function runMyTests(code) {
  const dir = mkdtempSync(join(tmpdir(), 'my-tests-'));
  try {
    cpSync(join(here, 'feature.test.js'), join(dir, 'feature.test.js'));
    writeFileSync(join(dir, 'package.json'), '{ "type": "module" }');
    writeFileSync(join(dir, 'ferries.js'), code);
    return spawnSync(process.execPath, ['--test', 'feature.test.js'], { cwd: dir, encoding: 'utf8', env }).status;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const broken = (from, to) => {
  assert.ok(real.includes(from));
  return real.replace(from, to);
};

test('your tests: there are some, and they pass with a correct ferries.js', () => {
  assert.match(readFileSync(join(here, 'feature.test.js'), 'utf8'), /^\s*(test|it)\(/m, 'Write your tests in feature.test.js.');
  assert.equal(runMyTests(real), 0, 'They fail with a correct ferries.js: compare the expected values with SPEC.md.');
});
test('your tests catch it when maxPrice itself is left out', () => {
  assert.notEqual(runMyTests(broken('f.price <= max', 'f.price < max')), 0, 'Test a price that a ferry has, such as 20.');
});
test('your tests catch it when to is forgotten', () => {
  assert.notEqual(runMyTests(broken('found = found.filter((f) => f.price', 'found = ferries.filter((f) => f.price')), 0, 'Test to and maxPrice together, with a maxPrice at which another island has a ferry too.');
});
test('your tests catch it when an empty list is an error', () => {
  assert.notEqual(runMyTests(broken('return { status: 200, body: found };\n}', 'return { status: found.length ? 200 : 404, body: found };\n}')), 0, 'Test a maxPrice that is lower than every price, and look at the status.');
});
test('your tests catch it when an empty maxPrice counts as 0', () => {
  assert.notEqual(runMyTests(broken("text.trim() === '' ? NaN : Number(text)", 'Number(text)')), 0, 'Test ?maxPrice= with nothing after it.');
});
test('your tests catch it when a negative number is accepted', () => {
  assert.notEqual(runMyTests(broken(' || max < 0', '')), 0, 'Test ?maxPrice=-1.');
});
test('your tests catch it when a text is accepted', () => {
  assert.notEqual(runMyTests(broken('Number.isNaN(max) || ', '')), 0, 'Test ?maxPrice=cheap.');
});
