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

test('.gitignore keeps node_modules and .env out', () => {
  assert.ok(existsSync(here + '/.gitignore'), 'Write a .gitignore file.');
  for (const path of ['.env', 'node_modules/tiny-date/index.js']) {
    assert.doesNotThrow(() => git('check-ignore', '-q', path), path + ' should be ignored');
  }
});

test('the page and .gitignore are committed, the secret is not', () => {
  const files = tracked();
  for (const name of ['index.html', 'style.css', '.gitignore']) assert.ok(files.includes(name), name + ' is not committed');
  assert.ok(!files.includes('.env'), '.env must not be in the repository');
  assert.ok(!files.some((f) => f.startsWith('node_modules/')), 'node_modules must not be in the repository');
});

test('there are at least two commits, each with a real message', () => {
  const messages = git('log', '--format=%s').split('\n').filter(Boolean);
  assert.ok(messages.length >= 2, 'Make at least two commits.');
  for (const m of messages) {
    assert.ok(!weak.test(m.trim()) && m.trim().split(/\s+/).length >= 3, `"${m}" does not say what changed`);
  }
});

test('index.html was changed in a later commit', () => {
  const commits = git('log', '--format=%h', '--', 'index.html').split('\n').filter(Boolean);
  assert.ok(commits.length >= 2, 'Change index.html and commit it again.');
});

test('nothing is left uncommitted', () => {
  assert.equal(git('status', '--porcelain'), '', 'git status should say: nothing to commit, working tree clean');
});
