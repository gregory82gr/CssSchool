import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, departure, sold, maria, NOW, DAY } from './testkit.js';

let app, clock;
beforeEach(async () => { clock = NOW; app = await startApp({ clock: () => clock }); });
afterEach(() => app.stop());

const kea = () => departure(app.db, 'Lavrio', 'Kea', DAY, '08:00'); // a small boat: 6 seats
const book = (more = {}) => app.call('/api/bookings', { method: 'POST', body: { departureId: kea(), ...maria, seats: 2, ...more } });
// The answer must have this status, and be JSON. An error always has a text for people in `error`
async function json(res, status) {
  const text = await res.text();
  assert.equal(res.status, status, `The answer was ${res.status} ${text.slice(0, 200)}`);
  assert.match(res.headers.get('content-type') ?? '', /^application\/json/);
  const data = JSON.parse(text);
  if (status >= 400) assert.ok(typeof data.error === 'string' && data.error.length > 3, 'An error needs a text: { "error": "…" }');
  return data;
}

test('GET /api/ports gives the names for the menus', async () => {
  const ports = await json(await app.call('/api/ports'), 200);
  assert.deepEqual(ports.from, ['Kea', 'Lavrio', 'Naxos', 'Piraeus', 'Rafina']);
  assert.equal(ports.to.length, 11);
});

test('GET /api/departures finds the ferries of a day', async () => {
  const list = await json(await app.call(`/api/departures?from=Piraeus&to=Naxos&day=${DAY}`), 200);
  assert.deepEqual(list.map((f) => [f.depart, f.price, f.seatsLeft]), [['07:25', 39, 900], ['15:30', 72, 400]]);
});

test('no ferry on this day is not an error: 200 and an empty list', async () => {
  assert.deepEqual(await json(await app.call(`/api/departures?from=Piraeus&to=Syros&day=${DAY}`), 200), []);
});

test('a search without a real day, or without ports, answers 400 with a message for each field', async () => {
  const nothing = await json(await app.call('/api/departures'), 400);
  assert.deepEqual(Object.keys(nothing.errors ?? {}).sort(), ['day', 'from', 'to']);
  for (const day of ['tomorrow', '2027-02-30', '15/08/2027']) {
    const data = await json(await app.call(`/api/departures?from=Lavrio&to=Kea&day=${encodeURIComponent(day)}`), 400);
    assert.deepEqual(Object.keys(data.errors ?? {}), ['day'], day + ' is not a day');
  }
});

test('POST /api/bookings answers 201, with the booking and its address in Location', async () => {
  const res = await book();
  const made = await json(res, 201);
  assert.match(made.code, /^[A-Z0-9]{8}$/);
  assert.equal(res.headers.get('location'), '/api/bookings/' + made.code);
  assert.equal(made.seats, 2);
  assert.equal(sold(app.db, kea()), 2);
  assert.deepEqual(await json(await app.call('/api/bookings/' + made.code), 200), made);
});

test('spaces around the name and the email are taken away', async () => {
  const made = await json(await book({ name: '  Maria Kosta ', email: ' maria@example.com ' }), 201);
  assert.deepEqual([made.name, made.email], [maria.name, maria.email]);
});

test('wrong fields answer 400, with one message for each of them', async () => {
  const data = await json(await app.call('/api/bookings', { method: 'POST', body: { departureId: 'x', name: ' ', email: 'maria@', seats: 10 } }), 400);
  assert.deepEqual(Object.keys(data.errors ?? {}).sort(), ['departureId', 'email', 'name', 'seats']);
  assert.deepEqual(Object.keys((await json(await book({ seats: 0 }), 400)).errors ?? {}), ['seats']);
  assert.deepEqual(Object.keys((await json(await book({ seats: 1.5 }), 400)).errors ?? {}), ['seats']);
  assert.equal(sold(app.db, kea()), 0);
});

test('strange bodies never get a 500, and book nothing', async () => {
  const strange = ['', 'null', '[]', '7', '{"seats":', JSON.stringify({ departureId: kea(), name: 123, email: {}, seats: 1 }), JSON.stringify({ departureId: null, ...maria, seats: 1 })];
  for (const body of strange) {
    const res = await app.call('/api/bookings', { method: 'POST', body });
    assert.equal(res.status, 400, `The body ${body || '(empty)'} got ${res.status}`);
    await res.text();
  }
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM bookings').get().n, 0);
});

test('more seats than are free answer 409, and say how many are left', async () => {
  await json(await book({ seats: 5 }), 201);
  const data = await json(await book({ seats: 2 }), 409);
  assert.equal(data.left, 1);
  assert.match(data.error, /1/);
  assert.equal(sold(app.db, kea()), 5);
});

test('a ferry that does not exist answers 404, and one that has left 409', async () => {
  await json(await book({ departureId: 999999 }), 404);
  clock = `${DAY} 08:01`;
  await json(await book(), 409);
});

test('without the right code, there is nothing to see', async () => {
  await json(await book(), 201);
  await json(await app.call('/api/bookings/AAAAAAAA'), 404);
  const all = await app.call('/api/bookings');
  assert.ok(all.status >= 400, 'Nobody may ask for the list of all bookings.');
  assert.doesNotMatch(await all.text(), /maria/i);
});

test('DELETE cancels: 200 with the booking, also a second time, and the seats are free', async () => {
  const { code } = await json(await book(), 201);
  assert.equal((await json(await app.call('/api/bookings/' + code.toLowerCase(), { method: 'DELETE' }), 200)).cancelled, true);
  assert.equal((await json(await app.call('/api/bookings/' + code, { method: 'DELETE' }), 200)).cancelled, true);
  assert.equal(sold(app.db, kea()), 0);
  await json(await app.call('/api/bookings/AAAAAAAA', { method: 'DELETE' }), 404);
});

test('DELETE after the ferry has left answers 409', async () => {
  const { code } = await json(await book(), 201);
  clock = `${DAY} 08:01`;
  await json(await app.call('/api/bookings/' + code, { method: 'DELETE' }), 409);
  assert.equal((await json(await app.call('/api/bookings/' + code), 200)).cancelled, false);
});

test('a wrong method answers 405 and names the right ones in Allow', async () => {
  const one = await app.call('/api/bookings/AAAAAAAA', { method: 'PUT', body: {} });
  await json(one, 405);
  assert.deepEqual((one.headers.get('allow') ?? '').split(/\s*,\s*/).sort(), ['DELETE', 'GET']);
  const list = await app.call('/api/bookings');
  await json(list, 405);
  assert.equal(list.headers.get('allow'), 'POST');
});

test('unknown and broken addresses under /api/ answer with JSON, too', async () => {
  await json(await app.call('/api/nothing'), 404);
  const broken = await app.call('/api/bookings/%E0%A4%A');
  assert.ok([400, 404].includes(broken.status), `A broken address got ${broken.status}`);
  await broken.text();
});

test('if the store breaks, the visitor gets 500 and no details', async (t) => {
  t.mock.method(console, 'error', () => {}); // keeps the test output quiet
  const bad = await startApp({ store: { ports() { throw new Error('secret: table ports'); } } });
  try {
    const res = await bad.call('/api/ports');
    assert.equal(res.status, 500);
    assert.doesNotMatch(await res.text(), /secret|store\.js|at /);
  } finally { await bad.stop(); }
});
