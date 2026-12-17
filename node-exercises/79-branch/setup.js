// Makes this folder a Git repository with a first commit on "main".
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
// The first commit is made in the name of Web School, so it works before you set up your own name
git('-c', 'user.name=Web School', '-c', 'user.email=school@example.com', 'commit', '-m', 'Start the Kaiki page');
console.log('\nReady. Now: git switch -c dark-mode');
