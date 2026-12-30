// Run with: node --env-file=.env server.js
import { createServer } from 'node:http';

const port = Number(process.env.PORT) || 3000;
const hasKey = Boolean(process.env.API_KEY);

createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, partnerApi: hasKey ? 'connected' : 'no key' }));
}).listen(port, () => console.log('Listening on http://localhost:' + port));
