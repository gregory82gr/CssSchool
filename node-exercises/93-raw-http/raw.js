import net from 'node:net';

// GET a page by speaking HTTP/1.1 yourself, over a plain TCP connection.
// Resolves to { status, statusText, headers, body }
export function rawGet(url) {
  const { hostname, host, port, pathname, search } = new URL(url);
  return new Promise((resolve, reject) => {
    const socket = net.connect(Number(port) || 80, hostname);
    socket.setTimeout(3000, () => socket.destroy(new Error('No answer: did you send the whole request, with the empty line at the end?')));
    const chunks = [];
    socket.on('connect', () => {
      // 1. Write the request: request line, Host, Connection: close, empty line.
      //    Every line ends with \r\n.
    });
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.on('end', () => resolve(parse(Buffer.concat(chunks).toString('utf8'))));
    socket.on('error', reject);
  });
}

// 2-4. Turn the text of an answer into { status, statusText, headers, body }
export function parse(text) {
  // Your code here
}
