// What a learner types in the terminal, for the check of the exercises
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
const env = { ...process.env, GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com' };
const git = (...args) => execFileSync('git', args, { env, stdio: 'inherit' });
git('init');
writeFileSync('.gitignore', 'node_modules/\n.env\n');
git('add', '.');
git('commit', '-m', 'Add the ferry page');
writeFileSync('index.html', readFileSync('index.html', 'utf8').replace('</body>', '  <p>Open every day from 7:00 to 22:00.</p>\n</body>'));
git('commit', '-am', 'Add the opening hours');
