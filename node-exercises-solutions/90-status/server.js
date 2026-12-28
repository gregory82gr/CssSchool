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

      if (pathname === '/bookings' && req.method === 'POST') {
        const body = await readJson(req);
        if (!isValid(body)) return send(res, 400, { error: 'A booking needs a name and 1 to 9 seats.' });
        const booking = { id: nextId++, name: body.name.trim(), seats: body.seats };
        bookings.push(booking);
        return send(res, 201, booking, { Location: '/bookings/' + booking.id });
      }

      if (match) {
        const id = Number(match[1]);
        const booking = bookings.find((b) => b.id === id);
        if (!booking) return send(res, 404, { error: 'There is no booking ' + id + '.' });

        if (req.method === 'GET') return send(res, 200, booking);

        if (req.method === 'PATCH') {
          const { name = booking.name, seats = booking.seats } = await readJson(req); // only these two
          const updated = { id, name, seats };
          if (!isValid(updated)) return send(res, 400, { error: 'A booking needs a name and 1 to 9 seats.' });
          Object.assign(booking, updated);
          return send(res, 200, booking);
        }

        if (req.method === 'DELETE') {
          bookings.splice(bookings.indexOf(booking), 1);
          return send(res, 204);
        }
      }

      send(res, 404, { error: 'Not found' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
