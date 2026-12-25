import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, sep } from 'node:path';

const PUBLIC = join(import.meta.dirname, 'public');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

// Serves the files in public/: http://localhost:3000/style.css is public/style.css
export function createApp() {
  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      const name = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
      const file = join(PUBLIC, name);
      // join() works out every "..": the result must still be inside public/
      if (!file.startsWith(PUBLIC + sep)) throw new Error('Outside public/');
      const body = await readFile(file);
      res.writeHead(200, {
        'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  });
}
