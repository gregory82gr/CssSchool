import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { createServer } from './server.js';

let server, port;
before(() => new Promise((resolve) => {
  server = createServer();
  server.listen(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
}));
after(() => server.close());

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// Connect, send the pieces with pauses between them (so they arrive as separate chunks),
// and collect everything the server sends until it closes or 600 ms pass.
async function talk(pieces) {
  const socket = net.connect(port, '127.0.0.1');
  socket.setNoDelay(true);
  await new Promise((r) => socket.once('connect', r));
  const got = [];
  let closed = false;
  socket.on('data', (c) => got.push(c));
  const ended = new Promise((r) => socket.once('close', () => { closed = true; r(); }));
  for (const p of pieces) { socket.write(p); await pause(40); }
  await Promise.race([ended, pause(600)]);
  socket.destroy();
  return { text: Buffer.concat(got).toString('utf8'), closed };
}

test('one line, sent at once', async () => {
  const { text } = await talk(['hello\n']);
  assert.equal(text, 'echo: hello\n');
});

test('a line cut in three pieces comes back once, whole', async () => {
  const { text } = await talk(['hel', 'lo wor', 'ld\n']);
  assert.equal(text, 'echo: hello world\n');
});

test('two lines in one chunk give two answers', async () => {
  const { text } = await talk(['one\ntwo\n']);
  assert.equal(text, 'echo: one\necho: two\n');
});

test('nothing is answered before the end of the line', async () => {
  const { text } = await talk(['no newline yet']);
  assert.equal(text, '');
});

test('\\r\\n line ends work too', async () => {
  const { text } = await talk(['from telnet\r\n']);
  assert.equal(text, 'echo: from telnet\n');
});

test('a Greek letter cut between two chunks is not broken', async () => {
  const bytes = Buffer.from('καλημέρα\n'); // κ and α are 2 bytes each
  const { text } = await talk([bytes.subarray(0, 3), bytes.subarray(3)]); // cut inside the α
  assert.equal(text, 'echo: καλημέρα\n');
});

test('bye answers bye! and closes the connection', async () => {
  const { text, closed } = await talk(['hi\nbye\n']);
  assert.equal(text, 'echo: hi\nbye!\n');
  assert.ok(closed, 'the server must close the connection after bye');
});
