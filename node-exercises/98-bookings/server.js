import { createServer } from 'node:http';

// Sends a JSON answer. Every error has one shape: { "error": "…" }
function send(res, status, data, headers = {}) {
  if (status === 204) {
    res.writeHead(204, headers); // 204 No Content: no body at all
    res.end();
    return;
  }
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

// Reads the body of the request and parses it. Bad JSON throws a SyntaxError.
async function readJson(req) {
  req.setEncoding('utf8'); // never cut a letter in two
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text) ?? {}; // null is valid JSON too: treat it as an empty body
}

// A booking needs a name and 1 to 9 seats
function isValid(booking) {
  return typeof booking.name === 'string' && booking.name.trim() !== ''
    && Number.isInteger(booking.seats) && booking.seats >= 1 && booking.seats <= 9;
}

export function createApp() {
  const bookings = [{ id: 1, name: 'Eleni', seats: 2 }];
  let nextId = 2;

  return createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      const match = pathname.match(/^\/bookings\/(\d+)$/);

      if (pathname === '/bookings' && req.method === 'GET') {
        return send(res, 200, bookings);
      }

      // Your code: POST /bookings
      // - read the body with readJson(req)
      // - 400 with { error: 'A booking needs a name and 1 to 9 seats.' } if it is not valid
      // - otherwise give it the next id, add it, and answer 201 with a Location header

      // Your code: GET /bookings/:id
      // - match is null, or match[1] is the id as text
      // - 404 with { error: 'There is no booking 7.' } if there is none

      send(res, 404, { error: 'Not found' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
