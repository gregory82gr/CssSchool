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
      // Your code here
      return [];
    },
    seatsLeft(routeId, day) {
      // Your code here
    },
    addBooking({ routeId, customerId, day, seats }) {
      // Your code here
    },
    getBooking(id) {
      // Your code here
    },
    close() {
      db.close();
    },
  };
}
