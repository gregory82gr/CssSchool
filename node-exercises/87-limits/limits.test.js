import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './server.js';

// Start the server on a free port for the tests, and stop it at the end
let base;
const app = createApp();
const quiet = console.error;
before(() => new Promise((resolve) => {
  console.error = () => {}; // the 500 test logs an error on purpose
  app.listen(0, '127.0.0.1', () => {
    base = 'http://127.0.0.1:' + app.address().port;
    resolve();
  });
}));
after(() => { console.error = quiet; app.closeAllConnections(); app.close(); });
const call = (path, init = {}) => fetch(base + path, { ...init, signal: AbortSignal.timeout(3000) });
const json = { 'Content-Type': 'application/json' };

test('a normal review is still saved: 201', async () => {
  const res = await call('/reviews', { method: 'POST', headers: json, body: JSON.stringify({ name: 'Nikos', text: 'Fast and on time.' }) });
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { id: 2, name: 'Nikos', text: 'Fast and on time.' });
});

test('a body over 10 000 bytes answers 413', async () => {
  const res = await call('/reviews', { method: 'POST', headers: json, body: JSON.stringify({ name: 'Spam', text: 'x'.repeat(50_000) }) });
  assert.equal(res.status, 413);
  assert.deepEqual(await res.json(), { error: 'The body is too large.' });
});

test('the long review was not saved', async () => {
  const res = await call('/reviews');
  assert.equal((await res.json()).length, 2);
});

test('a bug answers 500 without any details', async () => {
  const res = await call('/broken');
  assert.equal(res.status, 500);
  const text = await res.text();
  assert.deepEqual(JSON.parse(text), { error: 'Something went wrong.' });
  assert.doesNotMatch(text, /stack|server\.js|undefined/i);
});

test('bad JSON is still a 400', async () => {
  const res = await call('/reviews', { method: 'POST', headers: json, body: '{ name: Nikos }' });
  assert.equal(res.status, 400);
});

test('every answer has X-Content-Type-Options: nosniff', async () => {
  for (const path of ['/reviews', '/nothing-here', '/broken']) {
    const res = await call(path);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff', path + ' has no nosniff header');
    await res.text();
  }
});
