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
const json = { 'Content-Type': 'application/json' };

test('POST /bookings answers 201 Created with a Location header', async () => {
  const res = await call('/bookings', { method: 'POST', headers: json, body: JSON.stringify({ name: 'Nikos', seats: 3 }) });
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('location'), '/bookings/2');
  assert.deepEqual(await res.json(), { id: 2, name: 'Nikos', seats: 3 });
});

test('PATCH /bookings/2 changes only the seats', async () => {
  const res = await call('/bookings/2', { method: 'PATCH', headers: json, body: JSON.stringify({ seats: 4 }) });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: 2, name: 'Nikos', seats: 4 });
});

test('DELETE /bookings/1 answers 204 with an empty body', async () => {
  const res = await call('/bookings/1', { method: 'DELETE' });
  assert.equal(res.status, 204);
  assert.equal(await res.text(), '');
});

test('after the delete, GET /bookings/1 answers 404', async () => {
  const res = await call('/bookings/1');
  assert.equal(res.status, 404);
});

test('a body that is not JSON answers 400, not 500', async () => {
  const res = await call('/bookings', { method: 'POST', headers: json, body: '{ name: Nikos }' });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'The body is not valid JSON.' });
});
