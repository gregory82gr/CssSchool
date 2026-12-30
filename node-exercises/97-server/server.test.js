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

test('GET / answers 200 "Welcome to Kaiki!" as plain text', async () => {
  const res = await call('/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/plain/);
  assert.equal(await res.text(), 'Welcome to Kaiki!');
});

test('GET /health answers 200 with the JSON {"ok":true}', async () => {
  const res = await call('/health');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^application\/json/);
  assert.deepEqual(await res.json(), { ok: true });
});

test('GET /health?check=1 is still /health', async () => {
  const res = await call('/health?check=1');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('GET /tickets answers 404 "Not found: /tickets"', async () => {
  const res = await call('/tickets');
  assert.equal(res.status, 404);
  assert.equal(await res.text(), 'Not found: /tickets');
});
