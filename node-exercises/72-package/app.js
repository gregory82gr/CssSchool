import { readFileSync } from 'node:fs';

// Read our own package.json and say who we are
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
console.log(pkg.name + ' ' + pkg.version + ' · ' + (pkg.description || 'no description'));
