import { createServer } from 'node:http';

const routes = [
  { id: 1, from: 'Piraeus', to: 'Naxos', depart: '07:25' },
  { id: 2, from: 'Piraeus', to: 'Paros', depart: '09:00' },
];

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}

export function createApp() {
  return createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && pathname === '/routes') return send(res, 200, routes);
    // Step 2: GET /health answers 200 { "status": "ok" }
    if (req.method === 'GET' && pathname === '/health') return send(res, 200, { status: 'ok' });

    send(res, 404, { error: 'Not found.' });
  });
}
