import { createServer } from 'node:http';

const routes = [
  { id: 1, from: 'Piraeus', to: 'Naxos', depart: '07:25', price: 42 },
  { id: 2, from: 'Piraeus', to: 'Paros', depart: '07:30', price: 38 },
  { id: 3, from: 'Piraeus', to: 'Naxos', depart: '17:30', price: 45 },
  { id: 4, from: 'Rafina', to: 'Andros', depart: '08:00', price: 21 },
];

export function createApp() {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && url.pathname === '/routes') {
      const to = url.searchParams.get('to');
      const list = to ? routes.filter((route) => route.to === to) : routes;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(list));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}
