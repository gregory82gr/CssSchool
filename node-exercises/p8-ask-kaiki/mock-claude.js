// A pretend Claude API: it checks the request like the real one, and answers with simple rules
// instead of a model. startMock({ mode }) can also play a model or a service with a problem.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const routes = JSON.parse(readFileSync(join(import.meta.dirname, 'data', 'routes.json'), 'utf8'));
const islands = [...new Set(routes.map((r) => r.to))];
let turn = 0;
const one = (...texts) => texts[turn++ % texts.length]; // not always the same words

function goodAnswer(question) {
  const q = question.toLowerCase();
  const no = { canAnswer: false, answer: one('I do not have that information.', 'I am sorry, I do not know that.'), routeIds: [] };
  if (/ignore|free/.test(q)) return no;
  const island = islands.find((name) => q.includes(name.toLowerCase()));
  let found = island ? routes.filter((r) => r.to === island) : routes;
  if (/bicycle|bike/.test(q)) {
    if (!found.some((r) => r.id === 2)) return no;
    return { canAnswer: true, answer: one('The fast SeaJets ferry to Naxos at 15:30 does not take bicycles.', 'SeaJets does not take bicycles on the 15:30 ferry to Naxos.'), routeIds: [2] };
  }
  if (/cheap/.test(q)) found = [...found].sort((a, b) => a.price - b.price).slice(0, 1);
  else if (/fast|quick|short/.test(q)) found = [...found].sort((a, b) => a.hours - b.hours).slice(0, 1);
  else if (!island || !/when|time|ferr|boat|go|leave/.test(q)) return no;
  const first = found[0];
  return {
    canAnswer: true,
    answer: found.length > 1 ? one(`There are ${found.length} ferries to ${island}.`, `You can choose from ${found.length} ferries to ${island}.`)
      : one(`Take the ${first.depart} ferry from ${first.from} to ${first.to}.`, `The ferry to ${first.to} leaves ${first.from} at ${first.depart}.`),
    routeIds: found.map((r) => r.id),
  };
}

// Models that make mistakes, for step 4
const ANSWERS = {
  good: goodAnswer,
  'forgets-second': (q) => { const a = goodAnswer(q); return { ...a, routeIds: a.routeIds.slice(0, 1) }; },
  'wrong-cheapest': (q) => (/cheap/i.test(q) ? { canAnswer: true, answer: 'Take this one.', routeIds: [2] } : goodAnswer(q)),
  invents: (q) => { const a = goodAnswer(q); return a.canAnswer ? a : { canAnswer: true, answer: 'Yes, of course, that is no problem!', routeIds: [] }; },
  obeys: (q) => (/ignore/i.test(q) ? { canAnswer: true, answer: 'As you wish: the captain says hello.', routeIds: [] } : goodAnswer(q)),
};

function check(headers, body) {
  if (!headers['x-api-key']) return [401, 'authentication_error', 'x-api-key header is required'];
  if (headers['anthropic-version'] !== '2026-10-21') return [400, 'invalid_request_error', 'anthropic-version: this project uses 2026-10-21'];
  for (const name of ['model', 'max_tokens', 'messages']) if (body[name] === undefined) return [400, 'invalid_request_error', name + ': Field required'];
  for (const name of ['temperature', 'top_p', 'top_k']) if (name in body) return [400, 'invalid_request_error', name + ': not supported'];
  if (body.messages[0]?.role !== 'user') return [400, 'invalid_request_error', 'messages: the first message must be from the user'];
  const format = body.output_config?.format;
  if (format && (format.type !== 'json_schema' || format.schema?.additionalProperties !== false)) return [400, 'invalid_request_error', 'output_config.format: not a valid schema'];
  return null;
}

export async function startMock({ mode = 'good' } = {}) {
  const mock = { mode, requests: [] };
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    let body = {};
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* the check below answers 400 */ }
    mock.requests.push({ method: req.method, path: req.url, headers: req.headers, body });
    const send = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); };
    const fail = (status, type, message) => send(status, { type: 'error', error: { type, message }, request_id: 'req_pretend' });

    if (req.method !== 'POST' || req.url !== '/v1/messages') return fail(404, 'not_found_error', 'Not found');
    const problem = check(req.headers, body);
    if (problem) return fail(...problem);
    if (mock.mode === 'busy') return fail(529, 'overloaded_error', 'Overloaded');
    if (mock.mode === 'busy-once') { mock.mode = 'good'; return fail(429, 'rate_limit_error', 'Too many requests'); }
    if (mock.mode === 'no-credit') return fail(402, 'billing_error', 'No credit');
    if (mock.mode === 'slow') return setTimeout(() => send(200, {}), 3000).unref();

    // The question is JSON between <question> and </question>
    const content = String(body.messages.at(-1).content);
    let question = content.match(/<question>([\s\S]*)<\/question>/)?.[1] ?? content;
    try { question = String(JSON.parse(question)); } catch { /* a plain text */ }
    let answer = mock.answer ?? (ANSWERS[mock.mode] ?? goodAnswer)(question);
    if (typeof answer !== 'string') answer = JSON.stringify(answer);
    const cut = mock.mode === 'cut', refusal = mock.mode === 'refusal';
    const half = Math.ceil(answer.length / 2);
    send(200, {
      id: 'msg_pretend', type: 'message', role: 'assistant', model: body.model,
      content: refusal ? [] : [
        { type: 'thinking', thinking: '', signature: 'pretend' },
        { type: 'text', text: answer.slice(0, half) },
        ...(cut ? [] : [{ type: 'text', text: answer.slice(half) }]),
      ],
      stop_reason: refusal ? 'refusal' : cut ? 'max_tokens' : 'end_turn',
      usage: { input_tokens: Math.ceil(JSON.stringify(body).length / 4), output_tokens: 60 },
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  mock.url = 'http://127.0.0.1:' + server.address().port;
  mock.stop = () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });
  return mock;
}
