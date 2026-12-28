import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startApp, maria } from './testkit.js';
import { athensNow } from './clock.js';

const here = import.meta.dirname;
let app;
before(async () => { app = await startApp(); });
after(() => app.stop());

test('GET / sends your page, and the page finds its CSS and its JavaScript', async () => {
  const res = await app.call('/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /^text\/html/);
  const html = await res.text();
  assert.match(html, /id="search"/, 'Copy the HTML of step 5 into public/index.html.');
  for (const [name, type] of [['style.css', /^text\/css/], ['app.js', /^text\/javascript/]]) {
    assert.match(html, new RegExp(`(href|src)="/?${name.replace('.', '\\.')}"`), `The head of index.html does not load ${name}.`);
    const file = await app.call('/' + name);
    assert.equal(file.status, 200, `public/${name} is missing`);
    assert.match(file.headers.get('content-type') ?? '', type);
    await file.text();
  }
  assert.match(html, /<script[^>]*(type="module"|defer)/, 'app.js must wait for the page: type="module" or defer.');
});

test('the page talks to the real API, and puts no text into the page as HTML', () => {
  const code = readFileSync(join(here, 'public', 'app.js'), 'utf8');
  assert.doesNotMatch(code, /import[^;\n]*api\.js/, 'Take away the line that imports the practice API.');
  assert.doesNotMatch(code, /\.innerHTML\s*\+?=|insertAdjacentHTML|outerHTML\s*=/);
});

test('files outside public/ stay secret, and a missing file answers 404', async () => {
  for (const path of ['/nothing.html', '/%2E%2E/server.js', '/..%2Fschema.sql', '/%2E%2E%2Fdata%2Fkaiki.db', '/public/app.js']) {
    const res = await app.call(path);
    assert.ok([400, 403, 404].includes(res.status), `${path} got ${res.status}`);
    assert.doesNotMatch(await res.text(), /createServer|CREATE TABLE|SQLite format/);
  }
});

test('every answer has nosniff, and a Content-Security-Policy for our own files only', async () => {
  for (const path of ['/', '/app.js', '/api/ports', '/api/nothing', '/nothing.html']) {
    const res = await app.call(path);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff', path + ' has no nosniff');
    const policy = res.headers.get('content-security-policy') ?? '';
    assert.match(policy, /default-src 'self'/, path + ' has no Content-Security-Policy');
    assert.doesNotMatch(policy, /unsafe|\*/);
    await res.text();
  }
});

test('a body of more than 10,000 bytes answers 413', async () => {
  const res = await app.call('/api/bookings', { method: 'POST', body: { ...maria, name: 'x'.repeat(50_000), seats: 1, departureId: 1 } });
  assert.equal(res.status, 413);
  await res.text();
});

const freePort = () => new Promise((resolve) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});
// Runs node start.js as the host does, with its settings in the environment
async function run(dataDir) {
  const port = await freePort();
  const env = { ...process.env, PORT: String(port), DATA_DIR: dataDir };
  delete env.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, ['start.js'], { cwd: here, env, stdio: 'ignore' });
  const ended = new Promise((resolve) => child.on('exit', (code, signal) => resolve({ code, signal })));
  const call = async (path, init = {}) => {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, { ...init, headers: { 'Content-Type': 'application/json', Connection: 'close' }, signal: AbortSignal.timeout(3000) });
    return { status: res.status, data: await res.json() };
  };
  let up = false;
  for (let i = 0; i < 60 && !up; i++) {
    try { up = (await call('/health')).status === 200; } catch { /* not yet */ }
    if (!up) await new Promise((r) => setTimeout(r, 100));
  }
  const stop = async () => {
    child.kill('SIGTERM');
    const result = await Promise.race([ended, new Promise((r) => setTimeout(() => r('timeout'), 3000).unref())]);
    child.kill('SIGKILL');
    return result;
  };
  return { up, call, stop };
}

test('npm start listens on PORT, keeps the bookings in DATA_DIR, and stops cleanly', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'kaiki-'));
  let first, second;
  try {
    first = await run(dataDir);
    assert.ok(first.up, 'GET /health did not answer 200 with JSON on the port in PORT');
    // The night ferry to Crete of today or, if it has left, of tomorrow
    let list = [];
    for (let n = 0; n < 2 && list.length === 0; n++) {
      const day = new Date(Date.parse(athensNow().slice(0, 10)) + n * 86_400_000).toISOString().slice(0, 10);
      list = (await first.call(`/api/departures?from=Piraeus&to=Crete&day=${day}`)).data;
    }
    assert.ok(list.length > 0, 'There are no ferries in the database. start.js must call fill().');
    const made = await first.call('/api/bookings', { method: 'POST', body: JSON.stringify({ departureId: list[0].id, ...maria, seats: 2 }) });
    assert.equal(made.status, 201);
    const result = await first.stop();
    if (process.platform !== 'win32') assert.deepEqual(result, { code: 0, signal: null }, 'On SIGTERM: close the server and the database, and end with code 0.');

    second = await run(dataDir);
    assert.ok(second.up, 'The server does not start a second time with the same database.');
    assert.deepEqual((await second.call('/api/bookings/' + made.data.code)).data, made.data, 'The booking is gone after a restart.');
  } finally {
    await first?.stop(); await second?.stop();
    await rm(dataDir, { recursive: true, force: true });
  }
});

const git = (...args) => execFileSync('git', args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

test('Git: the project is committed, without the database and without secrets', () => {
  assert.ok(existsSync(join(here, '.git')), 'Run git init in this folder.');
  assert.equal(realpathSync(git('rev-parse', '--show-toplevel')), realpathSync(here));
  for (const path of ['node_modules/x/index.js', '.env', 'data/kaiki.db']) {
    assert.doesNotThrow(() => git('check-ignore', '-q', '--no-index', path), path + ' should be in .gitignore');
  }
  const files = git('ls-files').split('\n');
  for (const name of ['.gitignore', 'package.json', 'start.js', 'server.js', 'store.js', 'schema.sql', 'seed.js', 'public/index.html', 'public/style.css', 'public/app.js']) {
    assert.ok(files.includes(name), name + ' is not committed');
  }
  assert.equal(git('status', '--porcelain'), '', 'Commit your work: git status should be clean.');
});
