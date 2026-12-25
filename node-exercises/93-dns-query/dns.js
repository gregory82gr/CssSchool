import dgram from 'node:dgram';

// 1. The question, as bytes (RFC 1035):
//    header: id, flags 0x0100 (recursion desired), 1 question, 0, 0, 0   (2 bytes each)
//    question: the name as labels (length byte + letters), a 0 byte, type A = 1, class IN = 1
export function buildQuery(id, name) {
  // Your code here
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
  // Your code here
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
