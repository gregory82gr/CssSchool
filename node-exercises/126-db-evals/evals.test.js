import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sameRows, runDbEvals } from './evals.js';
import { cases } from './cases.js';
import { model } from './models.js';

let db;
before(() => { db = new DatabaseSync(':memory:'); db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8')); });
after(() => db.close());

test('sameRows: the order of the rows does not matter, unless you say so', () => {
  assert.equal(sameRows([['Naxos', 2], ['Kea', 1]], [['Kea', 1], ['Naxos', 2]]), true);
  assert.equal(sameRows([['Naxos', 2], ['Kea', 1]], [['Kea', 1], ['Naxos', 2]], true), false);
  assert.equal(sameRows([['Kea', 1], ['Naxos', 2]], [['Kea', 1], ['Naxos', 2]], true), true);
  assert.equal(sameRows([], []), true);
});

test('sameRows: how often a row appears matters, and so do types and columns', () => {
  assert.equal(sameRows([[1], [1], [2]], [[1], [2], [2]]), false);
  assert.equal(sameRows([[1]], [[1], [1]]), false);
  assert.equal(sameRows([['1']], [[1]]), false);
  assert.equal(sameRows([['Kea', 1]], [[1, 'Kea']]), false);
  assert.equal(sameRows([[null]], [['null']]), false);
});

test('sameRows does not change its lists', () => {
  const a = [[2], [1]];
  sameRows(a, [[1], [2]]);
  assert.deepEqual(a, [[2], [1]]);
});

test('runDbEvals reports what was wrong', async () => {
  const list = [
    { question: 'good', sql: 'SELECT COUNT(*) FROM routes' },
    { question: 'other rows', sql: 'SELECT COUNT(*) FROM routes' },
    { question: 'no SQL', sql: 'SELECT COUNT(*) FROM routes' },
    { question: 'silent', sql: 'SELECT COUNT(*) FROM routes' },
    { question: 'order', sql: 'SELECT id FROM islands ORDER BY id DESC', ordered: true },
  ];
  const answers = { good: 'SELECT 12', 'other rows': 'SELECT 11', 'no SQL': 'SELEC 1', order: 'SELECT id FROM islands ORDER BY id' };
  const report = await runDbEvals(db, list, async (q) => { if (!answers[q]) throw new Error('no answer'); return answers[q]; });
  assert.equal(report?.passed, 1);
  assert.equal(report.total, 5);
  assert.deepEqual(report.failed.map((f) => f.question), ['other rows', 'no SQL', 'silent', 'order']);
  assert.deepEqual(report.failed[0], { question: 'other rows', sql: 'SELECT 11', reason: 'wrong rows' });
  assert.match(report.failed[1].reason, /^error: .*syntax/);
  assert.deepEqual(report.failed[2], { question: 'silent', sql: null, reason: 'error: no answer' });
});

test('your cases: the good model passes them all', async () => {
  assert.ok(cases.length >= 5, `You have ${cases.length} cases, and at least 5 are needed.`);
  const report = await runDbEvals(db, cases, model('good'));
  assert.deepEqual(report?.failed, [], 'Is your own query right?');
});

for (const name of ['counts-rows', 'inner-join', 'ties', 'forgets-null']) {
  test(`your cases catch the model "${name}"`, async () => {
    const report = await runDbEvals(db, cases, model(name));
    assert.ok(report?.failed.length > 0, 'All your cases passed. Which question shows this mistake?');
  });
}
