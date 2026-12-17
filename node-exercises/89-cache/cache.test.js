import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './server.js';

// The server runs on a copy of public/, so a test can change a file
const root = mkdtempSync(join(tmpdir(), 'ws-cache-'));
cpSync(new URL('./public', import.meta.url), root, { recursive: true });
let app, base;
before(() => new Promise((resolve) => {
  app = createApp(root);
  app.listen(0, '127.0.0.1', () => { base = 'http://127.0.0.1:' + app.address().port; resolve(); });
}));
after(() => { app.closeAllConnections(); app.close(); rmSync(root, { recursive: true, force: true }); });
const get = (path, headers = {}) => fetch(base + path, { headers, signal: AbortSignal.timeout(3000) });

test('every file has an ETag in double quotes', async () => {
  for (const path of ['/', '/assets/style.3f9c2b.css']) {
    const res = await get(path);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('etag') || '', /^"[^"]+"$/, `${path} needs an ETag like "1a3-19431f6b2c8"`);
  }
});

test('the ETag stays the same while the file does not change', async () => {
  const a = (await get('/')).headers.get('etag');
  const b = (await get('/index.html')).headers.get('etag');
  assert.ok(a);
  assert.equal(a, b);
});

test('If-None-Match with the current ETag answers 304 with no body', async () => {
  const etag = (await get('/')).headers.get('etag');
  const res = await get('/', { 'If-None-Match': etag });
  assert.equal(res.status, 304);
  assert.equal(await res.text(), '');
  assert.equal(res.headers.get('etag'), etag);
  assert.equal(res.headers.get('cache-control'), 'no-cache');
});

test('a list in If-None-Match works too, and an old ETag gets the full file', async () => {
  const etag = (await get('/')).headers.get('etag');
  assert.equal((await get('/', { 'If-None-Match': `"old-1", ${etag}` })).status, 304);
  const res = await get('/', { 'If-None-Match': '"old-1"' });
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Kaiki ferries/);
});

test('HTML says no-cache; fingerprinted assets are kept for a year', async () => {
  assert.equal((await get('/')).headers.get('cache-control'), 'no-cache');
  assert.equal((await get('/assets/style.3f9c2b.css')).headers.get('cache-control'), 'public, max-age=31536000, immutable');
});

test('a changed file gets a new ETag, so the old one no longer gives 304', async () => {
  const old = (await get('/')).headers.get('etag');
  writeFileSync(join(root, 'index.html'), '<!DOCTYPE html>\n<title>Kaiki</title>\n<h1>Kaiki ferries: new timetable!</h1>\n');
  const res = await get('/', { 'If-None-Match': old });
  assert.equal(res.status, 200);
  assert.notEqual(res.headers.get('etag'), old);
  assert.match(await res.text(), /new timetable/);
});

test('missing files are still 404', async () => {
  assert.equal((await get('/nothing.html')).status, 404);
});
