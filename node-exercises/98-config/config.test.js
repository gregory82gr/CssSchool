import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './server.js';

// The page's config.js reads location.hostname: give it one for the test
globalThis.location = { hostname: 'localhost' };
const { apiBase } = await import('./public/config.js');

const servers = [];
async function start(env) {
  const saved = { DATA_DIR: process.env.DATA_DIR, ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN };
  delete process.env.DATA_DIR;
  delete process.env.ALLOWED_ORIGIN;
  Object.assign(process.env, env);
  try {
    const app = await createApp();
    await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
    servers.push(app);
    return 'http://127.0.0.1:' + app.address().port;
  } finally {
    for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
}
const call = (url, init = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(3000) });
after(() => { for (const s of servers) { s.closeAllConnections(); s.close(); } });

test('without DATA_DIR, the routes come from the data folder', async () => {
  const base = await start({});
  const routes = await (await call(base + '/routes')).json();
  assert.equal(routes.length, 2);
});

test('with DATA_DIR, the routes come from that folder', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'kaiki-'));
  writeFileSync(join(dir, 'routes.json'), JSON.stringify([{ id: 9, from: 'Rafina', to: 'Andros', depart: '08:00' }]));
  try {
    const base = await start({ DATA_DIR: dir });
    const routes = await (await call(base + '/routes')).json();
    assert.deepEqual(routes.map((r) => r.to), ['Andros']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('without ALLOWED_ORIGIN, only Live Server (http://localhost:5500) is allowed', async () => {
  const base = await start({});
  const res = await call(base + '/routes');
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5500');
  await res.text();
});

test('with ALLOWED_ORIGIN, only that origin is allowed', async () => {
  const base = await start({ ALLOWED_ORIGIN: 'https://eleni.github.io' });
  for (const init of [{}, { method: 'OPTIONS' }]) {
    const res = await call(base + '/routes', init);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://eleni.github.io');
    await res.text();
  }
});

test('apiBase gives the local API on localhost and 127.0.0.1', () => {
  assert.equal(apiBase('localhost'), 'http://localhost:3000');
  assert.equal(apiBase('127.0.0.1'), 'http://localhost:3000');
});

test('apiBase gives the online API everywhere else', () => {
  assert.equal(apiBase('eleni.github.io'), 'https://kaiki-api.onrender.com');
  assert.equal(apiBase('kaiki.gr'), 'https://kaiki-api.onrender.com');
});
