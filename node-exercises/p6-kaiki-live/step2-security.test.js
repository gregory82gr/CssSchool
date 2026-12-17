import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startApp, eleni } from './testkit.js';

let app;
before(async () => { app = await startApp(); });
after(async () => { await app.stop(); await app.remove(); });

test('a body over 10 000 bytes answers 413', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: { ...eleni, name: 'x'.repeat(50_000) } });
  assert.equal(res.status, 413);
  assert.deepEqual(await res.json(), { error: 'The body is too large.' });
});

test('a normal booking still works', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: eleni });
  assert.equal(res.status, 201);
});

test('every answer has X-Content-Type-Options: nosniff', async () => {
  for (const path of ['/api/routes', '/', '/style.css', '/api/nothing', '/nothing.html']) {
    const res = await app.call(path);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff', path + ' has no nosniff header');
    await res.text();
  }
});

test('public/app.js puts no text into the page as HTML', () => {
  const code = readFileSync(import.meta.dirname + '/public/app.js', 'utf8');
  assert.doesNotMatch(code, /\.innerHTML\s*[+]?=|insertAdjacentHTML|outerHTML\s*=/, 'Use textContent, append and createElement');
});
