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
const post = (body) => call('/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('GET /bookings/1 answers 200 with Eleni’s booking', async () => {
  const res = await call('/bookings/1');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: 1, name: 'Eleni', seats: 2 });
});

test('GET /bookings/99 answers 404 with { error: "There is no booking 99." }', async () => {
  const res = await call('/bookings/99');
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'There is no booking 99.' });
});

test('POST /bookings answers 201 with the new booking and id 2', async () => {
  const res = await post({ name: 'Nikos', seats: 3 });
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { id: 2, name: 'Nikos', seats: 3 });
});

test('POST /bookings sends a Location header: /bookings/3', async () => {
  const res = await post({ name: 'Maria', seats: 1 });
  assert.equal(res.headers.get('location'), '/bookings/3');
});

test('a new booking can be read back with GET, and appears in the list', async () => {
  const res = await call('/bookings/2');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).name, 'Nikos');
  const list = await (await call('/bookings')).json();
  assert.deepEqual(list.map((b) => b.id), [1, 2, 3]);
});

test('POST without a name or with 12 seats answers 400, and saves nothing', async () => {
  for (const body of [{ name: '', seats: 2 }, { name: 'Kostas', seats: 12 }, { seats: 2 }]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body) + ' should get 400');
    assert.deepEqual(await res.json(), { error: 'A booking needs a name and 1 to 9 seats.' });
  }
  assert.equal((await (await call('/bookings')).json()).length, 3);
});

test('POST with a body that is not JSON answers 400', async () => {
  const res = await post('{ name: Nikos }');
  assert.equal(res.status, 400);
});

test('POST with null, which is valid JSON, answers 400 and not 500', async () => {
  const res = await post('null');
  assert.equal(res.status, 400);
});
