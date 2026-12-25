import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { rawGet, parse } from './raw.js';

// A small HTTP server for the tests. It remembers the last request it got.
let server, base, last;
before(() => new Promise((resolve) => {
  server = http.createServer((req, res) => {
    last = { method: req.method, url: req.url, headers: req.headers, version: req.httpVersion };
    const send = (status, type, body) => {
      res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), 'X-Served-By': 'test-server' });
      res.end(body);
    };
    if (req.url === '/hello?lang=el') send(200, 'text/plain; charset=utf-8', 'Γεια σου, κόσμε!');
    else if (req.url === '/') send(200, 'text/html; charset=utf-8', '<h1>Kaiki</h1>');
    else send(404, 'text/plain; charset=utf-8', 'Not here');
  });
  server.listen(0, '127.0.0.1', () => { base = 'http://127.0.0.1:' + server.address().port; resolve(); });
}));
after(() => { server.closeAllConnections(); server.close(); });

test('parse() splits the head from the body', () => {
  const r = parse('HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\nhello\r\n\r\nworld');
  assert.equal(r.body, 'hello\r\n\r\nworld', 'only the FIRST empty line ends the head');
});

test('parse() reads the status line', () => {
  const r = parse('HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n');
  assert.equal(r.status, 404);
  assert.equal(r.statusText, 'Not Found');
});

test('parse() reads the headers with lower-case names', () => {
  const r = parse('HTTP/1.1 301 Moved Permanently\r\nLocation: https://example.com/\r\nContent-Length: 0\r\nX-Time: 12:30:00\r\n\r\n');
  assert.deepEqual(r.headers, { location: 'https://example.com/', 'content-length': '0', 'x-time': '12:30:00' });
});

test('rawGet() sends a correct HTTP/1.1 request', async () => {
  await rawGet(base + '/');
  assert.equal(last.method, 'GET');
  assert.equal(last.url, '/');
  assert.equal(last.version, '1.1');
  assert.equal(last.headers.host, base.slice('http://'.length));
  assert.equal(last.headers.connection, 'close');
});

test('rawGet() keeps the path and the query', async () => {
  const res = await rawGet(base + '/hello?lang=el');
  assert.equal(last.url, '/hello?lang=el');
  assert.equal(res.status, 200);
  assert.equal(res.body, 'Γεια σου, κόσμε!');
  assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8');
  assert.equal(res.headers['x-served-by'], 'test-server');
});

test('rawGet() returns a 404 too: it is still a correct answer', async () => {
  const res = await rawGet(base + '/nothing');
  assert.equal(res.status, 404);
  assert.equal(res.statusText, 'Not Found');
  assert.equal(res.body, 'Not here');
});
