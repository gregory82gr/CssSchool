// Checks the practice Git of chapter 17 (gitRun in index.html) against the real one:
// many random series of commands and edits are played in both, and every answer must be the same.
// Commit ids and dates are different by nature, so they are taken out before comparing.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-git-lab.cjs          (needs git; SERIES=500 for more)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const SERIES = Number(process.env.SERIES || 60);
let seed = 7;
const pick = (list) => { seed = (seed * 48271) % 2147483647; return list[seed % list.length]; };
const COMMANDS = ['git status', 'git status', 'git diff', 'git diff --staged', 'git add .', 'git add index.html', 'git add style.css index.html', 'git add nothing.css', 'git add',
  'git commit -m "Change the text"', "git commit -m 'Fix it'", 'git commit -am "All of it"', 'git log --oneline', 'git log', 'git restore index.html', 'git restore .', 'git restore --staged style.css', 'git restore nothing.css', 'git diff style.css', 'git init'];
const LINES = ['<h1>Eleni</h1>', '<p>I bake bread.</p>', '', 'h1 { color: green; }', 'a', 'b', 'c'];
const change = (text) => {
  const lines = text ? text.replace(/\n$/, '').split('\n') : [];
  const at = seed % (lines.length + 1);
  const what = pick(['add', 'add', 'remove', 'replace', 'empty', 'many']);
  if (what === 'add') lines.splice(at, 0, pick(LINES));
  if (what === 'remove') lines.splice(at, 1);
  if (what === 'replace') lines.splice(at, 1, pick(LINES));
  if (what === 'empty' && seed % 3 === 0) lines.length = 0;
  if (what === 'many') lines.push('one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine');
  return lines.length ? lines.join('\n') + '\n' : '';
};
const same = (text) => text
  .replace(/^index [0-9a-f]+\.\.[0-9a-f]+.*\n/gm, '')
  .replace(/\b[0-9a-f]{40}\b/g, 'ID').replace(/\b[0-9a-f]{7}\b/g, 'ID').replace(/^Date: .*$/gm, 'Date')
  .replace(/in .*\/\.git\/$/m, 'in DIR')
  .replace('could not resolve HEAD', "could not resolve 'HEAD'") // older versions of git have no quotes here
  .replace(/^hint: .*\n/gm, '').replace(/^\(.*\)\n/gm, '').trimEnd();
// Two shortest descriptions of one change can differ in which equal line they keep. The sum must not.
const loose = (text) => text.split('\n').filter((l) => !/^@@/.test(l)).sort().join('\n');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  const start = await page.evaluate(() => { window.__st = gitNew(); return window.__st.work; });
  const problems = [];
  let compared = 0;
  for (let n = 0; n < SERIES && problems.length < 5; n++) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'git-lab-'));
    const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com', LC_ALL: 'C', GIT_CEILING_DIRECTORIES: os.tmpdir() };
    const work = { ...start };
    const write = () => Object.entries(work).forEach(([f, text]) => { if (!fs.existsSync(path.join(dir, f)) || fs.readFileSync(path.join(dir, f), 'utf8') !== text) fs.writeFileSync(path.join(dir, f), text); });
    write();
    await page.evaluate(() => { window.__st = gitNew(); });
    const played = [];
    for (let k = 0; k < 25; k++) {
      let line = k === 0 && n % 5 ? 'git init' : pick(COMMANDS);
      if (k && pick([0, 1, 2]) === 0) {
        const f = pick(Object.keys(work));
        work[f] = change(work[f]);
        write();
        await page.evaluate(([name, text]) => { window.__st.work[name] = text; }, [f, work[f]]);
        played.push(`(change ${f})`);
      }
      played.push(line);
      const real = spawnSync('sh', ['-c', line.replace(/^git /, 'git -c init.defaultBranch=main -c log.decorate=short -c core.autocrlf=false ')], { cwd: dir, env, encoding: 'utf8' });
      const ours = await page.evaluate((x) => gitRun(window.__st, x), line);
      for (const f of Object.keys(work)) work[f] = fs.readFileSync(path.join(dir, f), 'utf8');
      const files = await page.evaluate(() => window.__st.work);
      let a = same(real.stdout + real.stderr);
      const b = same(ours);
      // Outside a repository, git diff prints its whole manual: only the beginning counts
      if (/^(warning: Not a git repository|error: unknown option)/.test(a) && b.startsWith('warning: Not a git repository')) a = b;
      compared++;
      const equal = a === b || (/diff/.test(line) && loose(a) === loose(b));
      if (!equal || JSON.stringify(files) !== JSON.stringify(work)) {
        problems.push(`${played.join('\n  ')}\n--- real git\n${a}\n--- practice git\n${b}`);
        break;
      }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
  await browser.close();
  problems.forEach((p) => console.log(p + '\n'));
  console.log(problems.length ? `${problems.length} differences` : `All fine: ${compared} commands gave the same answer in both`);
  process.exit(problems.length ? 1 : 0);
})();
