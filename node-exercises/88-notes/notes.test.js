import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listNotes, addNote } from './notes.js';

// Every test works in a new, empty folder, so your own notes.json is never touched
async function tempFile() {
  const dir = await mkdtemp(join(tmpdir(), 'notes-'));
  test.after(() => rm(dir, { recursive: true, force: true }));
  return join(dir, 'notes.json');
}

test('listNotes returns [] when the file does not exist yet', async () => {
  assert.deepEqual(await listNotes(await tempFile()), []);
});

test('addNote returns how many notes there are: 1, then 2', async () => {
  const file = await tempFile();
  assert.equal(await addNote(file, 'Buy ferry tickets'), 1);
  assert.equal(await addNote(file, 'Pack sun cream'), 2);
});

test('the notes are saved in the file, in order, and listNotes reads them back', async () => {
  const file = await tempFile();
  await addNote(file, 'Buy ferry tickets');
  await addNote(file, 'Pack sun cream');
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), ['Buy ferry tickets', 'Pack sun cream']);
  assert.deepEqual(await listNotes(file), ['Buy ferry tickets', 'Pack sun cream']);
});

test('the file is easy to read: JSON with 2 spaces of indentation', async () => {
  const file = await tempFile();
  await addNote(file, 'Swim');
  assert.equal(await readFile(file, 'utf8'), '[\n  "Swim"\n]');
});

test('a broken file is not silently emptied: listNotes throws', async () => {
  const file = await tempFile();
  await writeFile(file, 'this is not JSON');
  await assert.rejects(listNotes(file));
});
