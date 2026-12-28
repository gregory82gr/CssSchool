import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { PAGE_SIZE } from './page.js';
import { encodeCommit, readLog, recover } from './log.js';
import { Machine, PowerFailure } from './testkit.js';

const page = (letter) => Buffer.alloc(PAGE_SIZE, letter);
const letters = (map) => Object.fromEntries([...map].sort(([a], [b]) => a - b).map(([no, p]) => [no, String.fromCharCode(p[0])]));
const A = new Map([[0, page('a')], [3, page('b')]]), B = new Map([[3, page('c')], [4, page('d')]]);

test('the records have the right form', () => {
  const bytes = encodeCommit(A);
  assert.equal(bytes?.length, 2 * (13 + PAGE_SIZE) + 13, 'Two pages and one commit, each with 13 bytes in front.');
  assert.equal(bytes.readUInt32LE(0), 5 + PAGE_SIZE, 'The length counts what comes after the checksum.');
  assert.equal(bytes.readUInt32LE(4), crc32(bytes.subarray(8, 13 + PAGE_SIZE)));
  assert.equal(bytes[8], 1);
  assert.equal(bytes.readUInt32LE(13 + PAGE_SIZE + 9), 3, 'The second record belongs to page 3.');
  assert.deepEqual([bytes.at(-5), bytes.readUInt32LE(bytes.length - 4)], [2, 2], 'At the end stands the commit, with the number of pages.');
});

test('read what was written', () => {
  assert.deepEqual(letters(readLog(encodeCommit(A))), { 0: 'a', 3: 'b' });
  assert.equal(readLog(encodeCommit(A)).get(3).length, PAGE_SIZE);
  assert.equal(readLog(Buffer.alloc(0)).size, 0);
});

test('two transactions: the newer page wins', () => {
  assert.deepEqual(letters(readLog(Buffer.concat([encodeCommit(A), encodeCommit(B)]))), { 0: 'a', 3: 'c', 4: 'd' });
});

test('a log that is cut off, wherever', () => {
  const first = encodeCommit(A), both = Buffer.concat([first, encodeCommit(B)]);
  for (let end = 0; end < both.length; end += 37) {
    assert.deepEqual(letters(readLog(both.subarray(0, end))), end < first.length ? {} : { 0: 'a', 3: 'b' }, `The log was cut after ${end} bytes. Without its commit, a transaction does not count.`);
  }
  assert.deepEqual(letters(readLog(both.subarray(0, both.length - 1))), { 0: 'a', 3: 'b' });
});

test('one wrong byte: the checksum notices it', () => {
  const both = Buffer.concat([encodeCommit(A), encodeCommit(B)]);
  both[encodeCommit(A).length + 500] ^= 1;
  assert.deepEqual(letters(readLog(both)), { 0: 'a', 3: 'b' });
  both[500] ^= 1;
  assert.deepEqual(letters(readLog(both)), {}, 'What comes after a broken record does not count either.');
});

test('nonsense and zeros at the end do no harm', () => {
  assert.deepEqual(letters(readLog(Buffer.concat([encodeCommit(A), Buffer.alloc(9000)]))), { 0: 'a', 3: 'b' });
  assert.deepEqual(letters(readLog(Buffer.concat([encodeCommit(A), Buffer.alloc(9000, 255)]))), { 0: 'a', 3: 'b' });
});

test('recover repairs the data file, and then empties the log', () => {
  const machine = new Machine(), data = machine.disk('data', page('x')), log = machine.disk('log', encodeCommit(A));
  assert.equal(recover(data, log), 2);
  assert.equal(data.read(0, 1).toString(), 'a');
  assert.equal(data.read(3 * PAGE_SIZE, 1).toString(), 'b');
  assert.equal(log.size(), 0);
  const cut = machine.story.indexOf('truncate log');
  assert.equal(machine.story[cut - 1], 'sync data', 'The data must be safe before the log is emptied.');
  assert.equal(machine.story.at(-1), 'sync log');
  assert.equal(recover(data, log), 0, 'The second time, there is nothing to do.');
});

test('the power fails again, during the recovery', () => {
  for (let failAt = 0; failAt < 7; failAt++) {
    for (let seed = 1; seed <= 20; seed++) {
      const machine = new Machine({ failAt, seed }), data = machine.disk('data', page('x')), log = machine.disk('log', encodeCommit(A));
      try { recover(data, log); } catch (e) { if (!(e instanceof PowerFailure)) throw e; }
      const left = machine.afterCrash(), next = new Machine(), data2 = next.disk('data', left.data), log2 = next.disk('log', left.log);
      recover(data2, log2);
      assert.deepEqual([data2.read(0, PAGE_SIZE), data2.read(3 * PAGE_SIZE, PAGE_SIZE)], [page('a'), page('b')], `After a second crash at step ${failAt + 1}, the pages are not right.`);
    }
  }
});
