import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import tls from 'node:tls';
import net from 'node:net';
import { readFileSync } from 'node:fs';
import { trace } from './trace.js';

// A pretend Kaiki server on your own computer: HTTPS with a test certificate
// for "localhost". It thinks for 150 ms before it answers, and sends the body
// in two parts, 60 ms apart, so every phase has a time you can check.
const cert = readFileSync(new URL('./test-cert.pem', import.meta.url));
const key = readFileSync(new URL('./test-key.pem', import.meta.url));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const BODY = '<!doctype html><title>Kaiki</title><h1>Kaiki ferries</h1><p>Next boat 08:15</p>\n';
let server, port, seen;
before(() => new Promise((resolve) => {
  server = tls.createServer({ cert, key, ALPNProtocols: ['http/1.1'] }, (socket) => {
    let text = '';
    socket.setEncoding('latin1');
    socket.on('data', async (c) => {
      text += c;
      if (!text.includes('\r\n\r\n') || seen.request) return;
      seen.request = text;
      seen.servername = socket.servername;
      await pause(150);
      socket.write(`HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: max-age=600\r\nContent-Length: ${BODY.length}\r\nConnection: close\r\n\r\n${BODY.slice(0, 30)}`);
      await pause(60);
      socket.end(BODY.slice(30));
    });
    socket.on('error', () => {});
  });
  server.listen(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
}));
after(() => server.close());

// A slow DNS: it answers 127.0.0.1 after 40 ms, like dns.lookup(name, callback)
const slowLookup = (name, options, callback) => {
  if (typeof options === 'function') callback = options;
  setTimeout(() => callback(null, '127.0.0.1', 4), 40);
};
const go = (path = '/timetable?day=mon', options = {}) => {
  seen = {};
  return trace(`https://localhost:${port}${path}`, { lookup: slowLookup, ca: cert, ...options });
};

test('it loads the page: address, status, headers and body size', { timeout: 5000 }, async () => {
  const r = await go();
  assert.equal(r.address, '127.0.0.1');
  assert.equal(r.status, 200);
  assert.equal(r.headers['content-type'], 'text/html; charset=utf-8');
  assert.equal(r.headers['cache-control'], 'max-age=600');
  assert.equal(r.bytes, BODY.length);
});

test('the request is a correct HTTP/1.1 request, with SNI and ALPN', { timeout: 5000 }, async () => {
  const r = await go();
  assert.match(seen.request, /^GET \/timetable\?day=mon HTTP\/1\.1\r\n/, 'the request line, with the query string');
  assert.match(seen.request, /\r\nHost: localhost(:\d+)?\r\n/i, 'a Host header');
  assert.equal(seen.servername, 'localhost', 'the name must be sent in the ClientHello (SNI)');
  assert.equal(r.protocol, 'TLSv1.3');
  assert.equal(r.alpn, 'http/1.1', 'offer ALPNProtocols: [\'http/1.1\']');
});

test('every phase is timed, in order, in milliseconds', { timeout: 5000 }, async () => {
  const r = await go();
  for (const k of ['dns', 'tcp', 'tls', 'wait', 'download', 'total']) {
    assert.equal(typeof r[k], 'number', k + ' is a number');
    assert.ok(r[k] >= 0, k + ' is not negative');
    assert.equal(Math.round(r[k] * 10) / 10, r[k], k + ' is rounded to 0.1 ms');
  }
  assert.ok(r.dns >= 35 && r.dns < 140, `the slow DNS takes about 40 ms, not ${r.dns}`);
  assert.ok(r.tls > 0, 'the TLS handshake takes some time');
  assert.ok(r.wait >= 140, `the server thinks for 150 ms before the first byte, so wait is about 150, not ${r.wait}`);
  assert.ok(r.download >= 50 && r.download < 400, `the body comes in two parts 60 ms apart, so download is about 60, not ${r.download}`);
  const sum = r.dns + r.tcp + r.tls + r.wait + r.download;
  assert.ok(Math.abs(r.total - sum) < 15, `total (${r.total}) is the whole time, about the sum of the phases (${sum.toFixed(1)})`);
});

test('a certificate it cannot trust is an error, not a page', { timeout: 5000 }, async () => {
  await assert.rejects(go('/', { ca: undefined }), 'without the test certificate, the server must not be trusted');
});

test('a closed port is an error too', { timeout: 5000 }, async () => {
  const free = net.createServer();
  await new Promise((r) => free.listen(0, '127.0.0.1', r));
  const closedPort = free.address().port;
  await new Promise((r) => free.close(r));
  await assert.rejects(trace(`https://localhost:${closedPort}/`, { lookup: slowLookup, ca: cert }), /ECONNREFUSED/);
});
