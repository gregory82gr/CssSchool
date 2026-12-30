import { join } from 'node:path';
import { listNotes, addNote } from './notes.js';

// The notes live next to this file, wherever you run it from
const file = join(import.meta.dirname, 'notes.json');
const [command, text] = process.argv.slice(2);

if (command === 'add' && text) {
  console.log((await addNote(file, text)) + ' notes');
} else if (command === 'list') {
  const notes = await listNotes(file);
  notes.forEach((note, i) => console.log(i + 1 + '. ' + note));
  if (notes.length === 0) console.log('No notes yet.');
} else {
  console.log('Use: node cli.js add "text"   or   node cli.js list');
  process.exitCode = 1;
}
