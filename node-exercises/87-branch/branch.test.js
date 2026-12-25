import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync, readFileSync } from 'node:fs';

const here = import.meta.dirname;
const git = (...args) => execFileSync('git', args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const has = (...args) => { try { git(...args); return true; } catch { return false; } };
const dark = /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/;

test('this folder is a Git repository (run node setup.js)', () => {
  assert.ok(existsSync(here + '/.git'), 'Run node setup.js first.');
  assert.equal(realpathSync(git('rev-parse', '--show-toplevel')), realpathSync(here));
});

test('there is a branch called dark-mode', () => {
  assert.ok(has('rev-parse', '--verify', '--quiet', 'refs/heads/dark-mode'), 'Make it with git switch -c dark-mode');
});

test('dark-mode has a commit of its own that changes style.css', () => {
  const commits = git('log', '--format=%h', 'dark-mode', '--', 'style.css').split('\n').filter(Boolean);
  assert.ok(commits.length >= 2, 'Commit your change to style.css on the dark-mode branch.');
  assert.match(git('show', 'dark-mode:style.css'), dark, 'style.css on dark-mode has no @media (prefers-color-scheme: dark)');
});

test('the dark mode gives the body a background and a color', () => {
  const css = git('show', 'dark-mode:style.css');
  const block = css.slice(css.search(dark));
  assert.match(block, /body\s*\{[^}]*background/, 'Set a dark background on body');
  assert.match(block, /body\s*\{[^}]*[^-]color\s*:/, 'Set a light color on body');
});

test('dark-mode is merged into main, and you are back on main', () => {
  assert.equal(git('branch', '--show-current'), 'main', 'Switch back with git switch main');
  assert.ok(has('merge-base', '--is-ancestor', 'dark-mode', 'main'), 'Merge it: git merge dark-mode');
  assert.match(readFileSync(here + '/style.css', 'utf8'), dark);
});

test('nothing is left uncommitted', () => {
  assert.equal(git('status', '--porcelain'), '', 'git status should say: nothing to commit, working tree clean');
});
