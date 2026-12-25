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
const page = { Origin: 'http://localhost:5500' };

test('GET /routes allows any origin', async () => {
  const res = await call('/routes', { headers: page });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});

test('the OPTIONS preflight for POST /bookings answers 204', async () => {
  const res = await call('/bookings', { method: 'OPTIONS', headers: { ...page, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
  assert.equal(res.status, 204);
  assert.equal(await res.text(), '');
});

test('the preflight answer allows the origin, POST and the Content-Type header', async () => {
  const res = await call('/bookings', { method: 'OPTIONS', headers: { ...page, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.match(res.headers.get('access-control-allow-methods') || '', /POST/);
  assert.match(res.headers.get('access-control-allow-headers') || '', /content-type/i);
});

test('POST /bookings still works, and its answer allows any origin', async () => {
  const res = await call('/bookings', { method: 'POST', headers: { ...page, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Eleni', seats: 2 }) });
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await res.json(), { id: 1, name: 'Eleni', seats: 2 });
});

test('even a 404 allows any origin, so the page can read the error', async () => {
  const res = await call('/tickets', { headers: page });
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});
