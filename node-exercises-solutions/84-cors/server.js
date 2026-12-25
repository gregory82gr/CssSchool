import { createServer } from 'node:http';

const routes = [
  { id: 1, to: 'Naxos', depart: '07:25', price: 42 },
  { id: 2, to: 'Paros', depart: '07:30', price: 38 },
];

// Allows pages from any other origin to call this API
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export function createApp() {
  const bookings = [];

  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    // Every answer gets the CORS headers
    for (const [name, value] of Object.entries(CORS)) res.setHeader(name, value);

    // The browser's question before the real request (the preflight)
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && pathname === '/routes') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(routes));
      return;
    }

    if (req.method === 'POST' && pathname === '/bookings') {
      req.setEncoding('utf8'); // never cut a letter in two
      let text = '';
      for await (const chunk of req) text += chunk;
      let data;
      try { data = JSON.parse(text); } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'The body is not valid JSON.' }));
        return;
      }
      const booking = { ...data, id: bookings.length + 1 };
      bookings.push(booking);
      res.writeHead(201, { 'Content-Type': 'application/json', Location: '/bookings/' + booking.id });
      res.end(JSON.stringify(booking));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}
