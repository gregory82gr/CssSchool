// Makes public/timetable.html from ferries.json. Run: node scripts/build.js
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

export function page(ferries) {
  const rows = ferries.map((f) => `    <li><time>${f.time}</time> ${f.to} €${(f.price / 100).toFixed(2)}</li>`);
  return ['<!DOCTYPE html>', '<html lang="en">', '  <title>Timetable</title>', '  <ul>', ...rows, '  </ul>', '</html>', ''].join('\n');
}

if (process.argv[1] === import.meta.filename) {
  const ferries = JSON.parse(readFileSync(join(root, 'ferries.json'), 'utf8'));
  writeFileSync(join(root, 'public', 'timetable.html'), page(ferries));
  console.log(`public/timetable.html: ${ferries.length} ferries`);
}
