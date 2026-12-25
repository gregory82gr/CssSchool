// What a learner types in the terminal, for the check of the exercises
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
const env = { ...process.env, GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com' };
const run = (cmd, ...args) => execFileSync(cmd, args, { env, stdio: 'inherit' });
run(process.execPath, 'setup.js');
run('git', 'switch', '-c', 'dark-mode');
appendFileSync('style.css', '\n@media (prefers-color-scheme: dark) {\n  body {\n    background: #121820;\n    color: #e8edf3;\n  }\n}\n');
run('git', 'commit', '-am', 'Add a dark mode');
run('git', 'switch', 'main');
run('git', 'merge', 'dark-mode');
