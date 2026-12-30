import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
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
      // 1. An ETag for this version of the file: its size and its last change time
      const info = await stat(file);
      const etag = `"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
      // 3. Cache-Control: no-cache for HTML, a year for fingerprinted /assets/
      const cache = name.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache';
      const headers = { ETag: etag, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' };
      // 2. 304 Not Modified when If-None-Match matches (it may be a list, or *)
      const asked = (req.headers['if-none-match'] || '').split(',').map((t) => t.trim());
      if (asked.includes(etag) || asked.includes('*')) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
      const body = await readFile(file);
      res.writeHead(200, { ...headers, 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  });
}
