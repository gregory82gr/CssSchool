// Starts the server with a database in memory: everything is gone when it stops. Step 6 changes this.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fill } from './seed.js';
import { athensNow } from './clock.js';
import { openStore } from './store.js';
import { createApp } from './server.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8'));
fill(db, athensNow().slice(0, 10)); // ferries for the next 60 days

const port = Number(process.env.PORT) || 3000;
createApp({ store: openStore(db) }).listen(port, () => {
  console.log('Kaiki is running on http://localhost:' + port + '  (stop with Ctrl+C)');
});
