import { createServer } from 'node:http';

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// db: an open database with the tables of kaiki.sql
export function createApp(db) {
  return createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname !== '/api/routes') return send(res, 404, { error: 'Not found' });

      const to = url.searchParams.get('to') || '';
      const sort = url.searchParams.get('sort') || 'depart';
      if (!['depart', 'price', 'hours'].includes(sort)) return send(res, 400, { error: 'Sort by depart, price or hours.' });
      const rows = db.prepare(`
        SELECT i.name AS island, r.depart, r.price
        FROM routes AS r JOIN islands AS i ON i.id = r.island_id
        WHERE i.name = ?
        ORDER BY r.${sort}`).all(to);
      send(res, 200, rows);
    } catch (err) {
      console.error(err.message);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
