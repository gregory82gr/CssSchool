import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from './store.js';
import { openDb, departure, sold, plain, maria, NOW, DAY } from './testkit.js';

let db, store, clock;
beforeEach(() => { clock = NOW; db = openDb(); store = openStore(db, () => clock); });
afterEach(() => db.close());
const kea = () => departure(db, 'Lavrio', 'Kea', DAY, '08:00'); // a small boat: 6 seats
const code = (value) => (err) => err.code === value;

test('ports: the names for the two menus, in alphabetical order', () => {
  assert.deepEqual(plain(store.ports()), {
    from: ['Kea', 'Lavrio', 'Naxos', 'Piraeus', 'Rafina'],
    to: ['Andros', 'Crete', 'Kea', 'Lavrio', 'Mykonos', 'Naxos', 'Paros', 'Piraeus', 'Santorini', 'Syros', 'Tinos'],
  });
});

test('search: the ferries of the day, sorted by time, with their free seats', () => {
  const list = plain(store.search({ from: 'Piraeus', to: 'Naxos', day: DAY }));
  assert.deepEqual(list, [
    { id: departure(db, 'Piraeus', 'Naxos', DAY, '07:25'), from: 'Piraeus', to: 'Naxos', day: DAY, depart: '07:25', minutes: 330, price: 39, company: 'Blue Star', seatsLeft: 900 },
    { id: departure(db, 'Piraeus', 'Naxos', DAY, '15:30'), from: 'Piraeus', to: 'Naxos', day: DAY, depart: '15:30', minutes: 210, price: 72, company: 'SeaJets', seatsLeft: 400 },
  ]);
});

test('search: no ferry on this day, or strange names: an empty list', () => {
  assert.deepEqual(store.search({ from: 'Piraeus', to: 'Syros', day: DAY }), [], 'The ferry to Syros does not run on Sundays.');
  assert.deepEqual(store.search({ from: "' OR 1 = 1 --", to: 'Naxos', day: DAY }), []);
});

test('search: a ferry that has left is not in the list', () => {
  clock = `${DAY} 07:25`;
  assert.deepEqual(store.search({ from: 'Piraeus', to: 'Naxos', day: DAY }).map((f) => f.depart), ['15:30']);
});

test('book: gives back the booking with a code, and the seats are taken', () => {
  const made = plain(store.book({ departureId: kea(), ...maria, seats: 2 }));
  assert.match(made?.code ?? '', /^[A-Z0-9]{8}$/, 'The code has 8 capital letters and digits.');
  assert.deepEqual(made, { code: made.code, ...maria, seats: 2, price: 13, cancelled: false, from: 'Lavrio', to: 'Kea', day: DAY, depart: '08:00', minutes: 60, company: 'Kea Lines' });
  assert.equal(store.search({ from: 'Lavrio', to: 'Kea', day: DAY })[0].seatsLeft, 4);
  assert.deepEqual(plain(store.find(made.code)), made);
});

test('book: the codes cannot be guessed from each other', () => {
  const id = departure(db, 'Piraeus', 'Naxos', DAY, '07:25');
  const codes = Array.from({ length: 200 }, () => store.book({ departureId: id, ...maria, seats: 1 }).code);
  assert.equal(new Set(codes).size, 200);
  for (let place = 0; place < 8; place++) {
    assert.ok(new Set(codes.map((c) => c[place])).size > 10, `Character ${place + 1} is nearly always the same. Take each one at random.`);
  }
});

test('book: too many seats give the code FULL and the number that is left', () => {
  store.book({ departureId: kea(), ...maria, seats: 4 });
  assert.throws(() => store.book({ departureId: kea(), ...maria, seats: 3 }), (err) => err.code === 'FULL' && err.left === 2);
  assert.equal(sold(db, kea()), 4);
  store.book({ departureId: kea(), ...maria, seats: 2 });
  assert.equal(sold(db, kea()), 6, 'After the error, the next booking works.');
});

test('book: another day, or another ferry of the same day, has its own seats', () => {
  store.book({ departureId: kea(), ...maria, seats: 6 });
  store.book({ departureId: departure(db, 'Lavrio', 'Kea', DAY, '19:30'), ...maria, seats: 6 });
  store.book({ departureId: departure(db, 'Lavrio', 'Kea', '2027-08-16', '08:00'), ...maria, seats: 6 });
});

