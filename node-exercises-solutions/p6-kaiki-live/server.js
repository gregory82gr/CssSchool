import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { checkBooking } from './check.js';
import { loadBookings, saveBookings } from './storage.js';

const PUBLIC = join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
// Step 3: allow only the origin in process.env.ALLOWED_ORIGIN (http://localhost:5500 when it is not set).
// Read the variable inside createApp, so it is read when the app starts.
const CORS = {
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type',
};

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
// Step 2: stop at 10 000 bytes with an error of status 413 (chapter 105)
async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 10_000) {
      const error = new Error('The body is too large.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') ?? {}; // null is valid JSON too: treat it as an empty body
}

// Step 5: sends a file from public/, or a 404
async function sendFile(res, pathname) {
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (name.includes('..') || !TYPES[extname(name)]) return false;
  try {
    const body = await readFile(join(PUBLIC, name));
    res.writeHead(200, { 'Content-Type': TYPES[extname(name)] });
    res.end(body);
    return true;
  } catch (err) {
    if (err.code === 'ENOENT') return false;
    throw err;
  }
}

// Step 3: when no dataDir is given, use process.env.DATA_DIR, and the data folder when it is not set
export async function createApp({ dataDir = process.env.DATA_DIR || join(import.meta.dirname, 'data') } = {}) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:5500';
  const routes = JSON.parse(await readFile(join(dataDir, 'routes.json'), 'utf8'));
  const bookingsFile = join(dataDir, 'bookings.json');
  const bookings = await loadBookings(bookingsFile);

  // Seats still free on a route
  const seatsLeft = (route) => route.seats - bookings
    .filter((b) => b.routeId === route.id)
    .reduce((sum, b) => sum + b.seats, 0);
  const withSeats = (route) => ({ ...route, seatsLeft: seatsLeft(route) });

  return createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    for (const [name, value] of Object.entries(CORS)) res.setHeader(name, value);
    // Step 2: X-Content-Type-Options: nosniff on every answer
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      if (req.method === 'OPTIONS') return send(res, 204);
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { status: 'ok' });
      const { pathname } = url;
      const routeMatch = pathname.match(/^\/api\/routes\/(\d+)$/);
      const bookingMatch = pathname.match(/^\/api\/bookings\/(\d+)$/);

      // Step 1: the routes
      if (pathname === '/api/routes' && req.method === 'GET') {
        const from = url.searchParams.get('from');
        const to = url.searchParams.get('to');
        const sort = url.searchParams.get('sort') || 'depart';
        if (!['depart', 'price', 'hours'].includes(sort)) return send(res, 400, { error: 'Sort by depart, price or hours.' });
        const list = routes
          .filter((r) => !from || r.from === from)
          .filter((r) => !to || r.to === to)
          .sort((a, b) => (sort === 'depart' ? a.depart.localeCompare(b.depart) : a[sort] - b[sort]))
          .map(withSeats);
        return send(res, 200, list);
      }
      if (routeMatch && req.method === 'GET') {
        const route = routes.find((r) => r.id === Number(routeMatch[1]));
        if (!route) return send(res, 404, { error: 'There is no route ' + routeMatch[1] + '.' });
        return send(res, 200, withSeats(route));
      }

      // Step 2: create a booking
      if (pathname === '/api/bookings' && req.method === 'POST') {
        const body = await readJson(req);
        const errors = checkBooking(body);
        const route = routes.find((r) => r.id === Number(body.routeId));
        if (!route) errors.routeId = 'Choose a ferry.';
        if (Object.keys(errors).length > 0) return send(res, 400, { error: 'Please check the form.', errors });
        const seats = Number(body.seats);
        const left = seatsLeft(route);
        if (seats > left) return send(res, 409, { error: 'Only ' + left + ' seats are left on this ferry.' });
        const id = bookings.reduce((max, b) => Math.max(max, b.id), 0) + 1;
        const booking = { id, routeId: route.id, name: String(body.name).trim(), email: String(body.email).trim(), seats };
        bookings.push(booking);
        await saveBookings(bookingsFile, bookings);
        return send(res, 201, booking, { Location: '/api/bookings/' + id });
      }

      // Step 3: read, change and cancel a booking
      if (bookingMatch) {
        const id = Number(bookingMatch[1]);
        const booking = bookings.find((b) => b.id === id);
        if (!booking) return send(res, 404, { error: 'There is no booking ' + id + '.' });

        if (req.method === 'GET') return send(res, 200, booking);

        if (req.method === 'PATCH') {
          const changes = await readJson(req);
          const updated = { ...booking, ...changes, id, routeId: booking.routeId };
          const errors = checkBooking(updated);
          if (Object.keys(errors).length > 0) return send(res, 400, { error: 'Please check the form.', errors });
          const seats = Number(updated.seats);
          const left = seatsLeft(routes.find((r) => r.id === booking.routeId)) + booking.seats;
          if (seats > left) return send(res, 409, { error: 'Only ' + left + ' seats are left on this ferry.' });
          Object.assign(booking, { name: String(updated.name).trim(), email: String(updated.email).trim(), seats });
          await saveBookings(bookingsFile, bookings);
          return send(res, 200, booking);
        }

        if (req.method === 'DELETE') {
          bookings.splice(bookings.indexOf(booking), 1);
          await saveBookings(bookingsFile, bookings);
          return send(res, 204);
        }
        return send(res, 405, { error: 'Use GET, PATCH or DELETE here.' }, { Allow: 'GET, PATCH, DELETE' });
      }

      if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found' });

      // Step 5: the page
      if (req.method === 'GET' && (await sendFile(res, pathname))) return;
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      // Step 2: an error with status 413 answers 413 { "error": "The body is too large." }
      if (err.status === 413) return send(res, 413, { error: err.message });
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
