import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_SIZE, newPage, freeSpace, insertRow, readRow, deleteRow } from './page.js';

const text = (bytes) => bytes?.toString();

test('an empty page', () => {
  const page = newPage();
  assert.equal(page?.length, PAGE_SIZE, 'newPage() must return a Buffer with 4096 bytes.');
  assert.equal(page.readUInt16LE(0), 0, 'There is no slot yet.');
  assert.equal(page.readUInt16LE(2), PAGE_SIZE, 'The rows begin at the end.');
  assert.equal(freeSpace(page), PAGE_SIZE - 4);
  assert.equal(readRow(page, 0), null);
});

test('insert and read rows, also with Greek letters', () => {
  const page = newPage();
  assert.equal(insertRow(page, Buffer.from('Naxos')), 0);
  assert.equal(insertRow(page, Buffer.from('Νάξος')), 1);
  assert.equal(text(readRow(page, 0)), 'Naxos');
  assert.equal(text(readRow(page, 1)), 'Νάξος');
  assert.equal(freeSpace(page), PAGE_SIZE - 4 - 2 * 4 - 5 - 10);
  assert.equal(readRow(page, 2), null);
});

test('the bytes stand where the plan says', () => {
  const page = newPage();
  insertRow(page, Buffer.from('Kea'));
  insertRow(page, Buffer.from('Paros'));
  assert.equal(page.toString('utf8', 4093), 'Kea', 'The first row stands at the very end.');
  assert.equal(page.toString('utf8', 4088, 4093), 'Paros');
  assert.deepEqual([0, 2, 4, 6, 8, 10].map((at) => page.readUInt16LE(at)), [2, 4088, 4093, 3, 4088, 5]);
});

test('a full page refuses a row, and is not changed', () => {
  const page = newPage(), row = Buffer.alloc(100, 'x');
  let n = 0;
  while (insertRow(page, row) >= 0) n++;
  assert.equal(n, 39, '39 rows of 100 bytes fit, each with its slot of 4 bytes.');
  const before = Buffer.from(page);
  assert.equal(insertRow(page, row), -1);
  assert.deepEqual(page, before);
  const rest = freeSpace(page);
  assert.equal(insertRow(page, Buffer.alloc(rest - 3)), -1, 'The slot needs 4 bytes, too.');
  assert.equal(insertRow(page, Buffer.alloc(rest - 4, 'y')), 39, 'This one fits exactly.');
  assert.equal(freeSpace(page), 0);
});

test('delete: the other slots keep their numbers', () => {
  const page = newPage();
  for (const name of ['Kea', 'Naxos', 'Paros']) insertRow(page, Buffer.from(name));
  assert.equal(deleteRow(page, 1), true);
  assert.equal(readRow(page, 1), null);
  assert.equal(text(readRow(page, 2)), 'Paros');
  assert.equal(deleteRow(page, 1), false, 'It is gone already.');
  assert.equal(deleteRow(page, 9), false);
  assert.equal(insertRow(page, Buffer.from('Syros')), 3);
});

test('readRow gives a copy', () => {
  const page = newPage();
  insertRow(page, Buffer.from('Kea'));
  readRow(page, 0)[0] = 0;
  assert.equal(text(readRow(page, 0)), 'Kea');
});
