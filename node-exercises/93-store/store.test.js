import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openStore } from './store.js';

const plain = (value) => JSON.parse(JSON.stringify(value ?? null));

test('findRoutes gives all routes, the cheapest first', () => {
  const store = openStore(':memory:');
  const routes = store.findRoutes();
  assert.equal(routes.length, 12);
  assert.deepEqual(plain(routes[0]), { id: 12, from_port: 'Lavrio', island: 'Kea', company: 'Kea Lines', depart: '08:00', price: 13, seats: 250 });
  store.close();
});

test('findRoutes filters by island and by price, and by both', () => {
  const store = openStore(':memory:');
  assert.deepEqual(store.findRoutes({ to: 'Naxos' }).map((r) => r.id), [1, 2]);
  assert.deepEqual(store.findRoutes({ maxPrice: 31 }).map((r) => r.id), [12, 9, 5]);
  assert.deepEqual(store.findRoutes({ to: 'Mykonos', maxPrice: 42 }).map((r) => r.id), [6]);
  assert.deepEqual(store.findRoutes({ maxPrice: 0 }), [], 'A maximum of 0 euros is a limit too.');
  store.close();
});

test('a value is never part of the query', () => {
  const store = openStore(':memory:');
  assert.deepEqual(store.findRoutes({ to: "Naxos' OR '1'='1" }), []);
  assert.deepEqual(store.findRoutes({ to: "Kapetan's Bay" }), []);
  store.close();
});

test('seatsLeft counts the bookings of that day only', () => {
  const store = openStore(':memory:');
  assert.equal(store.seatsLeft(1, '2027-07-02'), 898);
  assert.equal(store.seatsLeft(1, '2027-07-03'), 900, 'No bookings on this day: all seats are free.');
  assert.equal(store.seatsLeft(99, '2027-07-02'), null, 'There is no route 99.');
  store.close();
});

test('addBooking gives the new booking, and getBooking finds it', () => {
  const store = openStore(':memory:');
  const booking = store.addBooking({ routeId: 5, customerId: 2, day: '2027-08-01', seats: 3 });
  assert.deepEqual(plain(booking), { id: 15, routeId: 5, customerId: 2, day: '2027-08-01', seats: 3 });
  assert.deepEqual(plain(store.getBooking(15)), plain(booking));
  assert.equal(store.getBooking(99), null);
  assert.equal(store.seatsLeft(5, '2027-08-01'), 897);
  store.close();
});

test('the rules of the tables still work', () => {
  const store = openStore(':memory:');
  assert.throws(() => store.addBooking({ routeId: 99, customerId: 2, day: '2027-08-01', seats: 1 }), /FOREIGN KEY/);
  assert.throws(() => store.addBooking({ routeId: 1, customerId: 2, day: '2027-08-01', seats: 0 }), /CHECK/);
  store.close();
});
