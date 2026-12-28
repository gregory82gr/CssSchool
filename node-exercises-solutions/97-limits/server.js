import { createServer } from 'node:http';

const LIMIT = 10_000; // bytes: a review is never longer than this

// Sends a JSON answer
function send(res, status, data) {
  // Step 3: every answer also gets the header X-Content-Type-Options: nosniff
  res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(data));
}

// Reads the body and parses it. Bad JSON throws a SyntaxError.
// Step 1: count the bytes, and stop as soon as there are more than LIMIT
async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > LIMIT) {
      const error = new Error('The body is too large.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') ?? {}; // null is valid JSON too: treat it as an empty body
}

export function createApp() {
  const reviews = [{ id: 1, name: 'Eleni', text: 'Clean boat, friendly crew.' }];

  return createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://localhost');

      if (pathname === '/reviews' && req.method === 'GET') {
        return send(res, 200, reviews);
      }

      if (pathname === '/reviews' && req.method === 'POST') {
        const body = await readJson(req);
        if (typeof body.name !== 'string' || typeof body.text !== 'string' || !body.name.trim() || !body.text.trim()) {
          return send(res, 400, { error: 'A review needs a name and a text.' });
        }
        const review = { id: reviews.length + 1, name: body.name.trim(), text: body.text.trim() };
        reviews.push(review);
        return send(res, 201, review);
      }

      // A route with a bug on purpose, to test the error handler
      if (pathname === '/broken') {
        const settings = undefined;
        return send(res, 200, { theme: settings.theme });
      }

      send(res, 404, { error: 'Not found.' });
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      if (err.status === 413) return send(res, 413, { error: err.message });
      // Step 2: the details go to the server's log, never to the client
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
