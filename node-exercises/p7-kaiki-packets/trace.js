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
  const t0 = performance.now();

  // 1. DNS: turn hostname into an address with lookup(hostname, callback)

  // 2. TCP: net.connect to that address, port 443 unless the URL has one

  // 3. TLS: tls.connect over that socket, with servername (SNI)
  //    and ALPNProtocols ['http/1.1']. Do NOT turn off certificate checks!

  // 4. HTTP/1.1: write the request (Host and Connection: close), note when the
  //    first byte of the answer arrives, and collect everything until the end

  // 5. Split the answer into status line, headers and body, and resolve
  throw new Error('trace() is not written yet');
}
