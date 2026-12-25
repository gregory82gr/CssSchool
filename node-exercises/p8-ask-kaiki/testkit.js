// Used by the tests: the app and the pretend Claude, both on free ports
import { createApp } from './server.js';
import { startMock } from './mock-claude.js';

export const KEY = 'pretend-key-4711';

export async function startAll({ mode, apiKey = KEY, limits = { perVisitor: 1000, perDay: 1000 }, claude = {} } = {}) {
  const mock = await startMock({ mode });
  const server = await createApp({ claude: { url: mock.url, apiKey, timeout: 500, wait: 10, ...claude }, limits });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (body) => fetch(base + '/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  const ask = (question) => post({ question });
  const stop = async () => {
    await new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });
    await mock.stop();
  };
  return { mock, post, ask, stop };
}

// Runs fn without the errors that the app writes to the terminal, and gives them back
export async function quietly(fn) {
  const lines = [];
  const keep = console.error;
  console.error = (...args) => lines.push(args.map((a) => (a instanceof Error ? a.stack : String(a))).join(' '));
  try { return { result: await fn(), log: lines }; } finally { console.error = keep; }
}
