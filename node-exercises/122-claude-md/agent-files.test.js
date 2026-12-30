// Do not change this file. It checks CLAUDE.md and .claude/settings.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const path = (name) => new URL(name, import.meta.url);
const guide = () => {
  assert.ok(existsSync(path('./CLAUDE.md')), 'Make a file CLAUDE.md in this folder.');
  return readFileSync(path('./CLAUDE.md'), 'utf8');
};
const rules = () => {
  assert.ok(existsSync(path('./.claude/settings.json')), 'Make a folder .claude with a file settings.json in it.');
  const text = readFileSync(path('./.claude/settings.json'), 'utf8');
  try { return JSON.parse(text).permissions ?? {}; } catch (err) { assert.fail('settings.json is not valid JSON: ' + err.message); }
};

test('CLAUDE.md is short: at most 40 lines', () => {
  const lines = guide().trim().split('\n').length;
  assert.ok(lines <= 40, `It has ${lines} lines.`);
});

test('CLAUDE.md has the two commands', () => {
  assert.match(guide(), /node scripts\/build\.js/, 'How is the page built?');
  assert.match(guide(), /node --test/, 'How are the tests run?');
});

test('CLAUDE.md says that public/timetable.html is not edited by hand', () => {
  const line = guide().split('\n').find((l) => /timetable\.html/.test(l) && /\b(not|never|don['’]t|generated|made by|built by)\b/i.test(l));
  assert.ok(line, 'In one line: name public/timetable.html, and say that it is generated and never edited by hand.');
});

test('CLAUDE.md says that prices are in cents', () => {
  assert.match(guide(), /\bcents?\b/i);
});

test('CLAUDE.md has no password in it', () => {
  assert.doesNotMatch(guide(), /octopus/i);
});

test('.claude/settings.json denies reading .env', () => {
  assert.ok((rules().deny ?? []).includes('Read(./.env)'), 'Add "Read(./.env)" to "deny".');
});

test('.claude/settings.json denies editing public/timetable.html', () => {
  assert.ok((rules().deny ?? []).includes('Edit(./public/timetable.html)'), 'Add "Edit(./public/timetable.html)" to "deny".');
});

test('.claude/settings.json asks before git push', () => {
  assert.ok((rules().ask ?? []).includes('Bash(git push *)'), 'Add "Bash(git push *)" to "ask".');
});
