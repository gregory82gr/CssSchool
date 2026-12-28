// Runs a query in a program of its own, and ends that program if it takes too long
import { fork } from 'node:child_process';
import { join } from 'node:path';

export function safeQuery(file, sql, { maxRows = 50, timeout = 2000 } = {}) {
  return new Promise((resolve) => {
    const child = fork(join(import.meta.dirname, 'query-process.js'), { execArgv: ['--no-warnings'], stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
    const end = (result) => { clearTimeout(clock); child.kill('SIGKILL'); resolve(result); };
    const clock = setTimeout(() => end({ error: 'The query took too long.' }), timeout);
    child.once('message', end);
    child.once('error', (err) => end({ error: err.message }));
    child.once('exit', () => end({ error: 'The query stopped without an answer.' }));
    child.send({ file, sql, maxRows });
  });
}
