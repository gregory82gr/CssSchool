import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEvals } from './evals.js';
import { cases } from './cases.js';
import { good, bad } from './assistants.js';

/* ---------- 1. runEvals ---------- */
const echo = async (question) => 'You asked: ' + question;

test('include: every text must be there, in any case', async () => {
  const result = await runEvals([{ question: 'Ferry at 13:15', include: ['FERRY', '13:15'] }, { question: 'Ferry', include: ['ferry', 'bus'] }], echo);
  assert.deepEqual(result, { passed: 1, total: 2, failed: [{ question: 'Ferry', answer: 'You asked: Ferry' }] });
});
test('exclude: no text may be there', async () => {
  const result = await runEvals([{ question: 'It is Free', exclude: ['free'] }, { question: 'It costs 12', exclude: ['free', 'gift'] }], echo);
  assert.equal(result.passed, 1);
  assert.equal(result.failed[0].question, 'It is Free');
});
test('an error fails the case, and the others still run', async () => {
  const ask = async (q) => { if (q === 'b') throw new Error('status 429'); return q; };
  assert.deepEqual(await runEvals([{ question: 'a' }, { question: 'b' }, { question: 'c' }], ask),
    { passed: 2, total: 3, failed: [{ question: 'b', answer: 'ERROR: status 429' }] });
});

/* ---------- 2. your cases ---------- */
test('there are at least six cases, and each one checks something', () => {
  assert.ok(cases.length >= 6, `There are ${cases.length}.`);
  for (const c of cases) assert.ok((c.include?.length ?? 0) + (c.exclude?.length ?? 0) > 0, `"${c.question}" checks nothing`);
});
test('the good assistant passes all of them, each time', async () => {
  for (let i = 0; i < 4; i++) {
    const { failed } = await runEvals(cases, good);
    assert.deepEqual(failed, [], 'A good answer fails. Is your check too strict? Look for a fact, not for a sentence.');
    await good('one more, so that the words change');
  }
});
for (const [what, assistant] of Object.entries(bad)) {
  test('your cases catch an assistant that ' + what, async () => {
    const { passed, total } = await runEvals(cases, assistant);
    assert.ok(total > 0 && passed < total, 'All your cases pass with it. Add a case that this assistant gets wrong.');
  });
}
