import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { askClaude } from './claude.js';
import { ANSWER_SCHEMA as schema } from './schema.js';
import { startMock } from './mock-claude.js';

let mock;
beforeEach(async () => { mock = await startMock(); });
afterEach(() => mock.stop());
const prompt = { system: 'You help.', message: 'When is the ferry to Syros?', schema };
const ask = (options) => askClaude(prompt, { apiKey: 'pretend-key-4711', url: mock.url, wait: 10, timeout: 1000, ...options });
const failure = async (promise) => {
  try { await promise; } catch (err) { return err; }
  assert.fail('It should throw an error.');
};

test('1. without a key: a clear error, and no request', async () => {
  assert.match((await failure(ask({ apiKey: '' }))).message, /API key/i);
  assert.equal(mock.requests.length, 0);
});

test('2. the request is right', async () => {
  await ask();
  const { method, path, headers, body } = mock.requests[0];
  assert.equal(method + ' ' + path, 'POST /v1/messages');
  assert.equal(headers['x-api-key'], 'pretend-key-4711');
  assert.equal(headers['anthropic-version'], '2026-10-21');
  assert.match(headers['content-type'] ?? '', /application\/json/);
  assert.deepEqual(body, {
    model: 'claude-haiku-5-5',
    max_tokens: 2000,
    system: prompt.system,
    messages: [{ role: 'user', content: prompt.message }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema } },
  });
});

test('3. it gives up after the timeout', async () => {
  mock.mode = 'slow';
  const start = Date.now();
  await failure(ask({ timeout: 100 }));
  assert.ok(Date.now() - start < 1500, 'Use AbortSignal.timeout(timeout)');
});

test('4. busy once: it tries again, and the answer comes', async () => {
  mock.mode = 'busy-once';
  assert.equal((await ask()).canAnswer, true);
  assert.equal(mock.requests.length, 2);
});

test('4. always busy: two requests, then an error with the status', async () => {
  mock.mode = 'busy';
  assert.equal((await failure(ask())).status, 529);
  assert.equal(mock.requests.length, 2, 'Try once more, not more often');
});

test('4. no credit (402): it does not try again', async () => {
  mock.mode = 'no-credit';
  const err = await failure(ask());
  assert.equal(err.status, 402);
  assert.ok(!err.message.includes('pretend-key-4711'), 'The key must not be in the message');
  assert.equal(mock.requests.length, 1);
});

test('5. an answer that is cut off or refused is an error with a reason', async () => {
  mock.mode = 'cut';
  assert.equal((await failure(ask())).reason, 'max_tokens');
  mock.mode = 'refusal';
  assert.equal((await failure(ask())).reason, 'refusal');
});

test('6. it joins the text blocks and returns an object', async () => {
  mock.answer = { canAnswer: true, answer: 'At 08:00.', routeIds: [5] };
  assert.deepEqual(await ask(), mock.answer);
  mock.answer = 'Sure! Here is the answer.';
  assert.equal((await failure(ask())).reason, 'bad_json');
});
