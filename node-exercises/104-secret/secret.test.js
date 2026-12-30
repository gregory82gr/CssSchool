import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';

const here = import.meta.dirname;
const git = (...args) => execFileSync('git', args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tracked = () => git('ls-files').split('\n').filter(Boolean);

test('this folder is a Git repository (run node setup.js)', () => {
  assert.ok(existsSync(here + '/.git'), 'Run node setup.js first.');
  assert.equal(realpathSync(git('rev-parse', '--show-toplevel')), realpathSync(here));
});

test('.env is no longer in the repository', () => {
  assert.ok(!tracked().includes('.env'), 'Take it out with git rm --cached .env');
});

test('.env is still on your disk', () => {
  assert.ok(existsSync(here + '/.env'), 'Use --cached: the file must stay on your computer');
});

test('.gitignore keeps .env out from now on', () => {
  assert.ok(tracked().includes('.gitignore'), 'Commit a .gitignore file');
  assert.doesNotThrow(() => git('check-ignore', '-q', '.env'), '.env should be ignored');
});

test('.env.example names the settings, without values', () => {
  assert.ok(tracked().includes('.env.example'), 'Commit a .env.example file');
  const lines = git('show', 'HEAD:.env.example').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const name of ['API_KEY', 'PORT']) {
    const line = lines.find((l) => l.startsWith(name + '='));
    assert.ok(line, '.env.example has no ' + name + '= line');
    assert.equal(line, name + '=', name + ' must have no value in .env.example');
  }
});

test('the fix is committed, with a message that says what changed', () => {
  const messages = git('log', '--format=%s').split('\n').filter(Boolean);
  assert.ok(messages.length >= 2, 'Commit your fix.');
  assert.ok(messages[0].trim().split(/\s+/).length >= 3, `"${messages[0]}" does not say what changed`);
  assert.equal(git('status', '--porcelain'), '', 'git status should say: nothing to commit, working tree clean');
});
