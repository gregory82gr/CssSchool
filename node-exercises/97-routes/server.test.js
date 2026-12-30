import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './server.js';

// Start the server on a free port for the tests, and stop it at the end
let base;
const app = createApp();
before(() => new Promise((resolve) => app.listen(0, '127.0.0.1', () => {
  base = 'http://127.0.0.1:' + app.address().port;
  resolve();
})));
after(() => { app.closeAllConnections(); app.close(); });
const call = (path, init = {}) => fetch(base + path, { ...init, signal: AbortSignal.timeout(3000) });

test('GET /routes answers 200 with all 4 routes', async () => {
  const res = await call('/routes');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 4);
});

test('the routes are sent as JSON: Content-Type application/json', async () => {
  const res = await call('/routes');
  assert.match(res.headers.get('content-type') || '', /^application\/json/);
});

test('GET /routes?to=Naxos answers with the 2 routes to Naxos', async () => {
  const res = await call('/routes?to=Naxos');
  assert.equal(res.status, 200);
  const list = await res.json();
  assert.deepEqual(list.map((r) => r.id), [1, 3]);
});

test('an unknown address answers 404 with { "error": "Not found" }', async () => {
  const res = await call('/tickets');
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'Not found' });
});
