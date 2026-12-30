// Another program: it takes the right to write, says so, and keeps it for some milliseconds
import { DatabaseSync } from 'node:sqlite';

const [file, ms] = process.argv.slice(2);
const db = new DatabaseSync(file, { timeout: 5000 });
db.exec('BEGIN IMMEDIATE');
console.log('locked');
setTimeout(() => { db.exec('ROLLBACK'); db.close(); }, Number(ms));
