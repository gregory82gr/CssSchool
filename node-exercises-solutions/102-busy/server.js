import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(file) {
  return new DatabaseSync(file, { timeout: 500 });
}

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

export function createApp(db) {
  return createServer((req, res) => {
    try {
      if (req.method === 'POST' && req.url === '/api/bookings') {
        const { lastInsertRowid } = db.prepare("INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (1, 1, '2027-08-15', 1)").run();
        return send(res, 201, { id: Number(lastInsertRowid) });
      }
      if (req.url === '/api/broken') db.prepare('SELECT * FROM no_such_table').all();
      send(res, 404, { error: 'Not found' });
    } catch (err) {
      console.error(err.message);
      if (err.errcode === 5) {
        return send(res, 503, { error: 'We are very busy. Please try again in a moment.' }, { 'Retry-After': '1' });
      }
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
