import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Database } from './engine.js';
import { Disk } from './disk.js';
import { Machine, PowerFailure } from './testkit.js';

const open = (machine, left = {}) => new Database(machine.disk('data', left.data), machine.disk('log', left.log));
const ferry = (id) => ({ id, to: ['Naxos', 'Κέα', 'Paros'][id % 3], price: 10 + (id * 7) % 50 });
const all = (db) => db.transaction((t) => t.range(-Infinity, Infinity));

test('put and get', () => {
  const db = open(new Machine());
  db.transaction((t) => { t.put(ferry(2)); t.put(ferry(1)); });
  assert.deepEqual(db.transaction((t) => t.get(1)), ferry(1));
  assert.equal(db.transaction((t) => t.get(7)), undefined);
  assert.deepEqual(all(db), [ferry(1), ferry(2)], 'range gives the rows in the order of the id.');
});

test('a transaction sees its own changes', () => {
  const db = open(new Machine());
  db.transaction((t) => {
    t.put(ferry(1));
    assert.deepEqual(t.get(1), ferry(1));
    t.put({ id: 1, to: 'Kea' });
    assert.deepEqual(t.get(1), { id: 1, to: 'Kea' });
    assert.equal(t.remove(1), true);
    assert.equal(t.get(1), undefined);
    assert.equal(t.remove(1), false);
  });
  assert.deepEqual(all(db), []);
});

test('an error takes everything back', () => {
  const db = open(new Machine());
  db.transaction((t) => t.put(ferry(1)));
  assert.throws(() => db.transaction((t) => { t.put(ferry(2)); t.remove(1); throw new Error('No seat is free.'); }), /No seat is free/);
  assert.deepEqual(all(db), [ferry(1)]);
});

test('rows that are refused', () => {
  const db = open(new Machine());
  for (const id of ['1', 1.5, undefined]) assert.throws(() => db.transaction((t) => t.put({ id })), `The id ${id} is no whole number.`);
  db.transaction((t) => t.put(ferry(1)));
  assert.throws(() => db.transaction((t) => t.put({ id: 1, text: 'x'.repeat(5000) })), 'A row of 5,000 bytes does not fit into a page.');
  assert.deepEqual(all(db), [ferry(1)]);
});

test('2,000 rows, on the real disk, open them again', () => {
  const dir = mkdtempSync(join(tmpdir(), 'p10-'));
  try {
    const disks = () => [new Disk(join(dir, 'data')), new Disk(join(dir, 'log'))];
    let [data, log] = disks(), db = new Database(data, log);
    for (let part = 0; part < 4; part++) db.transaction((t) => { for (let i = 0; i < 500; i++) t.put(ferry((i * 4 + part) * 37 % 2000)); });
    db.transaction((t) => { t.remove(500); t.put({ id: 501, to: 'Syros' }); });
    data.close(); log.close();
    [data, log] = disks(); db = new Database(data, log);
    assert.equal(db.repaired, 0, 'After a normal end, there is nothing to repair.');
    assert.equal(all(db).length, 1999);
    assert.deepEqual(db.transaction((t) => t.range(499, 502)), [ferry(499), { id: 501, to: 'Syros' }, ferry(502)]);
    db.transaction((t) => {
      const before = t.pages.reads;
      t.get(1234);
      assert.ok(t.pages.reads - before <= 4, `get has read ${t.pages.reads - before} pages. Use the tree.`);
    });
    data.close(); log.close();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('who only reads writes nothing', () => {
  const machine = new Machine(), db = open(machine);
  db.transaction((t) => t.put(ferry(1)));
  const steps = machine.steps;
  all(db);
  assert.equal(machine.steps, steps);
});

test('the right order: log, data, empty log', () => {
  const machine = new Machine(), db = open(machine);
  machine.story.length = 0;
  db.transaction((t) => t.put(ferry(1)));
  const story = machine.story.filter((s, i, a) => s !== a[i - 1]);
  assert.deepEqual(story, ['write log', 'sync log', 'write data', 'sync data', 'truncate log', 'sync log']);
});

// The same work again and again, and the power fails at every possible step.
test('the power fails, at any moment', () => {
  const work = Array.from({ length: 8 }, (_, n) => (t) => {
    for (let i = 0; i < 15; i++) t.put({ id: (n * 15 + i) * 7 % 121, n, text: 'x'.repeat(200) });
    if (n > 2) t.remove(n * 7);
  });
  // What must be there after 0, 1, 2 … transactions
  const states = ['[]'];
  const good = open(new Machine());
  for (const w of work) { good.transaction(w); states.push(JSON.stringify(all(good))); }

  for (let failAt = 0, more = true; more; failAt++) {
    for (const seed of [1, 2, 3, 4]) {
      const machine = new Machine({ failAt, seed });
      let done = 0;
      try { const db = open(machine); for (const w of work) { db.transaction(w); done++; } more = false; }
      catch (e) { if (!(e instanceof PowerFailure)) throw e; }
      let db;
      const where = `The power failed at step ${failAt + 1} (${machine.story.at(-1)}), after ${done} transactions.`;
      assert.doesNotThrow(() => { db = open(new Machine(), machine.afterCrash()); db.now = JSON.stringify(all(db)); }, where);
      const found = states.indexOf(db.now);
      assert.ok(found === done || found === done + 1, `${where} Now the data is ${found < 0 ? 'a mixture: some changes of a transaction are there, and others are not' : `as it was after ${found}`}.`);
    }
  }
});
