import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './server.js';
import { startApp } from './testkit.js';

const here = import.meta.dirname;

test('GET /health answers 200 { status: "ok" }', async () => {
  const app = await startApp();
  try {
    const res = await app.call('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  } finally {
    await app.stop();
    await app.remove();
  }
});

// Starts createApp() with some environment variables, and gives back a way to call it
async function withEnv(env, fn) {
  const saved = { DATA_DIR: process.env.DATA_DIR, ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN };
  delete process.env.DATA_DIR;
  delete process.env.ALLOWED_ORIGIN;
  Object.assign(process.env, env);
  let server;
  try {
    server = await createApp();
  } finally {
    for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    await fn((path, init = {}) => fetch(base + path, { ...init, signal: AbortSignal.timeout(3000) }));
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('createApp() uses the folder in DATA_DIR', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'kaiki-'));
  await writeFile(join(dir, 'routes.json'), JSON.stringify([{ id: 1, from: 'Rafina', to: 'Andros', depart: '08:00', hours: 2, price: 22, company: 'Fast Ferries', seats: 8 }]));
  try {
    await withEnv({ DATA_DIR: dir }, async (call) => {
      const routes = await (await call('/api/routes')).json();
      assert.deepEqual(routes.map((r) => r.to), ['Andros']);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CORS allows only ALLOWED_ORIGIN, or http://localhost:5500 when it is not set', async () => {
  await withEnv({ ALLOWED_ORIGIN: 'https://eleni.github.io' }, async (call) => {
    const res = await call('/api/routes');
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://eleni.github.io');
    await res.text();
  });
  const dir = await mkdtemp(join(tmpdir(), 'kaiki-'));
  await writeFile(join(dir, 'routes.json'), '[]');
  try {
    await withEnv({ DATA_DIR: dir }, async (call) => {
      const res = await call('/api/routes', { method: 'OPTIONS' });
      assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5500');
      await res.text();
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

const freePort = () => new Promise((resolve) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

test('npm start listens on PORT, and stops cleanly on SIGTERM', { skip: process.platform === 'win32' && 'Windows has no SIGTERM' }, async () => {
  const port = await freePort();
  const dataDir = await mkdtemp(join(tmpdir(), 'kaiki-'));
  await writeFile(join(dataDir, 'routes.json'), '[]');
  const env = { ...process.env, PORT: String(port), DATA_DIR: dataDir };
  delete env.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, ['start.js'], { cwd: here, env, stdio: 'ignore' });
  const ended = new Promise((resolve) => child.on('exit', (code, signal) => resolve({ code, signal })));
  try {
    let up = false;
    for (let i = 0; i < 30 && !up; i++) {
      try { up = (await fetch('http://127.0.0.1:' + port + '/health', { signal: AbortSignal.timeout(500) })).ok; } catch { await new Promise((r) => setTimeout(r, 100)); }
    }
    assert.ok(up, 'GET /health did not answer on the port in PORT');
    child.kill('SIGTERM');
    const result = await Promise.race([ended, new Promise((r) => setTimeout(() => r('timeout'), 3000))]);
    assert.deepEqual(result, { code: 0, signal: null }, 'On SIGTERM: close the server and exit with code 0');
  } finally {
    child.kill('SIGKILL');
    await rm(dataDir, { recursive: true, force: true });
  }
});
