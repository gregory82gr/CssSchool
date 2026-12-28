// Used by the tests: a database in memory with the same ferries every time, and a clock that stands still.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fill } from './seed.js';

export const NOW = '2027-08-14 12:00'; // a Saturday
export const DAY = '2027-08-15';
export const maria = { name: 'Maria Kosta', email: 'maria@example.com' };

export function openDb(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8'));
  fill(db, '2027-08-14', 14);
  return db;
}

// The id of a departure, for example departure(db, 'Lavrio', 'Kea', DAY, '08:00')
export function departure(db, from, to, day, depart) {
  return db.prepare(`
    SELECT d.id FROM departures AS d JOIN routes AS r ON r.id = d.route_id
    JOIN ports AS f ON f.id = r.from_id JOIN ports AS t ON t.id = r.to_id
    WHERE f.name = ? AND t.name = ? AND d.day = ? AND r.depart = ?`).get(from, to, day, depart).id;
}
// Seats of all valid bookings of a departure
export const sold = (db, id) => db.prepare('SELECT COALESCE(SUM(seats), 0) AS n FROM bookings WHERE departure_id = ? AND cancelled_at IS NULL').get(id).n;
export const plain = (value) => JSON.parse(JSON.stringify(value ?? null));

// Steps 4 and 6: starts the server on a free port. call(path, { method, body }) sends a request.
export async function startApp({ clock = () => NOW, store } = {}) {
  const { openStore } = await import('./store.js');
  const { createApp } = await import('./server.js');
  const db = openDb();
  const server = createApp({ store: store ?? openStore(db, clock) });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = (path, { method = 'GET', body, headers = {} } = {}) => fetch(base + path, {
    method,
    headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(3000),
  });
  const stop = () => new Promise((resolve) => { server.closeAllConnections(); server.close(() => { db.close(); resolve(); }); });
  return { call, stop, db, base };
}
