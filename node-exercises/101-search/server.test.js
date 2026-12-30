import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp } from './server.js';

// A new database and a new server for every test
let db, server;
beforeEach(async () => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  server = createApp(db);
  await new Promise((resolve) => server.listen(0, resolve));
});
afterEach(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  db.close();
});
const get = (params) => fetch(`http://localhost:${server.address().port}/api/routes?` + new URLSearchParams(params));

test('the search still works', async () => {
  const res = await get({ to: 'Naxos', sort: 'price' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), [{ island: 'Naxos', depart: '07:25', price: 39 }, { island: 'Naxos', depart: '15:30', price: 72 }]);
  assert.deepEqual((await (await get({ to: 'Mykonos', sort: 'hours' })).json()).map((r) => r.price), [68, 42]);
  assert.deepEqual((await (await get({ to: 'Mykonos' })).json()).map((r) => r.depart), ['07:30', '09:00'], 'Without sort: by time.');
});

test('nobody reads the customers through "to"', async () => {
  const res = await get({ to: "x' UNION SELECT name, email, phone FROM customers --" });
  assert.equal(res.status, 200, 'It is only the name of an island that nobody knows.');
  assert.deepEqual(await res.json(), []);
});

test('an island with an apostrophe is no error', async () => {
  const res = await get({ to: "Kapetan's Bay" });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), []);
});

test('any other "sort" answers 400', async () => {
  for (const sort of ['seats', '(SELECT email FROM customers)', 'price DESC', 'constructor', '__proto__']) {
    const res = await get({ to: 'Naxos', sort });
    assert.equal(res.status, 400, `sort=${sort}`);
    assert.deepEqual(await res.json(), { error: 'Sort by depart, price or hours.' });
  }
});
