import { createServer } from './server.js';

const port = Number(process.env.PORT) || 7007;
createServer().listen(port, () => {
  console.log('Echo server on port ' + port + '. Try: nc localhost ' + port + '  (stop with Ctrl+C)');
});
