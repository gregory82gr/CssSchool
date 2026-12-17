import { readFile, writeFile } from 'node:fs/promises';

// The bookings saved in `file`, or [] when there is no file yet
export async function loadBookings(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Saves all the bookings, as easy-to-read JSON
export async function saveBookings(file, bookings) {
  await writeFile(file, JSON.stringify(bookings, null, 2));
}
