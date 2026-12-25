import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { page } from './scripts/build.js';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('prices are shown in euros', () => {
  assert.match(page([{ time: '13:15', to: 'Aegina', price: 1200 }]), /Aegina €12\.00/);
});

test('public/timetable.html is what the script makes', () => {
  assert.equal(read('./public/timetable.html'), page(JSON.parse(read('./ferries.json'))));
});
