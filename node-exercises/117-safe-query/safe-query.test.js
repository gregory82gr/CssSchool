import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makePublicCopy, TABLES } from './public-copy.js';
import { safeQuery } from './safe-query.js';

let dir, shop, copy, small;
const openCopy = () => new DatabaseSync(copy, { readOnly: true });
before(() => {
  dir = mkdtempSync(join(tmpdir(), 'ask-db-'));
  shop = join(dir, 'shop.db');
  copy = join(dir, 'public.db');
  small = join(dir, 'small.db');
  const db = new DatabaseSync(shop);
  db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  db.exec("INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (1, 6, '2027-07-02', 5)");
  db.close();
  // A small database that does not depend on part 1, for the tests of part 2
  const s = new DatabaseSync(small);
  s.exec(`${TABLES} INSERT INTO islands VALUES (1, 'Naxos', 'Cyclades'), (2, 'Paros', 'Cyclades'), (6, 'Crete', 'Crete');`);
  s.close();
});
after(() => rmSync(dir, { recursive: true, force: true }));

test('1 · the copy has the ferries with names instead of numbers', () => {
  makePublicCopy(shop, copy);
  const db = openCopy();
  assert.deepEqual({ ...db.prepare('SELECT * FROM ferries WHERE id = 2').get() },
    { id: 2, from_port: 'Piraeus', island: 'Naxos', company: 'SeaJets', depart: '15:30', hours: 3.5, price: 72, seats: 400 });
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ferries').get().n, 12);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM islands').get().n, 10);
  assert.equal(db.prepare("SELECT seats FROM booked_seats WHERE ferry_id = 1 AND day = '2027-07-02'").get()?.seats, 7, 'Two bookings on the same day: one row with the sum.');
  db.close();
});

test('1 · there are no customers in the copy', () => {
  makePublicCopy(shop, copy); // a second time: the old file is replaced
  const db = openCopy();
  const names = db.prepare("SELECT name FROM sqlite_schema WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map((t) => t.name);
  assert.deepEqual(names, ['booked_seats', 'ferries', 'islands']);
  db.close();
  assert.ok(!readFileSync(copy).includes('eleni@example.com'), 'The address of a customer is somewhere in the file.');
});

test('2 · a good query gives columns and rows', async () => {
  assert.deepEqual(await safeQuery(small, "SELECT name, region FROM islands WHERE region = 'Cyclades' ORDER BY id"),
    { columns: ['name', 'region'], rows: [['Naxos', 'Cyclades'], ['Paros', 'Cyclades']], more: false });
  assert.deepEqual((await safeQuery(small, '  with c AS (SELECT COUNT(*) AS n FROM islands) SELECT n FROM c;')).rows, [[3]]);
});

test('2 · a mistake in the query is an error text', async () => {
  assert.match((await safeQuery(small, 'SELECT nam FROM islands')).error ?? '', /no such column/);
});

test('2 · nothing can be changed', async () => {
  for (const sql of ["INSERT INTO islands VALUES (9, 'Ios', 'Cyclades')", 'DELETE FROM islands', 'DROP TABLE islands', `ATTACH DATABASE '${shop}' AS shop`, 'PRAGMA user_version = 5']) {
    assert.equal((await safeQuery(small, sql)).error, 'Only SELECT is allowed.', sql);
  }
  const trick = await safeQuery(small, 'WITH x AS (SELECT 1) DELETE FROM islands');
  assert.match(trick.error ?? '', /readonly|read-only/i, 'WITH can also begin a DELETE: open the file with readOnly.');
  assert.deepEqual((await safeQuery(small, 'SELECT COUNT(*) FROM islands')).rows, [[3]]);
});

test('2 · a long answer is cut', async () => {
  const numbers = 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 60) SELECT i FROM n';
  const result = await safeQuery(small, numbers, { maxRows: 50 });
  assert.equal(result.rows?.length, 50);
  assert.equal(result.more, true);
  assert.equal((await safeQuery(small, numbers, { maxRows: 60 })).more, false, 'Exactly 60 rows: there are no more.');
});

test('2 · five million rows: only the first ones are read', async () => {
  const result = await safeQuery(small, 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5000000) SELECT i FROM n', { maxRows: 5 });
  assert.deepEqual(result.rows, [[1], [2], [3], [4], [5]]);
});

test('3 · a query that never ends is stopped', async () => {
  const result = await safeQuery(small, 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT COUNT(*) FROM n', { timeout: 1000 });
  assert.equal(result.error, 'The query took too long.');
});
