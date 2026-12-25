import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, eleni } from './testkit.js';

let app;
before(async () => { app = await startApp(); });
after(async () => { await app.stop(); await app.remove(); });

test('POST /api/bookings answers 201 with the booking and a Location', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: eleni });
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('location'), '/api/bookings/1');
  assert.deepEqual(await res.json(), { id: 1, ...eleni });
});

test('the booked seats are taken from seatsLeft', async () => {
  const route = await (await app.call('/api/routes/1')).json();
  assert.equal(route.seatsLeft, 6);
});

test('wrong fields answer 400 with one message per field', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: { routeId: 99, name: '', email: 'eleni@', seats: 12 } });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), {
    error: 'Please check the form.',
    errors: {
      name: 'Enter your name.',
      email: 'Enter an email address like name@example.com.',
      seats: 'You can book 1 to 9 seats.',
      routeId: 'Choose a ferry.',
    },
  });
});

test('more seats than are left answers 409', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: { ...eleni, routeId: 12, seats: 3 } });
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { error: 'Only 2 seats are left on this ferry.' });
});

test('the next booking gets id 2', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: { ...eleni, name: 'Nikos', seats: 1 } });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).id, 2);
});

test('a body of null, or a name that is a number, never gets a 500', async () => {
  const empty = await app.call('/api/bookings', { method: 'POST', body: 'null' });
  assert.equal(empty.status, 400);
  const number = await app.call('/api/bookings', { method: 'POST', body: { ...eleni, name: 123, seats: 1 } });
  assert.ok(number.status < 500, 'a name of 123 got ' + number.status + ': use String(body.name) before trim()');
});
