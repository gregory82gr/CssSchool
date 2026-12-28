// Step 4: the API. It turns requests into questions to the store, and answers into JSON.
import { createServer } from 'node:http';
import { checkSearch, checkBooking } from './check.js';

const HTTP = { NO_FERRY: 404, GONE: 409, FULL: 409 }; // the errors of the store

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') ?? {}; // null is valid JSON, too
}

export function createApp({ store }) {
  // One line for each address: a pattern, and what each method does
  const routes = [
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
      send(res, 404, { error: 'Not found.' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      if (err instanceof URIError) return send(res, 400, { error: 'This address is not valid.' });
      if (err.code === 'FULL') return send(res, 409, { error: err.left === 0 ? 'This ferry is full.' : `Only ${err.left} ${err.left === 1 ? 'seat is' : 'seats are'} left on this ferry.`, left: err.left });
      if (Object.hasOwn(HTTP, err.code)) return send(res, HTTP[err.code], { error: err.message });
      console.error(err); // for us, in the log
      send(res, 500, { error: 'Something went wrong.' }); // for everybody else
    }
  });
}
