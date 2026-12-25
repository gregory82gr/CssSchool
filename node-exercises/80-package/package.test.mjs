import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const read = () => {
  try { return JSON.parse(readFileSync(here('./package.json'), 'utf8')); }
  catch (e) { assert.fail('package.json is not valid JSON: ' + e.message); }
};

test('package.json is valid JSON and keeps the name "ferry-tools"', () => {
  assert.equal(read().name, 'ferry-tools');
});

test('version is 1.1.0 and there is a description', () => {
  const pkg = read();
  assert.equal(pkg.version, '1.1.0');
  assert.equal(pkg.description, 'Small tools for ferry timetables');
});

test('"type" is "module"', () => {
  assert.equal(read().type, 'module');
});

test('scripts: "start" runs node app.js, "test" runs node --test', () => {
  const s = read().scripts || {};
  assert.equal(s.start, 'node app.js');
  assert.equal(s.test, 'node --test');
});

test('engines: node >=22', () => {
  assert.deepEqual(read().engines, { node: '>=22' });
});

test('node app.js prints "ferry-tools 1.1.0 · Small tools for ferry timetables"', () => {
  const r = spawnSync(process.execPath, [here('./app.js')], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), 'ferry-tools 1.1.0 · Small tools for ferry timetables');
});
