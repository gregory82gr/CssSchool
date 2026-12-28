import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { book } from './book.js';

const run = promisify(execFile);
const DAY = '2027-08-15';
let dir, file, db;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'last-seat-'));
  file = join(dir, 'kaiki.db');
  db = new DatabaseSync(file);
  db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  // The ferry to Kea (route 12) has 250 seats, and 245 of them are sold on this day
  db.prepare('INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (12, 1, ?, 245)').run(DAY);
});
afterEach(() => { db.close(); rmSync(dir, { recursive: true, force: true }); });

const visitor = { routeId: 12, day: DAY, name: 'Sofia Dea', email: 'sofia@example.com' };
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
const booked = () => db.prepare('SELECT SUM(seats) AS n FROM bookings WHERE route_id = 12 AND day = ?').get(DAY).n;

test('a new customer books, and later books again', () => {
  const id = book(db, { ...visitor, seats: 2 });
  assert.equal(typeof id, 'number');
  assert.equal(db.prepare('SELECT seats FROM bookings WHERE id = ?').get(id)?.seats, 2);
  book(db, { ...visitor, seats: 1 });
  assert.equal(count('customers'), 7, 'The second booking uses the same customer.');
  assert.equal(booked(), 248);
});

test('too many seats: a clear message, and nothing is left behind', () => {
  assert.throws(() => book(db, { ...visitor, seats: 6 }), { message: 'Only 5 seats are left.' });
  assert.equal(count('customers'), 6, 'The new customer must be gone too: ROLLBACK.');
  assert.equal(booked(), 245);
  book(db, { ...visitor, seats: 5 });
  assert.equal(booked(), 250, 'After the error, the next booking works.');
});

test('an error of the database also ends the transaction', () => {
  assert.throws(() => book(db, { ...visitor, seats: 0 }), /CHECK/);
  assert.equal(count('customers'), 6);
  db.exec('BEGIN; ROLLBACK'); // fails if a transaction is still open
});

test('nobody can push in between counting and booking', () => {
  const other = new DatabaseSync(file, { timeout: 0 });
  let tried = 0, pushedIn = 0;
  // After each reading query of book(), another connection tries to take three seats
  const watch = (statement, sql) => new Proxy(statement, {
    get(target, name) {
      const value = target[name];
      if (typeof value !== 'function') return value;
      return (...args) => {
        const result = value.apply(target, args);
        if (/^\s*(SELECT|WITH)/i.test(sql) && ['get', 'all'].includes(name)) {
          tried++;
          try { other.prepare('INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (12, 1, ?, 3)').run(DAY); pushedIn++; } catch { /* locked: right */ }
        }
        return result;
      };
    },
  });
  const watched = { prepare: (sql) => watch(db.prepare(sql), sql), exec: (sql) => db.exec(sql) };
  try { book(watched, { ...visitor, seats: 4 }); } catch { /* the check below tells more */ }
  other.close();
  assert.equal(pushedIn, 0, 'Another connection could write after you had counted. Start with BEGIN IMMEDIATE.');
  assert.equal(booked(), 249);
  assert.ok(tried > 0);
});

test('four programs sell the last five seats, and not one more', async () => {
  const results = await Promise.all([1, 2, 3, 4].map((n) => run(process.execPath, ['--no-warnings', join(import.meta.dirname, 'seller.js'), file, String(n)])));
  assert.equal(results.reduce((sum, r) => sum + Number(r.stdout), 0), 5);
  assert.equal(booked(), 250);
});
