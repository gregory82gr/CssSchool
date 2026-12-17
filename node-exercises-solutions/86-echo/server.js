import net from 'node:net';

// A line-based echo server: every line comes back as "echo: <line>"
export function createServer() {
  return net.createServer((socket) => {
    socket.setEncoding('utf8'); // keeps half a letter until the rest arrives
    let buffered = '';
    socket.on('data', (chunk) => {
      buffered += chunk;
      let end;
      while ((end = buffered.indexOf('\n')) !== -1) {
        const line = buffered.slice(0, end).replace(/\r$/, '');
        buffered = buffered.slice(end + 1);
        if (line === 'bye') {
          socket.end('bye!\n');
          return;
        }
        socket.write('echo: ' + line + '\n');
      }
    });
    socket.on('error', () => {}); // a client that disappears must not crash the server
  });
}
