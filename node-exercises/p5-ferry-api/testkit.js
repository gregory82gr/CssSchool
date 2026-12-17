// Used by the step tests: starts the app on a free port with a fresh copy of the data,
// so your own data/bookings.json is never touched.
import { mkdtemp, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './server.js';

export async function startApp(dataDir) {
  if (!dataDir) {
    dataDir = await mkdtemp(join(tmpdir(), 'kaiki-'));
    await cp(join(import.meta.dirname, 'data', 'routes.json'), join(dataDir, 'routes.json'));
  }
  const server = await createApp({ dataDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = (path, { method = 'GET', body, headers = {} } = {}) => fetch(base + path, {
    method,
    headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(3000),
  });
  const stop = () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });
  const remove = () => rm(dataDir, { recursive: true, force: true });
  return { call, stop, remove, dataDir };
}

export const eleni = { routeId: 1, name: 'Eleni Pappa', email: 'eleni@example.com', seats: 2 };
