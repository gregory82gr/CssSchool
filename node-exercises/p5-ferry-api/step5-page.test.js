import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startApp, eleni } from './testkit.js';

let app;
before(async () => { app = await startApp(); });
after(async () => { await app.stop(); await app.remove(); });

test('GET / sends public/index.html as HTML', async () => {
  const res = await app.call('/');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/html/);
  assert.match(await res.text(), /<title>Kaiki/);
});

test('GET /app.js and /style.css are sent with the right Content-Type', async () => {
  const js = await app.call('/app.js');
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  const css = await app.call('/style.css');
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /^text\/css/);
});

test('a missing file answers 404', async () => {
  assert.equal((await app.call('/nothing.html')).status, 404);
});

test('files outside public/ cannot be read with ..', async () => {
  const res = await app.call('/%2E%2E/server.js');
  assert.equal(res.status, 404);
  assert.doesNotMatch(await res.text(), /createServer/);
});

test('every answer allows other origins (CORS)', async () => {
  const res = await app.call('/api/routes');
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
});

test('the OPTIONS preflight answers 204 and allows Content-Type and PATCH', async () => {
  const res = await app.call('/api/bookings/1', { method: 'OPTIONS' });
  assert.equal(res.status, 204);
  assert.match(res.headers.get('access-control-allow-headers') || '', /content-type/i);
  assert.match(res.headers.get('access-control-allow-methods') || '', /PATCH/);
});
