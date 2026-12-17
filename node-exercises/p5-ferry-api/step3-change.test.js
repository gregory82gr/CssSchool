import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, eleni } from './testkit.js';

let app;
after(async () => { await app.stop(); await app.remove(); });

// Two bookings to work with
before(async () => {
  app = await startApp();
  await app.call('/api/bookings', { method: 'POST', body: eleni });
  await app.call('/api/bookings', { method: 'POST', body: { ...eleni, routeId: 12, name: 'Nikos', seats: 1 } });
});

test('GET /api/bookings/1 answers with Eleni’s booking; /api/bookings/9 with 404', async () => {
  const res = await app.call('/api/bookings/1');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: 1, ...eleni });
  const missing = await app.call('/api/bookings/9');
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'There is no booking 9.' });
});

test('PATCH /api/bookings/1 changes the seats', async () => {
  const res = await app.call('/api/bookings/1', { method: 'PATCH', body: { seats: 5 } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: 1, ...eleni, seats: 5 });
  assert.equal((await (await app.call('/api/routes/1')).json()).seatsLeft, 3);
});

test('PATCH with wrong seats answers 400; with too many answers 409', async () => {
  const bad = await app.call('/api/bookings/1', { method: 'PATCH', body: { seats: 0 } });
  assert.equal(bad.status, 400);
  assert.deepEqual((await bad.json()).errors, { seats: 'You can book 1 to 9 seats.' });
  const full = await app.call('/api/bookings/2', { method: 'PATCH', body: { seats: 3 } });
  assert.equal(full.status, 409);
  assert.deepEqual(await full.json(), { error: 'Only 2 seats are left on this ferry.' });
});

test('DELETE /api/bookings/2 answers 204, gives the seat back, and the booking is gone', async () => {
  const res = await app.call('/api/bookings/2', { method: 'DELETE' });
  assert.equal(res.status, 204);
  assert.equal(await res.text(), '');
  assert.equal((await app.call('/api/bookings/2')).status, 404);
  assert.equal((await (await app.call('/api/routes/12')).json()).seatsLeft, 2);
});
