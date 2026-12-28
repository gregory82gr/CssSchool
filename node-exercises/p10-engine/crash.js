// Finished. The hard test, with real files: node crash.js
// A second program moves money between ten accounts, as fast as it can. We kill it in the middle of its work,
// open the database again, and count the money. Ten times.
// (Killing a program is not a power failure: what it gave to the operating system still reaches the disk.
//  For real power failures, see the last test of step 4.)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Database } from './engine.js';
import { Disk } from './disk.js';

const ACCOUNTS = 10, START = 100;
const open = (dir) => new Database(new Disk(join(dir, 'bank.db')), new Disk(join(dir, 'bank.log')));

if (process.argv[2] === 'work') {
  const db = open(process.argv[3]);
  process.stdout.write('ready');
  while (true) {
    db.transaction((t) => {
      const [from, to] = [1, 2].map(() => 1 + Math.floor(Math.random() * ACCOUNTS));
      if (from === to) return;
      const a = t.get(from), b = t.get(to);
      t.put({ ...a, money: a.money - 1, moves: a.moves + 1 });
      t.put({ ...b, money: b.money + 1 });
    });
  }
} else {
  const dir = mkdtempSync(join(tmpdir(), 'p10-crash-'));
  open(dir).transaction((t) => { for (let id = 1; id <= ACCOUNTS; id++) t.put({ id, money: START, moves: 0 }); });
  for (let round = 1; round <= 10; round++) {
    const child = spawn(process.execPath, [import.meta.filename, 'work', dir], { stdio: ['ignore', 'pipe', 'inherit'] });
    await new Promise((ready) => child.stdout.once('data', ready));
    await new Promise((later) => setTimeout(later, 50 + Math.random() * 200));
    child.kill('SIGKILL');
    await new Promise((gone) => child.once('exit', gone));
    const db = open(dir), rows = db.transaction((t) => t.range(1, ACCOUNTS));
    const money = rows.reduce((sum, r) => sum + r.money, 0), moves = rows.reduce((sum, r) => sum + r.moves, 0);
    console.log(`Round ${round}: killed. Repaired pages: ${db.repaired}. Moves so far: ${moves}. Money: ${money} ${money === ACCOUNTS * START ? '✔' : '✖ It should be ' + ACCOUNTS * START}`);
    if (money !== ACCOUNTS * START) process.exitCode = 1;
  }
  rmSync(dir, { recursive: true, force: true });
}
