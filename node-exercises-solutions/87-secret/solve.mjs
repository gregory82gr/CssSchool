// What a learner types in the terminal, for the check of the exercises
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const env = { ...process.env, GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com' };
const run = (cmd, ...args) => execFileSync(cmd, args, { env, stdio: 'inherit' });
run(process.execPath, 'setup.js');
run('git', 'rm', '--cached', '.env');
writeFileSync('.gitignore', '.env\n');
writeFileSync('.env.example', '# Copy this file to .env and fill in the values\nAPI_KEY=\nPORT=\n');
run('git', 'add', '.gitignore', '.env.example');
run('git', 'commit', '-m', 'Stop tracking the .env file');
