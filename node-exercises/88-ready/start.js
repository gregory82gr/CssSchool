import { createApp } from './server.js';

// Step 1: the host tells your server which port to use, in the PORT variable
const port = 3000;
const server = createApp();
server.listen(port, () => {
  console.log('Listening on http://localhost:' + port);
});

// Step 3: when the host stops the server, it sends SIGTERM.
// Stop taking new requests, close the open ones, then exit with code 0.
