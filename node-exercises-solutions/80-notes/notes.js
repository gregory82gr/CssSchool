import { readFile, writeFile } from 'node:fs/promises';

// Returns the notes saved in `file` (a JSON array of strings).
// No file yet means no notes: return [].
export async function listNotes(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Adds one note, saves the file, and returns how many notes there are now.
export async function addNote(file, text) {
  const notes = await listNotes(file);
  notes.push(text);
  await writeFile(file, JSON.stringify(notes, null, 2));
  return notes.length;
}
