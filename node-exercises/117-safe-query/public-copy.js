import { DatabaseSync } from 'node:sqlite';
import { rmSync } from 'node:fs';

// The three tables of the copy. The names tell the model what the columns mean.
export const TABLES = `CREATE TABLE islands (id INTEGER PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL) STRICT;
CREATE TABLE ferries (id INTEGER PRIMARY KEY, from_port TEXT NOT NULL, island TEXT NOT NULL, company TEXT NOT NULL,
  depart TEXT NOT NULL, hours REAL NOT NULL, price INTEGER NOT NULL, seats INTEGER NOT NULL) STRICT;
CREATE TABLE booked_seats (ferry_id INTEGER NOT NULL REFERENCES ferries (id), day TEXT NOT NULL, seats INTEGER NOT NULL,
  PRIMARY KEY (ferry_id, day)) STRICT;`;

export function makePublicCopy(from, to) {
  // Your code here.
  // ATTACH DATABASE ? AS shop   lets one connection use a second file: shop.routes, shop.bookings …
}
