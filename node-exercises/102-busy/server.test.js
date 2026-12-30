import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp, openDatabase } from './server.js';

let dir, file, db, server, base;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'busy-'));
  file = join(dir, 'kaiki.db');
  const first = new DatabaseSync(file);
  first.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  first.close();
  db = openDatabase(file);
  server = createApp(db);
  await new Promise((resolve) => server.listen(0, resolve));
  base = 'http://localhost:' + server.address().port;
});
after(() => { server.closeAllConnections(); server.close(); db.close(); rmSync(dir, { recursive: true, force: true }); });

async function hold(ms) {
  const holder = spawn(process.execPath, ['--no-warnings', join(import.meta.dirname, 'holder.js'), file, String(ms)]);
  const end = once(holder, 'exit');
  await once(holder.stdout, 'data');
  return { end };
}
const post = () => fetch(base + '/api/bookings', { method: 'POST' });

test('a free database: 201', async () => {
  assert.equal((await post()).status, 201);
});

test('locked for a short moment: the server waits, then 201', async () => {
  const { end } = await hold(150);
  assert.equal((await post()).status, 201);
  await end;
});

test('locked for a long time: 503 with Retry-After', async () => {
  const { end } = await hold(2500);
  const res = await post();
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('retry-after'), '1');
  assert.deepEqual(await res.json(), { error: 'We are very busy. Please try again in a moment.' });
  await end;
});

test('a real mistake is still a 500', async () => {
  assert.equal((await fetch(base + '/api/broken')).status, 500);
});
