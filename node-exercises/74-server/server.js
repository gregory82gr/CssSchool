import { createServer } from 'node:http';

export function createApp() {
  return createServer((req, res) => {
    // Your code: answer GET /, GET /health, and 404 for everything else
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Hello');
  });
}
