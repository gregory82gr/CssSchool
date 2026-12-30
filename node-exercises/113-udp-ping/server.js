import dgram from 'node:dgram';

// A UDP echo server: every datagram goes back to where it came from.
export function createServer() {
  const socket = dgram.createSocket('udp4');
  socket.on('message', (message, from) => socket.send(message, from.port, from.address));
  return socket;
}

// Run it directly: node server.js
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT) || 7008;
  createServer().bind(port, () => console.log('UDP echo server on port ' + port + '  (stop with Ctrl+C)'));
}
