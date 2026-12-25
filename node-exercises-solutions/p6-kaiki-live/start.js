import { createApp } from './server.js';

const port = Number(process.env.PORT) || 3000;
const server = await createApp();
server.listen(port, () => {
  console.log('Kaiki is running on http://localhost:' + port + '  (stop with Ctrl+C)');
});

// The host stops the server with SIGTERM, Ctrl+C sends SIGINT:
// stop taking new requests, close the open ones, then end
function stop() {
  server.close(() => process.exit(0));
  setTimeout(() => server.closeAllConnections(), 5000).unref(); // wait 5 seconds at most
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
