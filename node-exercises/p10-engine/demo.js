// Finished. What does your engine do with 20,000 ferries? node demo.js
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Database } from './engine.js';
import { Disk } from './disk.js';

const dir = mkdtempSync(join(tmpdir(), 'p10-demo-'));
const db = new Database(new Disk(join(dir, 'ferries.db')), new Disk(join(dir, 'ferries.log')));
const islands = ['Naxos', 'Paros', 'Kea', 'Santorini', 'Mykonos'];
const time = (what, work) => { const t = performance.now(), result = work(); console.log(`${what}: ${(performance.now() - t).toFixed(1)} ms${result ?? ''}`); };
const pages = (work) => db.transaction((t) => { const before = t.pages.reads, rows = work(t); return `, ${t.pages.reads - before} pages, ${rows} rows`; });

time('Insert 20,000 rows in one transaction', () => db.transaction((t) => { for (let id = 1; id <= 20000; id++) t.put({ id, to: islands[id % 5], price: 10 + id % 60 }); }));
time('Insert 100 rows in 100 transactions', () => { for (let id = 20001; id <= 20100; id++) db.transaction((t) => t.put({ id, to: 'Syros', price: 20 })); });
time('Find the row 12345', () => pages((t) => [t.get(12345)].length));
time('The rows 500 to 600', () => pages((t) => t.range(500, 600).length));
time('All rows to Kea. There is no index on the island', () => pages((t) => t.range(-Infinity, Infinity).filter((r) => r.to === 'Kea').length));
console.log(`The file has ${statSync(join(dir, 'ferries.db')).size / 4096} pages of 4 KB.`);
rmSync(dir, { recursive: true, force: true });
