import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const TABLES = join(import.meta.dirname, 'kaiki.sql');

export function openStore(file) {
  const db = new DatabaseSync(file);
  const ready = db.prepare("SELECT 1 FROM sqlite_schema WHERE name = 'routes'").get();
  if (!ready) db.exec(readFileSync(TABLES, 'utf8'));

  return {
    findRoutes({ to, maxPrice } = {}) {
      return db.prepare(`
        SELECT r.id, r.from_port, i.name AS island, c.name AS company, r.depart, r.price, r.seats
        FROM routes AS r
        JOIN islands AS i ON i.id = r.island_id
        JOIN companies AS c ON c.id = r.company_id
        WHERE (:to IS NULL OR i.name = :to)
          AND (:maxPrice IS NULL OR r.price <= :maxPrice)
        ORDER BY r.price, r.id`).all({ to: to ?? null, maxPrice: maxPrice ?? null });
    },
    seatsLeft(routeId, day) {
      const row = db.prepare(`
        SELECT r.seats - COALESCE(SUM(b.seats), 0) AS free
        FROM routes AS r
        LEFT JOIN bookings AS b ON b.route_id = r.id AND b.day = ?
        WHERE r.id = ?
        GROUP BY r.id`).get(day, routeId);
      return row ? row.free : null;
    },
    addBooking({ routeId, customerId, day, seats }) {
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (?, ?, ?, ?)'
      ).run(routeId, customerId, day, seats);
      return this.getBooking(lastInsertRowid);
    },
    getBooking(id) {
      return db.prepare(`
        SELECT id, route_id AS routeId, customer_id AS customerId, day, seats
        FROM bookings WHERE id = ?`).get(id) ?? null;
    },
    close() {
      db.close();
    },
  };
}
