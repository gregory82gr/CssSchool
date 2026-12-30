import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';

// The three tables of the copy. The names tell the model what the columns mean.
export const TABLES = `CREATE TABLE islands (id INTEGER PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL) STRICT;
CREATE TABLE ferries (id INTEGER PRIMARY KEY, from_port TEXT NOT NULL, island TEXT NOT NULL, company TEXT NOT NULL,
  depart TEXT NOT NULL, hours REAL NOT NULL, price INTEGER NOT NULL, seats INTEGER NOT NULL) STRICT;
CREATE TABLE booked_seats (ferry_id INTEGER NOT NULL REFERENCES ferries (id), day TEXT NOT NULL, seats INTEGER NOT NULL,
  PRIMARY KEY (ferry_id, day)) STRICT;`;

export function makePublicCopy(from, to) {
  rmSync(to, { force: true });
  const db = new DatabaseSync(to);
  db.exec(TABLES);
  db.prepare('ATTACH DATABASE ? AS shop').run(from);
  db.exec(`
    INSERT INTO islands SELECT id, name, region FROM shop.islands;
    INSERT INTO ferries
      SELECT r.id, r.from_port, i.name, c.name, r.depart, r.hours, r.price, r.seats
      FROM shop.routes AS r
      JOIN shop.islands AS i ON i.id = r.island_id
      JOIN shop.companies AS c ON c.id = r.company_id;
    INSERT INTO booked_seats
      SELECT route_id, day, SUM(seats) FROM shop.bookings GROUP BY route_id, day;`);
  db.close();
}
