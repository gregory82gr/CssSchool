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
      socket.write(
        `GET ${pathname}${search} HTTP/1.1\r\n` +
        `Host: ${host}\r\n` +
        'Connection: close\r\n' +
        '\r\n',
      );
    });
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.on('end', () => resolve(parse(Buffer.concat(chunks).toString('utf8'))));
    socket.on('error', reject);
  });
}

// 2-4. Turn the text of an answer into { status, statusText, headers, body }
export function parse(text) {
  const split = text.indexOf('\r\n\r\n');
  const head = text.slice(0, split);
  const body = text.slice(split + 4);
  const [statusLine, ...lines] = head.split('\r\n');
  const [, code, ...words] = statusLine.split(' ');
  const headers = {};
  for (const line of lines) {
    const colon = line.indexOf(':');
    headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
  }
  return { status: Number(code), statusText: words.join(' '), headers, body };
}
