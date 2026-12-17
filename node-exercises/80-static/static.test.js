import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { createApp } from './server.js';

// Start the server on a free port for the tests, and stop it at the end
let port;
const app = createApp();
before(() => new Promise((resolve) => app.listen(0, '127.0.0.1', () => {
  port = app.address().port;
  resolve();
})));
after(() => { app.closeAllConnections(); app.close(); });

// Sends the path exactly as written, like curl does (fetch would tidy it up)
const get = (path) => new Promise((resolve, reject) => {
  const req = request({ host: '127.0.0.1', port, path, timeout: 3000 }, (res) => {
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'] || '', body }));
  });
  req.on('timeout', () => req.destroy(new Error('No answer in 3 seconds')));
  req.on('error', reject);
  req.end();
});

test('/ serves index.html as HTML', async () => {
  const res = await get('/');
  assert.equal(res.status, 200);
  assert.match(res.type, /^text\/html/);
  assert.match(res.body, /<h1>Kaiki<\/h1>/);
});

test('/style.css is served as text/css', async () => {
  const res = await get('/style.css');
  assert.equal(res.status, 200);
  assert.match(res.type, /^text\/css/);
});

test('/app.js is served as text/javascript', async () => {
  const res = await get('/app.js');
  assert.equal(res.status, 200);
  assert.match(res.type, /^text\/javascript/);
});

test('a file that does not exist answers 404', async () => {
  assert.equal((await get('/missing.html')).status, 404);
});

for (const path of ['/..%2fprivate%2fnotes.txt', '/%2e%2e%2fprivate%2fnotes.txt', '/..%2f..%2f80-static%2fprivate%2fnotes.txt', '/..%2fserver.js']) {
  test(`${path} cannot read files outside public/`, async () => {
    const res = await get(path);
    assert.equal(res.status, 404);
    assert.doesNotMatch(res.body, /Private notes|createServer/);
  });
}
