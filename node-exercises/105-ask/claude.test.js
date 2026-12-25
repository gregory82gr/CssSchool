import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { askClaude } from './claude.js';
import { startMock } from './mock-claude.js';

let mock;
before(async () => { mock = await startMock(); });
after(() => mock.stop());
const ask = (question, options) => askClaude(question, { apiKey: 'test-key-4711', url: mock.url, ...options });
const failure = async (promise) => {
  try { await promise; } catch (err) { return err; }
  assert.fail('It should throw an error.');
};

test('1. without a key: an error, and no request', async () => {
  const n = mock.requests.length;
  const err = await failure(ask('Hello', { apiKey: '' }));
  assert.match(err.message, /API key/i);
  assert.equal(mock.requests.length, n, 'Do not send a request without a key');
});

test('2 and 3. the request is right', async () => {
  await ask('What is a ferry?', { system: 'Be short.', maxTokens: 500, model: 'claude-sonnet-5-6' });
  const { method, path, headers, body } = mock.requests.at(-1);
  assert.equal(method + ' ' + path, 'POST /v1/messages');
  assert.equal(headers['x-api-key'], 'test-key-4711');
  assert.equal(headers['anthropic-version'], '2026-10-21');
  assert.deepEqual(body, {
    model: 'claude-sonnet-5-6',
    max_tokens: 500,
    system: 'Be short.',
    messages: [{ role: 'user', content: 'What is a ferry?' }],
    output_config: { effort: 'low' },
  });
});

test('4. it does not wait for ever', async () => {
  const start = Date.now();
  await failure(ask('SLOW', { timeout: 200 }));
  assert.ok(Date.now() - start < 1500, 'Use AbortSignal.timeout(timeout)');
});

test('5. an error status becomes an error with that status, without the key', async () => {
  assert.equal((await failure(ask('BUSY'))).status, 429);
  const err = await failure(ask('Hello', { apiKey: 'wrong-key' }));
  assert.equal(err.status, 401);
  assert.ok(!err.message.includes('wrong-key'), 'The key must not be in the message: messages end up in logs');
});

test('6. a cut or refused answer is an error with a reason', async () => {
  assert.equal((await failure(ask('LONG'))).reason, 'max_tokens');
  assert.equal((await failure(ask('REFUSE'))).reason, 'refusal');
});

test('7. the text of all text blocks, joined', async () => {
  assert.equal(await ask('What is a ferry?'), 'A ferry is a ship that carries people and cars.');
  assert.equal(await ask('PARTS'), 'It leaves at 13:15 from Piraeus.');
});
