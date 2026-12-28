import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import tls from 'node:tls';
import { readFileSync } from 'node:fs';
import { checkSite } from './check.js';

// A TLS server on your own computer, with a test certificate for "localhost"
const cert = readFileSync(new URL('./test-cert.pem', import.meta.url));
const key = readFileSync(new URL('./test-key.pem', import.meta.url));
let server, port;
const names = []; // the names the server saw in the ClientHello (SNI)
before(() => new Promise((resolve) => {
  server = tls.createServer({ cert, key }, (socket) => { names.push(socket.servername); socket.end(); });
  server.listen(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
}));
after(() => server.close());

test('with its CA, the server is trusted, over TLS 1.3', { timeout: 5000 }, async () => {
  const r = await checkSite('127.0.0.1', port, { ca: cert, servername: 'localhost' });
  assert.equal(r.authorized, true);
  assert.equal(r.error, null);
  assert.equal(r.protocol, 'TLSv1.3');
  assert.equal(r.subject, 'localhost');
  assert.match(r.names, /DNS:localhost/);
});

test('the name is sent in the ClientHello (SNI)', { timeout: 5000 }, async () => {
  names.length = 0;
  await checkSite('127.0.0.1', port, { ca: cert, servername: 'localhost' });
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(names.length > 0, 'the server got a connection');
  assert.ok(names.every((n) => n === 'localhost'), 'the server must see the name localhost in the ClientHello, not ' + names.at(-1));
});

test('a certificate for another name is NOT trusted', { timeout: 5000 }, async () => {
  const r = await checkSite('127.0.0.1', port, { ca: cert, servername: 'shop.example' });
  assert.equal(r.authorized, false);
  assert.equal(r.error, 'ERR_TLS_CERT_ALTNAME_INVALID');
});

test('without the CA, a self-signed certificate is NOT trusted', { timeout: 5000 }, async () => {
  const r = await checkSite('127.0.0.1', port, { servername: 'localhost' });
  assert.equal(r.authorized, false);
  assert.match(String(r.error), /SELF_SIGNED/);
});
