import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Adds up the seats of every booking file (*.json) in a folder.
export async function summarise(folder) {
  const names = await readdir(folder);
  let files = 0;
  let seats = 0;
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    const text = await readFile(join(folder, name), 'utf8');
    const booking = JSON.parse(text);
    files++;
    seats += booking.seats;
  }
  return { files, seats };
}
