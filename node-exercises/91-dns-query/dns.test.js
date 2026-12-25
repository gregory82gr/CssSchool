import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import dgram from 'node:dgram';
import { buildQuery, parseAnswer, lookup } from './dns.js';

// A pretend DNS server for the tests: it knows one name.
const KNOWN = 'gregory82gr.github.io';
const ADDRESSES = ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'];

function nameAt(buf, at) {
  const labels = [];
  while (buf[at] !== 0) { labels.push(buf.subarray(at + 1, at + 1 + buf[at]).toString('ascii')); at += 1 + buf[at]; }
  return { name: labels.join('.'), end: at + 1 };
}
const u16 = (n) => [(n >> 8) & 255, n & 255];
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
// An answer: the header, the question copied, then records. Names are pointers to byte 12 (0xC00C).
function answerFor(query, records, rcode = 0) {
  const { end } = nameAt(query, 12);
  const question = query.subarray(12, end + 4);
  const head = [...query.subarray(0, 2), 0x81, 0x80 | rcode, ...u16(1), ...u16(records.length), 0, 0, 0, 0];
  const body = records.flatMap((r) => [0xc0, 0x0c, ...u16(r.type), 0, 1, ...u32(r.ttl), ...u16(r.data.length), ...r.data]);
  return Buffer.from([...head, ...question, ...body]);
}

let server, port;
const seen = [];
before(() => new Promise((resolve) => {
  server = dgram.createSocket('udp4');
  server.on('message', (query, from) => {
    seen.push(query);
    const { name } = nameAt(query, 12);
    const reply = name === KNOWN
      ? answerFor(query, ADDRESSES.map((a) => ({ type: 1, ttl: 3600, data: a.split('.').map(Number) })))
      : answerFor(query, [], 3);
    server.send(reply, from.port, from.address);
  });
  server.bind(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
}));
after(() => server.close());

test('the question for gregory82gr.github.io is 39 bytes, as on the wire', () => {
  const q = buildQuery(0x3f2a, KNOWN);
  assert.ok(Buffer.isBuffer(q), 'buildQuery must return a Buffer');
  assert.equal(q.toString('hex'),
    '3f2a' + '0100' + '0001' + '0000' + '0000' + '0000' +
    '0b' + Buffer.from('gregory82gr').toString('hex') + '06' + Buffer.from('github').toString('hex') + '02' + Buffer.from('io').toString('hex') + '00' +
    '0001' + '0001');
  assert.equal(q.length, 39);
});

test('the id is written big-endian, for any id', () => {
  assert.equal(buildQuery(1, 'a.io').subarray(0, 2).toString('hex'), '0001');
  assert.equal(buildQuery(0xbeef, 'a.io').subarray(0, 2).toString('hex'), 'beef');
});

test('an answer with four A records is read: addresses and TTL', () => {
  const answer = parseAnswer(answerFor(buildQuery(0x1234, KNOWN), ADDRESSES.map((a) => ({ type: 1, ttl: 3600, data: a.split('.').map(Number) }))));
  assert.deepEqual(answer, { id: 0x1234, rcode: 0, answers: ADDRESSES.map((address) => ({ address, ttl: 3600 })) });
});

test('records that are not A records (such as a CNAME) are skipped', () => {
  const cname = [3, ...Buffer.from('www'), 0xc0, 0x0c]; // "www" + pointer to the name in the question
  const answer = parseAnswer(answerFor(buildQuery(7, 'example.io'), [
    { type: 5, ttl: 300, data: cname },
    { type: 1, ttl: 60, data: [192, 0, 2, 10] },
  ]));
  assert.deepEqual(answer.answers, [{ address: '192.0.2.10', ttl: 60 }]);
});

test('“no such name” has rcode 3 and no answers', () => {
  const answer = parseAnswer(answerFor(buildQuery(9, 'nothing.example'), [], 3));
  assert.equal(answer.rcode, 3);
  assert.deepEqual(answer.answers, []);
});

test('lookup() asks the pretend server over UDP and gets the four addresses', async () => {
  const answer = await lookup(KNOWN, { port, timeout: 1500 });
  assert.equal(answer.rcode, 0);
  assert.deepEqual(answer.answers.map((a) => a.address), ADDRESSES);
  assert.equal(seen.at(-1).readUInt16BE(4), 1, 'one question');
});
