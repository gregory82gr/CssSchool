import dgram from 'node:dgram';

// 1. The question, as bytes (RFC 1035):
//    header: id, flags 0x0100 (recursion desired), 1 question, 0, 0, 0   (2 bytes each)
//    question: the name as labels (length byte + letters), a 0 byte, type A = 1, class IN = 1
export function buildQuery(id, name) {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(id, 0);
  header.writeUInt16BE(0x0100, 2);
  header.writeUInt16BE(1, 4);
  const labels = name.split('.').filter(Boolean)
    .flatMap((label) => [Buffer.from([label.length]), Buffer.from(label, 'ascii')]);
  const end = Buffer.from([0, 0, 1, 0, 1]); // end of the name, type A, class IN
  return Buffer.concat([header, ...labels, end]);
}

// Ready: returns where the field after a name starts.
// A name is labels ending with a 0 byte, or ends with a 2-byte pointer
// (the top two bits are 1) to a name written earlier in the message.
export function skipName(buf, at) {
  while (true) {
    const length = buf[at];
    if (length === 0) return at + 1;
    if ((length & 0xc0) === 0xc0) return at + 2;
    at += 1 + length;
  }
}

// 2. Read an answer: { id, rcode, answers: [{ address, ttl }] }, only A records
export function parseAnswer(buf) {
  const id = buf.readUInt16BE(0);
  const rcode = buf.readUInt16BE(2) & 0x0f;
  const questions = buf.readUInt16BE(4);
  const count = buf.readUInt16BE(6);
  let at = 12;
  for (let i = 0; i < questions; i++) at = skipName(buf, at) + 4; // name, type, class
  const answers = [];
  for (let i = 0; i < count; i++) {
    at = skipName(buf, at);
    const type = buf.readUInt16BE(at);
    const ttl = buf.readUInt32BE(at + 4);
    const length = buf.readUInt16BE(at + 8);
    at += 10;
    if (type === 1 && length === 4) answers.push({ address: [...buf.subarray(at, at + 4)].join('.'), ttl });
    at += length;
  }
  return { id, rcode, answers };
}

// Ready: send one question over UDP and wait for the answer with the same id
export function lookup(name, { host = '127.0.0.1', port = 53, timeout = 2000 } = {}) {
  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket('udp4');
    const id = Math.floor(Math.random() * 65536);
    const timer = setTimeout(() => { socket.close(); reject(new Error('No answer in time')); }, timeout);
    socket.on('message', (message) => {
      const answer = parseAnswer(message);
      if (answer.id !== id) return; // not the answer to our question: ignore it
      clearTimeout(timer);
      socket.close();
      resolve(answer);
    });
    socket.send(buildQuery(id, name), port, host, (err) => {
      if (err) { clearTimeout(timer); socket.close(); reject(err); }
    });
  });
}
