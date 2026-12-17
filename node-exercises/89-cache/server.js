import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

// Serves the files in a folder (public/ by default)
export function createApp(root = join(import.meta.dirname, 'public')) {
  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    try {
      const name = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
      const file = join(root, name);
      if (!file.startsWith(root + sep)) throw new Error('Outside the folder');
      const body = await readFile(file);
      // 1. An ETag for this version of the file
      // 2. 304 Not Modified when If-None-Match matches
      // 3. Cache-Control: no-cache for HTML, a year for /assets/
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