test('book: a ferry that does not exist (NO_FERRY), or has left (GONE)', () => {
  assert.throws(() => store.book({ departureId: 999999, ...maria, seats: 1 }), code('NO_FERRY'));
  clock = `${DAY} 08:00`;
  assert.throws(() => store.book({ departureId: kea(), ...maria, seats: 1 }), code('GONE'));
});

test('book: an error of the database leaves no open transaction', () => {
  assert.throws(() => store.book({ departureId: kea(), ...maria, seats: 0 }), /CHECK/);
  db.exec('BEGIN; ROLLBACK'); // fails if a transaction is still open
});

test('the price of a booking stays, also when the ferry gets more expensive', () => {
  const made = store.book({ departureId: kea(), ...maria, seats: 1 });
  db.exec('UPDATE routes SET price = 99');
  assert.equal(store.find(made.code).price, 13);
  assert.equal(store.book({ departureId: kea(), ...maria, seats: 1 }).price, 99);
});

test('find: small letters and spaces around the code are fine, a wrong code gives null', () => {
  const made = store.book({ departureId: kea(), ...maria, seats: 1 });
  assert.equal(store.find(`  ${made.code.toLowerCase()} `)?.code, made.code);
  assert.equal(store.find('AAAAAAAA'), null);
  assert.equal(store.find("' OR 1 = 1 --"), null);
});

test('cancel: the seats are free again, and the booking is still there', () => {
  const made = store.book({ departureId: kea(), ...maria, seats: 6 });
  assert.equal(store.cancel(made.code)?.cancelled, true);
  assert.equal(store.search({ from: 'Lavrio', to: 'Kea', day: DAY })[0].seatsLeft, 6);
  assert.equal(store.find(made.code)?.cancelled, true, 'The office wants to keep it: do not DELETE.');
  assert.equal(store.cancel('AAAAAAAA'), null);
});

test('cancel: a second time changes nothing, not even the time of the first', () => {
  const made = store.book({ departureId: kea(), ...maria, seats: 1 });
  store.cancel(made.code);
  clock = '2027-08-14 18:00';
  assert.equal(store.cancel(made.code)?.cancelled, true);
  assert.equal(db.prepare('SELECT cancelled_at FROM bookings').get().cancelled_at, NOW);
});

test('cancel: not after the ferry has left (GONE)', () => {
  const made = store.book({ departureId: kea(), ...maria, seats: 1 });
  clock = `${DAY} 09:00`;
  assert.throws(() => store.cancel(made.code), code('GONE'));
  assert.equal(store.find(made.code).cancelled, false);
});

test('two programs want the last seats, and only one gets them', () => {
  // Another program takes 4 of the 6 seats just before statement number `when` of your book()
  for (let when = 1, ended = false; !ended; when++) {
    const dir = mkdtempSync(join(tmpdir(), 'kaiki-')), file = join(dir, 'kaiki.db');
    const mine = openDb(file), other = new DatabaseSync(file, { timeout: 0 });
    let count = 0;
    try {
      const id = departure(mine, 'Lavrio', 'Kea', DAY, '08:00');
      const push = () => {
        if (++count !== when) return;
        try { openStore(other, () => NOW).book({ departureId: id, ...maria, seats: 4 }); } catch { /* locked, or full: both are right */ }
      };
      const watch = (statement) => new Proxy(statement, {
        get(target, name) {
          const value = target[name];
          if (typeof value !== 'function') return value;
          return (...args) => { if (['run', 'get', 'all'].includes(name)) push(); return value.apply(target, args); };
        },
      });
      const watched = { prepare: (sql) => watch(mine.prepare(sql)), exec: (sql) => mine.exec(sql) };
      try { openStore(watched, () => NOW).book({ departureId: id, ...maria, seats: 4 }); } catch (err) { if (err.code !== 'FULL') throw err; }
      assert.equal(sold(mine, id), 4, 'The boat has 6 seats. Somebody booked between your counting and your booking: use one transaction, BEGIN IMMEDIATE.');
      ended = count < when;
    } finally {
      mine.close(); other.close(); rmSync(dir, { recursive: true, force: true });
    }
  }
});
