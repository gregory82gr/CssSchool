import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';

const here = import.meta.dirname;
const git = (...args) => execFileSync('git', args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tracked = () => git('ls-files').split('\n').filter(Boolean);
const weak = /^(update|updates|fix|fixes|changes|change|stuff|wip|commit|test|\.+)$/i;

test('this folder is a Git repository of its own', () => {
  assert.ok(existsSync(here + '/.git'), 'Run git init in this folder.');
  assert.equal(realpathSync(git('rev-parse', '--show-toplevel')), realpathSync(here));
});

test('.gitignore keeps node_modules, .env and the bookings out', () => {
  for (const path of ['node_modules/x/index.js', '.env', 'data/bookings.json']) {
    assert.doesNotThrow(() => git('check-ignore', '-q', '--no-index', path), path + ' should be ignored');
  }
});

test('the app is committed, with .gitignore and .env.example', () => {
  const files = tracked();
  for (const name of ['server.js', 'start.js', 'package.json', 'data/routes.json', 'public/index.html', '.gitignore', '.env.example']) {
    assert.ok(files.includes(name), name + ' is not committed');
  }
  assert.ok(!files.includes('.env') && !files.includes('data/bookings.json'), '.env and data/bookings.json must not be committed');
});

test('.env.example names PORT, ALLOWED_ORIGIN and DATA_DIR, without values', () => {
  const lines = git('show', 'HEAD:.env.example').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const name of ['PORT', 'ALLOWED_ORIGIN', 'DATA_DIR']) {
    assert.ok(lines.includes(name + '='), '.env.example needs the line ' + name + '=');
  }
});

test('every commit has a real message', () => {
  for (const m of git('log', '--format=%s').split('\n').filter(Boolean)) {
    assert.ok(!weak.test(m.trim()) && m.trim().split(/\s+/).length >= 3, `"${m}" does not say what changed`);
  }
});

test('nothing is left uncommitted', () => {
  assert.equal(git('status', '--porcelain'), '', 'Commit your work: git status should be clean');
});
