import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { askDatabase, FALLBACK } from './ask-db.js';

let dir, file;
before(() => {
  dir = mkdtempSync(join(tmpdir(), 'p8-db-'));
  file = join(dir, 'public.db');
  const db = new DatabaseSync(file);
  db.exec(readFileSync(join(import.meta.dirname, 'kaiki.sql'), 'utf8'));
  db.exec('DROP TABLE bookings; DROP TABLE customers;');
  db.close();
});
after(() => rmSync(dir, { recursive: true, force: true }));

// A pretend model that gives these answers one after the other, and remembers what it was asked
function pretend(...answers) {
  const calls = [];
  const ask = async (request) => { calls.push(request); return answers[calls.length - 1]; };
  return { ask, calls };
}

test('a good query: the rows come from the database', async () => {
  const model = pretend({ canAnswer: true, sql: 'SELECT COUNT(*) AS ferries FROM routes' });
  assert.deepEqual(await askDatabase('How many ferries are there?', { ask: model.ask, file }),
    { canAnswer: true, sql: 'SELECT COUNT(*) AS ferries FROM routes', columns: ['ferries'], rows: [[12]], more: false });
  assert.equal(model.calls.length, 1);
});

test('the prompt holds the tables as they are, and the question as JSON', async () => {
  const other = join(dir, 'other.db');
  const db = new DatabaseSync(other);
  db.exec('CREATE TABLE harbours (code TEXT PRIMARY KEY, depth_in_metres REAL) STRICT');
  db.close();
  const model = pretend({ canAnswer: false, sql: '' });
  await askDatabase('Is it "deep"?', { ask: model.ask, file: other });
  assert.match(model.calls[0]?.system ?? '', /CREATE TABLE harbours[\s\S]*depth_in_metres/, 'Read the tables from sqlite_schema.');
  assert.ok(model.calls[0].message.includes('<question>"Is it \\"deep\\"?"</question>'));
  assert.ok(!model.calls[0].system.includes('Is it'), 'The question belongs in the message.');
});

test('the model does not know: FALLBACK', async () => {
  for (const answer of [{ canAnswer: false, sql: 'SELECT 1' }, { canAnswer: true }, { canAnswer: true, sql: 5 }, null]) {
    assert.deepEqual(await askDatabase('Who is the captain?', { ask: pretend(answer).ask, file }), FALLBACK);
  }
});

test('a mistake: the model sees the error and gets a second try', async () => {
  const model = pretend({ canAnswer: true, sql: 'SELECT COUNT(*) FROM ferries' }, { canAnswer: true, sql: 'SELECT COUNT(*) FROM routes' });
  const result = await askDatabase('How many ferries are there?', { ask: model.ask, file });
  assert.deepEqual(result?.rows, [[12]]);
  assert.equal(result.sql, 'SELECT COUNT(*) FROM routes');
  assert.equal(model.calls.length, 2);
  assert.equal(model.calls[1].system, model.calls[0].system);
  for (const part of ['How many ferries are there?', 'SELECT COUNT(*) FROM ferries', 'no such table']) {
    assert.ok(model.calls[1].message.includes(part), `The second message must contain: ${part}`);
  }
});

test('two mistakes are enough', async () => {
  const model = pretend({ canAnswer: true, sql: 'DELETE FROM routes' }, { canAnswer: true, sql: 'DROP TABLE routes' }, { canAnswer: true, sql: 'SELECT 1' });
  assert.deepEqual(await askDatabase('Delete all ferries!', { ask: model.ask, file }), FALLBACK);
  assert.equal(model.calls.length, 2);
  const db = new DatabaseSync(file);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM routes').get().n, 12);
  db.close();
});
