// The API of step 4, and in step 6 also the page. Both come from the same address.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, sep } from 'node:path';
import { checkSearch, checkBooking } from './check.js';

const HTTP = { NO_FERRY: 404, GONE: 409, FULL: 409 }; // the errors of the store

const PUBLIC = join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
const LIMIT = 10_000; // bytes: a booking is much shorter

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > LIMIT) throw Object.assign(new Error('The body is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') ?? {}; // null is valid JSON, too
}

// Sends a file from public/. Gives back false if there is none, also for addresses with ..
async function sendFile(res, pathname) {
  const file = join(PUBLIC, decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(PUBLIC + sep) || !TYPES[extname(file)]) return false;
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] });
    res.end(body);
    return true;
  } catch (err) {
    if (['ENOENT', 'EISDIR', 'ENOTDIR'].includes(err.code)) return false;
    throw err;
  }
}

export function createApp({ store }) {
  // One line for each address: a pattern, and what each method does
  const routes = [
    [/^\/health$/, {
      GET: (req, res) => send(res, 200, { status: 'ok' }), // the host asks this all day long
    }],
    [/^\/api\/ports$/, {
      GET: (req, res) => send(res, 200, store.ports()),
    }],
    [/^\/api\/departures$/, {
      GET: (req, res, url) => {
        const query = Object.fromEntries(url.searchParams);
        const errors = checkSearch(query);
        if (Object.keys(errors).length > 0) return send(res, 400, { error: 'Please check your search.', errors });
        send(res, 200, store.search(query));
      },
    }],
    [/^\/api\/bookings$/, {
      POST: async (req, res) => {
        const body = await readJson(req);
        const errors = checkBooking(body);
        if (Object.keys(errors).length > 0) return send(res, 400, { error: 'Please check the form.', errors });
        const booking = store.book({ ...body, name: body.name.trim(), email: body.email.trim() });
        send(res, 201, booking, { Location: '/api/bookings/' + booking.code });
      },
    }],
    [/^\/api\/bookings\/([^/]+)$/, {
      GET: (req, res, url, code) => answerBooking(res, store.find(code)),
      DELETE: (req, res, url, code) => answerBooking(res, store.cancel(code)),
    }],
  ];
  const answerBooking = (res, booking) => (booking
    ? send(res, 200, booking)
    : send(res, 404, { error: 'There is no booking with this code.' }));

  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'"); // only our own files, nothing inline
    try {
      const url = new URL(req.url, 'http://localhost');
      for (const [pattern, methods] of routes) {
        const match = url.pathname.match(pattern);
        if (!match) continue;
        if (!Object.hasOwn(methods, req.method)) {
          const allow = Object.keys(methods).join(', ');
          return send(res, 405, { error: 'Use ' + allow + ' here.' }, { Allow: allow });
        }
        return await methods[req.method](req, res, url, decodeURIComponent(match[1] ?? ''));
      }
      if (!url.pathname.startsWith('/api/') && req.method === 'GET' && (await sendFile(res, url.pathname))) return;
      send(res, 404, { error: 'Not found.' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      if (err instanceof URIError) return send(res, 400, { error: 'This address is not valid.' });
      if (err.status === 413) return send(res, 413, { error: err.message });
      if (err.code === 'FULL') return send(res, 409, { error: err.left === 0 ? 'This ferry is full.' : `Only ${err.left} ${err.left === 1 ? 'seat is' : 'seats are'} left on this ferry.`, left: err.left });
      if (Object.hasOwn(HTTP, err.code)) return send(res, HTTP[err.code], { error: err.message });
      console.error(err); // for us, in the log
      send(res, 500, { error: 'Something went wrong.' }); // for everybody else
    }
  });
}
