import { createServer } from 'node:http';

const LIMIT = 10_000; // bytes: a review is never longer than this

// Sends a JSON answer
function send(res, status, data) {
  // Step 3: every answer also gets the header X-Content-Type-Options: nosniff
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Reads the body and parses it. Bad JSON throws a SyntaxError.
// Step 1: count the bytes, and stop as soon as there are more than LIMIT:
//   const error = new Error('The body is too large.');
//   error.status = 413;
//   throw error;
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) {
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
      // Step 1: an error with status 413 answers 413 with its message
      // Step 2: never show the details of an error to the client. Log them on the server
      //         with console.error(err), and answer 500 { "error": "Something went wrong." }
      send(res, 500, { error: err.message, stack: err.stack });
    }
  });
}
