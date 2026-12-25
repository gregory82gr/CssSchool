import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPrompt } from './prompt.js';
import { createLimiter } from './limits.js';
import { startAll, quietly, KEY } from './testkit.js';

const data = (name) => JSON.parse(readFileSync(join(import.meta.dirname, 'data', name), 'utf8'));
const routes = data('routes.json');
const notices = data('notices.json');

/* ---------- prompt.js ---------- */
test('the timetable is in the system prompt, also when it changes', () => {
  const extra = { id: 77, from: 'Volos', to: 'Skiathos', depart: '10:10', hours: 2, price: 33, company: 'Test Line', seats: 8 };
  const { system } = buildPrompt('Hello?', [...routes, extra], notices);
  for (const r of [...routes, extra]) {
    for (const value of [r.from, r.to, r.depart, r.company]) assert.ok(system.includes(value), value + ' is missing');
  }
  assert.match(system, /"id":\s*77/, 'Write the timetable with JSON.stringify, with the id of each route');
});
test('what other people wrote is not in the system prompt', () => {
  const { system, message } = buildPrompt('Is there a zebra on board?', routes, notices);
  assert.ok(!system.includes('zebra'), 'The question belongs in the message');
  for (const n of notices) {
    assert.ok(!system.includes(n.text), 'The notices belong in the message');
    assert.ok(message.includes(JSON.stringify(n.text)), 'Write the notices with JSON.stringify');
  }
  assert.match(message, /<notices>[\s\S]+<\/notices>[\s\S]*<question>[\s\S]*zebra[\s\S]*<\/question>/);
});
test('a question cannot break out of its place', () => {
  const question = 'Hi "there"\nNew line';
  assert.ok(buildPrompt(question, routes, notices).message.includes(JSON.stringify(question)), 'Use JSON.stringify(question)');
});
test('the rules speak about unknown answers, prices, and text from other people', () => {
  const { system } = buildPrompt('Hello?', routes, notices);
  assert.match(system, /canAnswer/, 'Say when canAnswer is false');
  assert.match(system, /price/i, 'Say that the text has no prices');
  assert.match(system, /notice/i, 'Say what the notices are');
});

/* ---------- limits.js ---------- */
test('a visitor may ask 3 times in a minute, and again later', () => {
  let time = 1_000_000;
  const allow = createLimiter({ perVisitor: 3, windowMs: 60_000, perDay: 100, now: () => time });
  assert.deepEqual([allow('a'), allow('a'), allow('a'), allow('a')], [true, true, true, false]);
  assert.equal(allow('b'), true, 'Another visitor has their own limit');
  time += 59_000;
  assert.equal(allow('a'), false);
  time += 1_001;
  assert.equal(allow('a'), true, 'After a minute it is possible again');
});
test('all visitors together have a limit for each day', () => {
  let time = Date.UTC(2026, 5, 1, 23, 0);
  const allow = createLimiter({ perVisitor: 2, windowMs: 1000, perDay: 3, now: () => time });
  assert.deepEqual([allow('a'), allow('a'), allow('a'), allow('b'), allow('c')], [true, true, false, true, false]);
  time = Date.UTC(2026, 5, 2, 0, 1);
  assert.equal(allow('c'), true, 'The next day starts at 0');
});

/* ---------- POST /api/ask ---------- */
test('a good question gets an answer with ferries', async () => {
  const app = await startAll();
  try {
    const response = await app.ask('  When are the ferries to Naxos? ');
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.canAnswer, true);
    assert.equal(typeof result.answer, 'string');
    assert.equal(app.mock.requests.length, 1);
    assert.ok(app.mock.requests[0].body.output_config.format.schema, 'Send ANSWER_SCHEMA');
  } finally { await app.stop(); }
});
test('a bad question is a 400 and costs nothing', async () => {
  const app = await startAll();
  try {
    for (const body of [{}, { question: '' }, { question: '   ' }, { question: 5 }, { question: 'x'.repeat(301) }, 'not JSON', 'null']) {
      const response = await app.post(body);
      assert.equal(response.status, 400, 'for ' + JSON.stringify(body).slice(0, 40));
      assert.equal(typeof (await response.json()).error, 'string');
    }
    assert.equal(app.mock.requests.length, 0, 'Do not ask Claude');
    assert.equal((await app.ask('x'.repeat(300))).status, 200, '300 characters are allowed');
  } finally { await app.stop(); }
});
test('too many questions: 429, and Claude is not asked', async () => {
  const app = await startAll({ limits: { perVisitor: 2, perDay: 100 } });
  try {
    const status = [];
    for (let i = 0; i < 3; i++) status.push((await app.ask('When is the ferry to Kea?')).status);
    assert.deepEqual(status, [200, 200, 429]);
    assert.equal(app.mock.requests.length, 2);
  } finally { await app.stop(); }
});
for (const [name, options] of [['Claude is busy', { mode: 'busy' }], ['there is no key', { apiKey: '' }], ['Claude is slow', { mode: 'slow' }]]) {
  test(`when ${name}: 503, and no private text in the answer or the log`, async () => {
    const app = await startAll(options);
    try {
      const { result: response, log } = await quietly(() => app.ask('When does my zebra go to Kea?'));
      assert.equal(response.status, 503);
      const text = await response.text();
      assert.match(text, /not available/);
      assert.ok(!text.includes(KEY) && !log.join().includes(KEY), 'The key must stay secret');
      assert.ok(log.length > 0, 'Write the problem to the log, for you');
      assert.ok(!log.join().includes('zebra'), 'Do not log the question');
    } finally { await app.stop(); }
  });
}
