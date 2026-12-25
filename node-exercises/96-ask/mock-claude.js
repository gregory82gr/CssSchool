// A pretend Claude API for the tests. It checks a request like the real one and gives fixed answers.
import { createServer } from 'node:http';

const reply = (content, stop_reason = 'end_turn') => ({
  id: 'msg_pretend', type: 'message', role: 'assistant', model: 'claude-haiku-5-5',
  content, stop_reason, usage: { input_tokens: 25, output_tokens: 40 },
});
const thinking = { type: 'thinking', thinking: '', signature: 'pretend' };
const text = (t) => ({ type: 'text', text: t });

export async function startMock() {
  const requests = [];
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    const fail = (status, type, message) => send(status, { type: 'error', error: { type, message }, request_id: 'req_pretend' });

    let body = {};
    try { body = JSON.parse(raw); } catch { /* checked below */ }
    requests.push({ method: req.method, path: req.url, headers: req.headers, body });

    if (req.url !== '/v1/messages' || req.method !== 'POST') return fail(404, 'not_found_error', 'Not found');
    if (!req.headers['x-api-key']) return fail(401, 'authentication_error', 'x-api-key header is required');
    if (req.headers['x-api-key'] === 'wrong-key') return fail(401, 'authentication_error', 'invalid x-api-key');
    if (req.headers['anthropic-version'] !== '2026-10-21') return fail(400, 'invalid_request_error', 'anthropic-version: this exercise uses 2026-10-21');
    if (!(req.headers['content-type'] ?? '').includes('application/json')) return fail(400, 'invalid_request_error', 'content-type must be application/json');
    for (const name of ['model', 'max_tokens', 'messages']) if (body[name] === undefined) return fail(400, 'invalid_request_error', name + ': Field required');
    if (!Number.isInteger(body.max_tokens)) return fail(400, 'invalid_request_error', 'max_tokens: must be a whole number');
    if (body.messages[0]?.role !== 'user') return fail(400, 'invalid_request_error', 'messages: the first message must be from the user');
    for (const name of ['temperature', 'top_p', 'top_k']) if (name in body) return fail(400, 'invalid_request_error', name + ': not supported');

    const question = String(body.messages.at(-1).content);
    if (question.includes('BUSY')) return fail(429, 'rate_limit_error', 'Too many requests');
    if (question.includes('LONG')) return send(200, reply([thinking, text('The ferry leaves at')], 'max_tokens'));
    if (question.includes('REFUSE')) return send(200, reply([], 'refusal'));
    if (question.includes('SLOW')) return setTimeout(() => send(200, reply([text('Too late.')])), 3000).unref();
    if (question.includes('PARTS')) return send(200, reply([thinking, text('It leaves at 13:15'), text(' from Piraeus.')]));
    send(200, reply([thinking, text('A ferry is a ship that carries people and cars.')]));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    requests,
    stop: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }),
  };
}
