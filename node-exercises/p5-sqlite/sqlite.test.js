import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { importBookings } from './import-json.js';
import { openStore } from './store.js';

const DAY = '2027-08-15';
const OLD = [
  { id: 3, routeId: 1, name: 'Sofia Dea', email: 'Sofia@example.com', seats: 2 },
  { id: 21, routeId: 12, name: 'Kostas Rigas', email: 'kostas@example.com', seats: 4 },
  { id: 22, routeId: 5, name: 'S. Dea', email: 'sofia@example.com', seats: 1 },
];
let db;
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  db.exec('DELETE FROM bookings; DELETE FROM customers;');
});
afterEach(() => db.close());
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
const plain = (value) => JSON.parse(JSON.stringify(value ?? null));

test('1 · the old bookings keep their ids, and one address is one customer', () => {
  assert.deepEqual(importBookings(db, OLD, DAY), { bookings: 3, customers: 2 });
  assert.deepEqual(db.prepare('SELECT id, route_id, day, seats FROM bookings ORDER BY id').all().map((r) => Object.values(r)),
    [[3, 1, DAY, 2], [21, 12, DAY, 4], [22, 5, DAY, 1]]);
  const names = db.prepare('SELECT b.id, c.name, c.email FROM bookings AS b JOIN customers AS c ON c.id = b.customer_id ORDER BY b.id').all();
  assert.deepEqual(names.map((r) => Object.values(r)), [[3, 'Sofia Dea', 'sofia@example.com'], [21, 'Kostas Rigas', 'kostas@example.com'], [22, 'Sofia Dea', 'sofia@example.com']]);
});

test('1 · one wrong booking: nothing is imported', () => {
  assert.throws(() => importBookings(db, [...OLD, { id: 30, routeId: 99, name: 'X', email: 'x@example.com', seats: 1 }], DAY), /FOREIGN KEY/);
  assert.equal(count('bookings') + count('customers'), 0);
  assert.deepEqual(importBookings(db, OLD, DAY), { bookings: 3, customers: 2 }, 'After the error, it works again.');
});

test('2 · create, find and remove', () => {
  const store = openStore(db, DAY);
  const made = store.create({ routeId: 12, name: 'Sofia Dea', email: 'sofia@example.com', seats: 2 });
  assert.equal(typeof made?.id, 'number');
  assert.deepEqual(plain(made), { id: made.id, routeId: 12, name: 'Sofia Dea', email: 'sofia@example.com', seats: 2 });
  assert.deepEqual(plain(store.find(made.id)), plain(made));
  assert.equal(store.seatsLeft(12), 248);
  store.create({ routeId: 12, name: 'Sofia Dea', email: 'sofia@example.com', seats: 1 });
  assert.equal(count('customers'), 1);
  assert.equal(store.remove(made.id), true);
  assert.equal(store.remove(made.id), false);
  assert.equal(store.find(made.id), null);
  assert.equal(store.seatsLeft(12), 249);
});

test('2 · a full ferry: the code FULL, and nothing is left behind', () => {
  const store = openStore(db, DAY);
  store.create({ routeId: 12, name: 'A group', email: 'group@example.com', seats: 248 });
  assert.throws(() => store.create({ routeId: 12, name: 'Late', email: 'late@example.com', seats: 3 }), (err) => err.code === 'FULL' && err.left === 2);
  assert.equal(count('customers'), 1);
  assert.equal(store.create({ routeId: 12, name: 'Late', email: 'late@example.com', seats: 2 })?.seats, 2);
  assert.equal(store.seatsLeft(12), 0);
});

test('2 · another day has its own seats', () => {
  openStore(db, '2027-08-16').create({ routeId: 12, name: 'A group', email: 'group@example.com', seats: 250 });
  assert.equal(openStore(db, DAY).seatsLeft(12), 250);
});
