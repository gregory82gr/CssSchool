// Makes this folder a Git repository, with the mistake already committed.
// Run once: node setup.js
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (existsSync('.git')) {
  console.log('This folder is already a repository. To start again, delete the hidden .git folder.');
  process.exit(1);
}
const git = (...args) => execFileSync('git', args, { stdio: 'inherit' });
git('init', '-b', 'main');
git('add', '.');
git('-c', 'user.name=Web School', '-c', 'user.email=school@example.com', 'commit', '-m', 'Add the ferry API server');
console.log('\nReady. Now look: git ls-files');
