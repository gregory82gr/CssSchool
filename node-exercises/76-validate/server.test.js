import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './server.js';
import { checkBooking } from './check.js';

// Start the server on a free port for the tests, and stop it at the end
let base;
const app = createApp();
before(() => new Promise((resolve) => app.listen(0, '127.0.0.1', () => {
  base = 'http://127.0.0.1:' + app.address().port;
  resolve();
})));
after(() => { app.closeAllConnections(); app.close(); });
const call = (path, init = {}) => fetch(base + path, { ...init, signal: AbortSignal.timeout(3000) });

const good = { name: 'Eleni Pappa', email: 'eleni@example.com', seats: 2 };
const post = (body) => call('/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('a good booking gives no messages: {}', () => {
  assert.deepEqual(checkBooking(good), {});
  assert.deepEqual(checkBooking({ ...good, seats: '9' }), {});
});

test('every wrong field gets its message', () => {
  assert.deepEqual(checkBooking({ name: '  ', email: 'eleni@', seats: 12 }), {
    name: 'Enter your name.',
    email: 'Enter an email address like name@example.com.',
    seats: 'You can book 1 to 9 seats.',
  });
});

test('missing fields are wrong too, with the first message of their rules', () => {
  assert.deepEqual(checkBooking({}), {
    name: 'Enter your name.',
    email: 'Enter your email address.',
    seats: 'Enter the number of seats.',
  });
});

test('POST with a wrong email answers 400 with the message for email only', async () => {
  const res = await post({ ...good, email: 'eleni.example.com' });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Please check the form.', errors: { email: 'Enter an email address like name@example.com.' } });
});

test('POST with a good booking answers 201', async () => {
  const res = await post(good);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { id: 1, ...good });
});
