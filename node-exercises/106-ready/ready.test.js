import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync } from 'node:fs';

const here = import.meta.dirname;

// A free port, like the one a host gives you
const freePort = () => new Promise((resolve) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

// Starts "node start.js" with PORT set, and waits until /health answers
async function start() {
  const port = await freePort();
  const env = { ...process.env, PORT: String(port) };
  delete env.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, ['start.js'], { cwd: here, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const base = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(base + '/health', { signal: AbortSignal.timeout(500) });
      return { child, base, res };
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  child.kill('SIGKILL');
  throw new Error('Nothing answers on the port from the PORT variable. Use process.env.PORT in start.js.');
}

test('the server listens on the port in PORT, and GET /health answers { status: "ok" }', async () => {
  const { child, res } = await start();
  try {
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  } finally {
    child.kill('SIGKILL');
  }
});

test('on SIGTERM, the server stops cleanly with exit code 0', { skip: process.platform === 'win32' && 'Windows has no SIGTERM' }, async () => {
  const { child } = await start();
  const ended = new Promise((resolve) => child.on('exit', (code, signal) => resolve({ code, signal })));
  child.kill('SIGTERM');
  const result = await Promise.race([ended, new Promise((r) => setTimeout(() => r('timeout'), 3000))]);
  if (result === 'timeout') child.kill('SIGKILL');
  assert.notEqual(result, 'timeout', 'The server did not stop within 3 seconds');
  assert.deepEqual(result, { code: 0, signal: null }, 'Listen for SIGTERM, close the server and exit with code 0');
});

test('package.json has a start script and engines', () => {
  const pkg = JSON.parse(readFileSync(here + '/package.json', 'utf8'));
  assert.equal(pkg.scripts?.start, 'node start.js');
  assert.ok(pkg.engines?.node, 'Add "engines": { "node": ">=22" }');
});
