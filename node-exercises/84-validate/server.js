import { createServer } from 'node:http';
import { checkBooking } from './check.js';

export function createApp() {
  const bookings = [];

  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };

    if (req.method === 'POST' && pathname === '/bookings') {
      req.setEncoding('utf8'); // never cut a letter in two
      let text = '';
      for await (const chunk of req) text += chunk;
      let body;
      try { body = JSON.parse(text) ?? {}; } catch { return send(400, { error: 'The body is not valid JSON.' }); }

      // The server always checks again: the page's checks can be skipped
      const errors = checkBooking(body);
      if (Object.keys(errors).length > 0) return send(400, { error: 'Please check the form.', errors });

      const booking = { id: bookings.length + 1, name: String(body.name).trim(), email: String(body.email).trim(), seats: Number(body.seats) };
      bookings.push(booking);
      return send(201, booking);
    }

    send(404, { error: 'Not found' });
  });
}
