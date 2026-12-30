import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

export async function createApp() {
  // Bug 1: on the host, the data folder is somewhere else. Use process.env.DATA_DIR when it is set.
  const dataDir = process.env.DATA_DIR || join(import.meta.dirname, 'data');
  const routes = JSON.parse(await readFile(join(dataDir, 'routes.json'), 'utf8'));

  // Bug 2: only the page's own address may call this API. Use process.env.ALLOWED_ORIGIN,
  // and http://localhost:5500 (Live Server) when it is not set.
  const cors = {
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'http://localhost:5500',
    'Access-Control-Allow-Methods': 'GET, POST',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  return createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      return res.end();
    }
    if (req.method === 'GET' && pathname === '/routes') return send(res, 200, routes, cors);
    send(res, 404, { error: 'Not found.' }, cors);
  });
}
