import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarise } from './report.js';

const bookings = fileURLToPath(new URL('./bookings', import.meta.url));

test('the bookings folder has 3 bookings and 7 seats (notes.txt is skipped)', async () => {
  assert.deepEqual(await summarise(bookings), { files: 3, seats: 7 });
});

test('an empty folder gives 0 bookings and 0 seats', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'bookings-'));
  try {
    assert.deepEqual(await summarise(dir), { files: 0, seats: 0 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('it works when the terminal is in another folder', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./show.js', import.meta.url)), bookings], { encoding: 'utf8', cwd: tmpdir() });
  assert.equal(r.stdout.trim(), '3 bookings · 7 seats');
});
