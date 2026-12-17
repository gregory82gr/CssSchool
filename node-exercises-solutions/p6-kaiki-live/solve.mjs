// What a learner types in the terminal, for the check of the exercises
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const env = { ...process.env, GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com' };
const git = (...args) => execFileSync('git', args, { env, stdio: 'inherit' });
git('init', '-b', 'main');
writeFileSync('.gitignore', 'node_modules/\n.env\ndata/bookings.json\n');
writeFileSync('.env.example', '# Copy to .env for your computer; on the host, set them in its settings\nPORT=\nALLOWED_ORIGIN=\nDATA_DIR=\n');
git('add', '.');
git('commit', '-m', 'Get Kaiki ready to go online');
