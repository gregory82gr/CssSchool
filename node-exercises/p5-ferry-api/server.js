import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { checkBooking } from './check.js';
import { loadBookings, saveBookings } from './storage.js';

const PUBLIC = join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };

// Sends JSON. Every error has the shape { error: '…' }, with errors: { field: '…' } for forms
function send(res, status, data, headers = {}) {
  if (status === 204) {
    res.writeHead(204, headers);
    res.end();
    return;
  }
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

// Reads the JSON body of a request. Bad JSON throws a SyntaxError.
async function readJson(req) {
  req.setEncoding('utf8'); // never cut a letter in two
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text || '{}') ?? {}; // null is valid JSON too: treat it as an empty body
}

// Step 5: sends a file from public/ and gives back true, or gives back false if there is none
async function sendFile(res, pathname) {
  // Your code here
  return false;
}

export async function createApp({ dataDir = join(import.meta.dirname, 'data') } = {}) {
  const routes = JSON.parse(await readFile(join(dataDir, 'routes.json'), 'utf8'));
  const bookingsFile = join(dataDir, 'bookings.json');
  const bookings = await loadBookings(bookingsFile);

  // Seats still free on a route
  const seatsLeft = (route) => route.seats - bookings
    .filter((b) => b.routeId === route.id)
    .reduce((sum, b) => sum + b.seats, 0);
  const withSeats = (route) => ({ ...route, seatsLeft: seatsLeft(route) });

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const { pathname } = url;

      // Step 1: GET /api/routes (with from, to and sort) and GET /api/routes/:id

      // Step 2: POST /api/bookings

      // Step 3: GET, PATCH and DELETE /api/bookings/:id

      if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found' });

      // Step 5: the page
      if (req.method === 'GET' && (await sendFile(res, pathname))) return;
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
