import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { createChat } from './chat.js';

let server, port;
const open = new Set(); // the server's side of every connection, closed at the end
before(() => new Promise((resolve) => {
  server = createChat();
  server.on('connection', (s) => { open.add(s); s.on('close', () => open.delete(s)); });
  server.listen(0, '127.0.0.1', () => { port = server.address().port; resolve(); });
}));
after(() => { for (const s of open) s.destroy(); server.close(); });

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// A client that keeps everything the server sent it in .text
async function join(name) {
  const socket = net.connect(port, '127.0.0.1');
  socket.setNoDelay(true);
  const c = { socket, text: '', closed: false };
  socket.setEncoding('utf8');
  socket.on('data', (t) => { c.text += t; });
  socket.on('close', () => { c.closed = true; });
  await new Promise((r) => socket.once('connect', r));
  await pause(30);
  if (name) { socket.write(name + '\n'); await pause(40); }
  return c;
}
const bye = async (...clients) => { for (const c of clients) c.socket.destroy(); await pause(40); };

test('a new client is welcomed and asked for a name', { timeout: 3000 }, async () => {
  const a = await join();
  assert.equal(a.text, 'Welcome to the Kaiki chat. Your name?\n');
  a.socket.write('Eleni\n');
  await pause(40);
  assert.match(a.text, /Hello, Eleni\. Type a message, \/who or \/quit\.\n$/);
  await bye(a);
});

test('a message goes to the others, not back to the sender', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  a.text = b.text = '';
  a.socket.write('The 08:15 boat is late\n');
  await pause(60);
  assert.equal(b.text, 'Eleni: The 08:15 boat is late\n');
  assert.equal(a.text, '');
  await bye(a, b);
});

test('others hear when someone joins', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  a.text = '';
  const b = await join('Nikos');
  assert.equal(a.text, '* Nikos joined\n');
  await bye(a, b);
});

test('a line cut in two pieces is still ONE message', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  b.text = '';
  a.socket.write('Is the boat to Ser');
  await pause(80);
  a.socket.write('ifos on time?\n');
  await pause(80);
  assert.equal(b.text, 'Eleni: Is the boat to Serifos on time?\n', 'collect the bytes until a whole line has arrived');
  await bye(a, b);
});

test('two lines in one piece are TWO messages, and CR LF is fine', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  b.text = '';
  a.socket.write('Yes\r\nGate 3\r\n');
  await pause(80);
  assert.equal(b.text, 'Eleni: Yes\nEleni: Gate 3\n');
  await bye(a, b);
});

test('Greek text cut in the middle of a letter arrives whole', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  b.text = '';
  const bytes = Buffer.from('Καλημέρα\n'); // Greek letters are 2 bytes each in UTF-8
  a.socket.write(bytes.subarray(0, 3));
  await pause(80);
  a.socket.write(bytes.subarray(3));
  await pause(80);
  assert.equal(b.text, 'Eleni: Καλημέρα\n');
  await bye(a, b);
});

test('/who lists everyone online, and /quit says goodbye and closes', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  a.text = '';
  a.socket.write('/who\n');
  await pause(60);
  assert.equal(a.text, '* Online: Eleni, Nikos\n');
  b.text = '';
  a.socket.write('/quit\n');
  await pause(80);
  assert.match(a.text, /\* Bye\n$/);
  assert.equal(a.closed, true, '/quit closes the connection');
  assert.equal(b.text, '* Eleni left\n');
  await bye(b);
});

test('others hear when someone just closes the connection', { timeout: 3000 }, async () => {
  const a = await join('Eleni');
  const b = await join('Nikos');
  a.text = '';
  b.socket.destroy();
  await pause(80);
  assert.equal(a.text, '* Nikos left\n');
  await bye(a);
});
