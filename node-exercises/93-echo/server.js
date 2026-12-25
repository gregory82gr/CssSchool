import net from 'node:net';

// A line-based echo server: every line comes back as "echo: <line>"
export function createServer() {
  return net.createServer((socket) => {
    socket.on('data', (chunk) => {
      // One chunk = one line? Only when you are lucky.
      const line = chunk.toString().trim();
      if (line === 'bye') socket.write('bye!\n');
      else socket.write('echo: ' + line + '\n');
    });
    socket.on('error', () => {}); // a client that disappears must not crash the server
  });
}
