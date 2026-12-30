import dns from 'node:dns';
import net from 'node:net';
import tls from 'node:tls';

// Load one page over HTTPS by hand, layer by layer, and time every phase,
// like the Timing tab of DevTools (chapter 103) and the waterfall of step 1.
//
// Resolves to an object with:
//   address   the IP address that DNS gave, such as '185.199.108.153'
//   dns, tcp, tls, wait, download, total   milliseconds, rounded to 0.1
//   protocol  the TLS version, such as 'TLSv1.3'
//   alpn      the protocol the server chose in the handshake: 'http/1.1'
//   status    the HTTP status code, as a number
//   headers   the response headers, names in lower case
//   bytes     the size of the body in bytes
//
// options.lookup: a function like dns.lookup. The tests give their own, slow on purpose.
// options.ca: an extra certificate to trust. The tests use a test certificate.
export async function trace(url, { lookup = dns.lookup, ca } = {}) {
  const { hostname, port, pathname, search } = new URL(url);
  const round = (ms) => Math.round(ms * 10) / 10;
  const t0 = performance.now();

  // 1. DNS
  const address = await new Promise((resolve, reject) => {
    lookup(hostname, (err, addr) => (err ? reject(err) : resolve(addr)));
  });
  const t1 = performance.now();

  // 2. TCP: the three-way handshake (chapter 112)
  const raw = await new Promise((resolve, reject) => {
    const s = net.connect(Number(port) || 443, address, () => resolve(s));
    s.once('error', reject);
  });
  const t2 = performance.now();

  // 3. TLS over that TCP connection (chapter 114)
  const socket = await new Promise((resolve, reject) => {
    const s = tls.connect({ socket: raw, servername: hostname, ALPNProtocols: ['http/1.1'], ca: ca ? [...tls.rootCertificates, ca] : undefined }, () => resolve(s));
    s.once('error', (err) => { raw.destroy(); reject(err); });
  });
  const t3 = performance.now();

  // 4. HTTP/1.1 (chapter 115)
  socket.write(`GET ${pathname}${search} HTTP/1.1\r\nHost: ${hostname}\r\nUser-Agent: kaiki-trace\r\nAccept: */*\r\nConnection: close\r\n\r\n`);
  let t4;
  const chunks = [];
  await new Promise((resolve, reject) => {
    socket.on('data', (c) => { t4 ??= performance.now(); chunks.push(c); });
    socket.on('end', resolve);
    socket.on('error', reject);
  });
  const t5 = performance.now();

  // 5. Status line, headers, body
  const all = Buffer.concat(chunks);
  const split = all.indexOf('\r\n\r\n');
  const [statusLine, ...lines] = all.subarray(0, split).toString('latin1').split('\r\n');
  const headers = {};
  for (const line of lines) {
    const i = line.indexOf(':');
    headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  const result = {
    address,
    dns: round(t1 - t0), tcp: round(t2 - t1), tls: round(t3 - t2),
    wait: round(t4 - t3), download: round(t5 - t4), total: round(t5 - t0),
    protocol: socket.getProtocol(),
    alpn: socket.alpnProtocol,
    status: Number(statusLine.split(' ')[1]),
    headers,
    bytes: all.length - split - 4,
  };
  socket.destroy();
  return result;
}
