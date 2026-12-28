// Project 11 shows its solutions in the page, and the same files are the solutions of the folder
// p11-kaiki. This writes them from node-exercises-solutions/p11-kaiki into databases/project-11-code.js,
// so there is only one copy to edit.
// Run from the repository root: node tools/build-project-11.mjs    (--check: only compare)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const from = join(root, 'node-exercises-solutions', 'p11-kaiki');
const to = join(root, 'databases', 'project-11-code.js');

const files = readdirSync(from, { recursive: true }).map((name) => name.replaceAll('\\', '/'))
  .filter((name) => statSync(join(from, name)).isFile() && name !== 'solve.mjs').sort();
const code = Object.fromEntries(files.map((name) => [name, readFileSync(join(from, name), 'utf8')]));
const text = '/* Written by tools/build-project-11.mjs from node-exercises-solutions/p11-kaiki. Do not edit it here. */\n'
  + 'window.P11_CODE = ' + JSON.stringify(code, null, 2) + ';\n';

if (process.argv.includes('--check')) {
  if (readFileSync(to, 'utf8') !== text) {
    console.log('databases/project-11-code.js is old. Run: node tools/build-project-11.mjs');
    process.exit(1);
  }
  console.log('The solutions of Project 11 are the same in the page and in the folder.');
} else {
  writeFileSync(to, text);
  console.log('Wrote databases/project-11-code.js: ' + files.join(', '));
}
