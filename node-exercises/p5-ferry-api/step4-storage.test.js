import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadBookings, saveBookings } from './storage.js';
import { startApp, eleni } from './testkit.js';

const dir = await mkdtemp(join(tmpdir(), 'kaiki-store-'));
after(() => rm(dir, { recursive: true, force: true }));

test('loadBookings gives [] when there is no file yet', async () => {
  assert.deepEqual(await loadBookings(join(dir, 'none.json')), []);
});

test('saveBookings writes JSON with 2 spaces, and loadBookings reads it back', async () => {
  const file = join(dir, 'b.json');
  await saveBookings(file, [{ id: 1, seats: 2 }]);
  assert.equal(await readFile(file, 'utf8'), '[\n  {\n    "id": 1,\n    "seats": 2\n  }\n]');
  assert.deepEqual(await loadBookings(file), [{ id: 1, seats: 2 }]);
});

test('a broken file is not silently emptied: loadBookings throws', async () => {
  const file = join(dir, 'broken.json');
  await writeFile(file, 'not JSON');
  await assert.rejects(loadBookings(file));
});

test('bookings are still there after the server restarts', async () => {
  const first = await startApp();
  try {
    await first.call('/api/bookings', { method: 'POST', body: eleni });
    await first.call('/api/bookings', { method: 'POST', body: { ...eleni, name: 'Nikos' } });
    await first.call('/api/bookings/1', { method: 'DELETE' });
    await first.stop();
    const again = await startApp(first.dataDir);
    try {
      const res = await again.call('/api/bookings/2');
      assert.equal(res.status, 200, 'booking 2 should be loaded from data/bookings.json');
      assert.equal((await res.json()).name, 'Nikos');
      assert.equal((await again.call('/api/bookings/1')).status, 404, 'the deleted booking should stay deleted');
      const saved = JSON.parse(await readFile(join(first.dataDir, 'bookings.json'), 'utf8'));
      assert.deepEqual(saved.map((b) => b.id), [2]);
    } finally {
      await again.stop();
    }
  } finally {
    await first.remove();
  }
});
