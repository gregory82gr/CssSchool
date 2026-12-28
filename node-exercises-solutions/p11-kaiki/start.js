// Opens the database, puts the store and the server on top of it, and stops cleanly.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fill } from './seed.js';
import { athensNow } from './clock.js';
import { openStore } from './store.js';
import { createApp } from './server.js';

const dataDir = process.env.DATA_DIR || join(import.meta.dirname, 'data');
mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(join(dataDir, 'kaiki.db'));
// A new file has no tables yet
if (!db.prepare("SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = 'bookings'").get()) {
  db.exec(readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8'));
}
fill(db, athensNow().slice(0, 10)); // each start adds the ferries of the next 60 days that are missing

const port = Number(process.env.PORT) || 3000;
const server = createApp({ store: openStore(db) });
server.listen(port, () => {
  console.log('Kaiki is running on http://localhost:' + port + '  (stop with Ctrl+C)');
});

// The host sends SIGTERM, and Ctrl+C sends SIGINT: finish what has begun, close the database, end
function stop() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => server.closeAllConnections(), 5000).unref();
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
