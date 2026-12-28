// What a learner types in the terminal, for the check of the exercises
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
rmSync('server.step4.js', { force: true });
const env = { ...process.env, GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com' };
const git = (...args) => execFileSync('git', args, { env, stdio: 'inherit' });
git('init', '-b', 'main');
writeFileSync('.gitignore', 'node_modules/\n.env\ndata/\n');
git('add', '.');
git('commit', '-m', 'Add Kaiki with its database, API and page');
