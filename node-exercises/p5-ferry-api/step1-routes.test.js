import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, eleni } from './testkit.js';

let app;
before(async () => { app = await startApp(); });
after(async () => { await app.stop(); await app.remove(); });

test('GET /api/routes answers 200 with all 12 routes, earliest first', async () => {
  const res = await app.call('/api/routes');
  assert.equal(res.status, 200);
  const list = await res.json();
  assert.equal(list.length, 12);
  assert.equal(list[0].depart, '07:00');
  assert.equal(list.at(-1).depart, '21:30');
});

test('every route has seatsLeft', async () => {
  const list = await (await app.call('/api/routes')).json();
  assert.ok(list.every((r) => r.seatsLeft === r.seats), 'with no bookings, seatsLeft is the same as seats');
});

test('?to=Naxos and ?from=Rafina filter the list', async () => {
  const naxos = await (await app.call('/api/routes?to=Naxos')).json();
  assert.deepEqual(naxos.map((r) => r.id), [1, 2]);
  const rafina = await (await app.call('/api/routes?from=Rafina')).json();
  assert.deepEqual(rafina.map((r) => r.to), ['Andros', 'Tinos', 'Mykonos']);
});

test('?sort=price puts the cheapest first; ?sort=hours the quickest', async () => {
  const cheap = await (await app.call('/api/routes?sort=price')).json();
  assert.equal(cheap[0].to, 'Kea');
  const quick = await (await app.call('/api/routes?from=Piraeus&sort=hours')).json();
  assert.equal(quick[0].to, 'Syros');
});

test('an unknown sort answers 400', async () => {
  const res = await app.call('/api/routes?sort=colour');
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Sort by depart, price or hours.' });
});

test('GET /api/routes/3 answers with that route; /api/routes/99 with 404', async () => {
  const res = await app.call('/api/routes/3');
  assert.equal(res.status, 200);
  const route = await res.json();
  assert.equal(route.to, 'Paros');
  assert.equal(route.seatsLeft, 8);
  const missing = await app.call('/api/routes/99');
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'There is no route 99.' });
});
