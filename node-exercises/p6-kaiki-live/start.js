import { createApp } from './server.js';

const port = Number(process.env.PORT) || 3000;
const server = await createApp();
server.listen(port, () => {
  console.log('Kaiki is running on http://localhost:' + port + '  (stop with Ctrl+C)');
});

// Step 3: the host stops the server with SIGTERM: stop cleanly then too
// Ctrl+C: stop taking new requests, then end
process.on('SIGINT', () => {
  server.close(() => process.exit(0));
  setTimeout(() => server.closeAllConnections(), 5000).unref(); // wait 5 seconds at most
});
