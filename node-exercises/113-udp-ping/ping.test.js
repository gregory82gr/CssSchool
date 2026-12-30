import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import dgram from 'node:dgram';
import { ping } from './ping.js';

// A kind echo server, and an unkind one: it drops "ping 2" and "ping 4", and answers "ping 3" 400 ms late.
let kind, unkind;
const timers = [];
const start = (handler) => new Promise((resolve) => {
  const s = dgram.createSocket('udp4');
  s.on('message', (m, from) => handler(s, m, from));
  s.bind(0, '127.0.0.1', () => resolve(s));
});
before(async () => {
  kind = await start((s, m, from) => s.send(m, from.port, from.address));
  unkind = await start((s, m, from) => {
    const text = m.toString();
    if (text === 'ping 2' || text === 'ping 4') return; // dropped
    if (text === 'ping 3') { timers.push(setTimeout(() => s.send(m, from.port, from.address), 400)); return; } // too late
    s.send(m, from.port, from.address);
  });
});
after(() => { timers.forEach(clearTimeout); kind.close(); unkind.close(); });

test('every ping is answered on a good line', { timeout: 5000 }, async () => {
  const r = await ping('127.0.0.1', kind.address().port, { count: 4, timeout: 500 });
  assert.ok(r, 'ping() must return an object');
  assert.equal(r.sent, 4);
  assert.equal(r.received, 4);
  assert.equal(r.lost, 0);
  assert.equal(r.rtts.length, 4);
  assert.ok(r.rtts.every((ms) => typeof ms === 'number' && ms >= 0 && ms < 500), 'every rtt is a time in ms');
});

test('a dropped ping counts as lost after the timeout', { timeout: 5000 }, async () => {
  const t0 = Date.now();
  const r = await ping('127.0.0.1', unkind.address().port, { count: 2, timeout: 300 });
  assert.equal(r.sent, 2);
  assert.equal(r.received, 1);
  assert.equal(r.lost, 1);
  assert.equal(r.rtts[1], null);
  assert.ok(Date.now() - t0 >= 280, 'it waited for the timeout before giving up');
});

test('a late answer is not mistaken for the next one', { timeout: 5000 }, async () => {
  // ping 3 is answered after 400 ms, while we already wait for ping 4 (timeout 300 ms),
  // whose own answer never comes. The late "ping 3" must not count as the answer to ping 4.
  const r = await ping('127.0.0.1', unkind.address().port, { count: 5, timeout: 300 });
  assert.deepEqual(r.rtts.map((ms) => ms !== null), [true, false, false, false, true]);
  assert.equal(r.received, 2);
  assert.equal(r.lost, 3);
});

test('the pings are sent as "ping 1", "ping 2", …', { timeout: 5000 }, async () => {
  const seen = [];
  const spy = await start((s, m, from) => { seen.push(m.toString()); s.send(m, from.port, from.address); });
  await ping('127.0.0.1', spy.address().port, { count: 3, timeout: 300 });
  spy.close();
  assert.deepEqual(seen, ['ping 1', 'ping 2', 'ping 3']);
});
