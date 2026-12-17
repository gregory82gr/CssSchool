// Checks every Node.js exercise of Web School:
//   - the starter code must FAIL its tests (there is something to do),
//   - the solution must PASS them.
// The Git exercises need git on the PATH.
// Run: node tools/check-node-exercises.mjs
import { cpSync, mkdtempSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const kit = join(root, 'node-exercises');
const sols = join(root, 'node-exercises-solutions');
let failed = 0;

for (const name of readdirSync(kit, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const work = mkdtempSync(join(tmpdir(), 'ws-node-'));
  cpSync(join(kit, 'package.json'), join(work, 'package.json'));
  cpSync(join(kit, name), join(work, name), { recursive: true });
  const test = () => spawnSync(process.execPath, ['--test'], { cwd: join(work, name), encoding: 'utf8' }).status;

  const start = test();
  if (!existsSync(join(sols, name))) { console.log(`✖ ${name}: no solution folder`); failed++; continue; }
  // A solution is files laid over the starter, and/or a solve.mjs script
  // that does the steps a learner types (such as git commands) in the folder.
  cpSync(join(sols, name), join(work, name), { recursive: true, filter: (src) => !src.endsWith('solve.mjs') });
  if (existsSync(join(sols, name, 'solve.mjs'))) {
    const run = spawnSync(process.execPath, [join(sols, name, 'solve.mjs')], { cwd: join(work, name), encoding: 'utf8' });
    if (run.status !== 0) console.log(run.stdout + run.stderr);
  }
  const solution = test();

  const ok = start !== 0 && solution === 0;
  console.log(`${ok ? '✔' : '✖'} ${name}: starter ${start === 0 ? 'passes (should fail)' : 'fails'}, solution ${solution === 0 ? 'passes' : 'fails (should pass)'}`);
  if (!ok) failed++;
  rmSync(work, { recursive: true, force: true });
}
process.exitCode = failed ? 1 : 0;
