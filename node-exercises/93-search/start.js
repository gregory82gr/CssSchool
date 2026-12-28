import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp } from './server.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
createApp(db).listen(3000, () => console.log('Try http://localhost:3000/api/routes?to=Naxos&sort=price'));
