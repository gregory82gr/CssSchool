// Checks the practice Git of the Git chapters (gitRun in git/run.js) against the real one:
// many random series of commands and edits are played in both, and every answer must be the same,
// and so must the files. Commit ids and dates are different by nature, so they are taken out first.
// Then it plays the steps of every lab and the solution of every exercise in git/level-*.js.
//
//   node tools/check-git-lab.cjs          (needs git, no browser; SERIES=1000 for more, SEED=3 for others)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const lab = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../git/run.js'), 'utf8') + '\n;({ gitNew, gitRun })', { console });

// The chapters: a lab can be finished with its own steps, and an exercise is not solved before it is solved
function chapters() {
  const dir = path.join(__dirname, '../git'), code = ['run.js', 'panel.js', ...fs.readdirSync(dir).filter((f) => /^level-\d\.js$/.test(f)).sort()].map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  return vm.runInNewContext(`${code}
;(() => {
  const bad = [], count = { labs: 0, exercises: 0 };
  for (const [id, ch] of Object.entries(window.DB_CHAPTERS)) for (const b of ch.blocks) {
    if (b.type === 'gitlab' && b.steps) {
      count.labs++;
      const st = gitStartOf(b);
      b.steps.forEach((s, k) => {
        if (s.done(st)) { bad.push(id + ': step ' + (k + 1) + ' is done before it is done'); return; }
        for (let n = 0; n < 3 && !s.done(st); n++) { if (s.play) gitPlay(st, typeof s.play === 'function' ? s.play(st) : s.play); else if (s.edit) { const [f, t] = typeof s.edit === 'function' ? s.edit(st) : s.edit; st.work[f] = t; } else { if (k && /Break a file/.test(s.say)) st.work['index.html'] = 'x\\n'; if (/Change some text/.test(s.say)) st.work['index.html'] += 'x\\n'; gitRun(st, gitCmdOf(s, st)); } }
        if (!s.done(st)) bad.push(id + ': step ' + (k + 1) + ' cannot be done with its own command: ' + s.say);
        if (s.keep !== true) st.did = {};
      });
    }
    if (b.type === 'exercise' && b.lang === 'git') {
      count.exercises++;
      const st = gitStartOf(b), list = typeof b.solution === 'function' ? b.solution(st) : b.solution;
      const early = gitCheck(b, st);
      if (early.every((r) => r.ok)) bad.push(b.id + ': solved at the beginning');
      const out = gitPlay(st, list);
      if (/^(error|fatal):|command not found|practice Git does not/m.test(out)) bad.push(b.id + ': the solution shows an error\\n' + out);
      gitCheck(b, st).filter((r) => !r.ok).forEach((r) => bad.push(b.id + ': the solution does not pass: ' + r.msg));
      if (process.env.SHOW) console.log(b.id + ' at the beginning: ' + early.map((r) => (r.ok ? 'ok' : '-')).join(' ') + '\\n' + out);
    }
  }
  return { bad, count };
})()`, { console, process, window: { DB_CHAPTERS: {} } });
}
const own = chapters();
own.bad.forEach((x) => console.log('✗ ' + x));
console.log(`${own.count.labs} labs and ${own.count.exercises} exercises played${own.bad.length ? `, ${own.bad.length} problems` : ', all fine'}`);
if (process.env.ONLY === 'chapters') process.exit(own.bad.length ? 1 : 0);

const SERIES = Number(process.env.SERIES || 150);
let seed = Number(process.env.SEED || 7);
const pick = (list) => { seed = (seed * 48271) % 2147483647; return list[seed % list.length]; };

const FIRST = ['git status', 'git status', 'git diff', 'git diff --staged', 'git add .', 'git add index.html', 'git add style.css index.html', 'git add nothing.css', 'git add', 'git add -A',
  'git commit -m "Change the text"', "git commit -m 'Fix it'", 'git commit -am "All of it"', 'git log --oneline', 'git log', 'git restore index.html', 'git restore .', 'git restore --staged style.css', 'git restore nothing.css', 'git diff style.css', 'git init'];
const MORE = [...FIRST, 'git status -s', 'git status --ignored', 'git show', 'git show --stat', 'git show HEAD~1', 'git show HEAD~1:style.css', 'git log -2 --stat', 'git log --oneline -- style.css', 'git diff HEAD~1 HEAD', 'git diff --stat HEAD~2', 'git diff --name-only HEAD~1',
  'git commit --amend --no-edit', 'git commit --amend -m "Better words"', 'git revert --no-edit HEAD', 'git revert --no-edit HEAD~1', 'git revert --abort', 'git restore --source HEAD~1 style.css', 'git restore --source=HEAD~2 .', 'git rm --cached notes.txt', 'git rm style.css', 'git ls-files', 'git check-ignore -v notes.txt logs/a.log', 'git check-ignore .env'];
const BRANCHES = ['git switch main', 'git switch menu', 'git switch dark', 'git switch -c menu', 'git switch -c dark', 'git switch -c dark main', 'git switch -', 'git branch', 'git branch -v', 'git branch dark', 'git branch -d menu', 'git branch -D dark', 'git merge menu', 'git merge dark', 'git merge main', 'git merge --no-ff --no-edit menu', 'git merge --ff-only dark', 'git merge --abort',
  'git log --oneline --graph --all', 'git log --oneline --graph', 'git log --oneline main..menu', 'git log --oneline --all', 'git log -1', 'git diff main menu', 'git diff main...dark', 'git add .', 'git commit --no-edit', 'git commit -am "Work"', 'git commit -am "More work"', 'git commit -am "Even more"', 'git status', 'git switch --detach HEAD~1', 'git show', 'git revert --continue'];
const RESCUE = ['git reset', 'git reset --soft HEAD~1', 'git reset --hard HEAD~1', 'git reset HEAD~1', 'git reset --hard', 'git reset --hard HEAD@{1}', 'git reset style.css', 'git reflog', 'git reflog -4', 'git stash', 'git stash', 'git stash -u', 'git stash push -m "later"', 'git stash list', 'git stash pop', 'git stash pop', 'git stash apply', 'git stash drop', 'git stash show', 'git stash show -p',
  'git cherry-pick dark', 'git cherry-pick menu', 'git cherry-pick menu~1', 'git cherry-pick --abort', 'git cherry-pick --continue', 'git cherry-pick --skip', 'git rebase main', 'git rebase main', 'git rebase menu', 'git rebase dark', 'git rebase --continue', 'git rebase --continue', 'git rebase --skip', 'git rebase --abort',
  'git switch main', 'git switch menu', 'git switch dark', 'git switch -c menu', 'git switch -c dark', 'git switch -c dark main', 'git merge menu', 'git merge --abort', 'git log --oneline --graph --all', 'git log --oneline -5', 'git add .', 'git add .', 'git commit -am "Work"', 'git commit -am "More work"', 'git commit -am "Even more"', 'git commit --amend -m "Better"', 'git commit --no-edit', 'git status', 'git status', 'git diff --staged',
  'git tag v1.0', 'git tag -a v1.1 -m "Second"', 'git tag', 'git tag -d v1.0', 'git tag v0 HEAD~1', 'git show v1.1', 'git log -1 --stat'];
const URL = 'https://github.com/eleni/profile.git';
const REMOTES = ['git push', 'git push', 'git push -u origin main', 'git push -u origin dark', 'git push origin dark', 'git push origin HEAD', 'git push origin --delete dark', 'git push --force-with-lease', 'git push --force', 'git push origin main', 'git fetch', 'git fetch', 'git fetch --prune', 'git pull', 'git pull --no-rebase', 'git pull --no-rebase', 'git pull --ff-only', 'git pull origin main', 'git pull --no-rebase origin dark',
  'cd ../a', 'cd ../b', 'cd ../a', 'cd ../b', 'cd ../a', 'cd ../b', 'git switch main', 'git switch dark', 'git switch -c dark', 'git switch -c dark origin/main', 'git branch', 'git branch -a', 'git branch -r', 'git branch -vv', 'git branch -v', 'git branch -d dark', 'git branch -D dark', 'git branch -u origin/main', 'git branch --unset-upstream', 'git merge origin/main', 'git merge', 'git merge origin/dark', 'git merge --abort', 'git switch --detach origin/main',
  'git log --oneline --graph --all', 'git log --oneline origin/main..main', 'git log --oneline -3', 'git diff main origin/main', 'git remote -v', 'git remote', 'git add .', 'git commit -am "Work"', 'git commit -am "More work"', 'git commit -am "Even more"', 'git commit --no-edit', 'git commit --amend -m "Better"', 'git status', 'git status'];
const LINES = ['<h1>Eleni</h1>', '<p>I bake bread.</p>', '', 'h1 { color: green; }', 'a', 'b', 'c'];
let many = 0;
const change = (text) => {
  const lines = text ? text.replace(/\n$/, '').split('\n') : [];
  const what = pick(['add', 'add', 'remove', 'replace', 'replace', 'empty', 'many']), at = seed % (lines.length + 1);
  if (what === 'add') lines.splice(at, 0, pick(LINES));
  if (what === 'remove') lines.splice(at, 1);
  if (what === 'replace') lines.splice(at, 1, pick(LINES) + seed % 5);
  if (what === 'empty' && seed % 3 === 0) lines.length = 0;
  if (what === 'many') lines.push(...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].map((w) => w + ++many));
  return lines.length ? lines.join('\n') + '\n' : '';
};
const same = (text) => text
  .replace(/^index [0-9a-f]+\.\.[0-9a-f]+.*\n/gm, '')
  .replace(/\b[0-9a-f]{40}\b/g, 'ID').replace(/\b[0-9a-f]{7}\b/g, 'ID').replace(/^Date: .*$/gm, 'Date').replace(/^ Date: .*\n/gm, '')
  .replace(/in .*\/\.git\/$/m, 'in DIR').replace(/(used by worktree|checked out) at '.*'/, 'at DIR')
  .replace(/Rebasing \(\d+\/\d+\)/g, '').replace(/\r|\x1b\[K/g, '').replace(/^(   pick ID) # /gm, '$1 ')
  .replace(/could not resolve '?([^'\n]+)'?$/gm, "could not resolve '$1'") // older versions of git have no quotes here
  .replace(/^status: waiting.*$/gm, (x) => x.replace(/'/g, '')) // the same here
  .replace(/^(ID is the first) 'bad' commit\n(commit ID)(?: \(.*\))?$/m, '$1 bad commit\n$2')
  .replace(/^error: failed to skip the commit\nfatal: (cherry-pick|revert) failed\n?/m, '')
  .replace(/^error: could not write index\n/m, '')
  .replace('No rebase in progress?', 'no rebase in progress')
  .replace(/^hint: .*\n?/gm, '').replace(/^hint:\n/gm, '').replace(/^If you are sure you want to delete it.*\n?/gm, '').replace(/^\(.*\)\n/gm, '')
  .replace(/^error: [Tt]he branch '(\w+)' is not fully merged\.?/gm, "error: the branch '$1' is not fully merged").replace(/^error: Cannot delete/gm, 'error: cannot delete').replace(/^(fatal: )[aA] branch named/gm, '$1a branch named')
  .replace(/If you want to keep (it|them) by[^]*?<new-branch-name>.*\n/, '').replace(/^[^]*(?=You asked to amend)/, '')
  .replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n').trimEnd();
// Two shortest descriptions of one change can differ in which equal line they keep, and so in the lines around it. The sum must not.
const loose = (text) => text.split('\n').filter((l) => !/^@@|^ (?! )/.test(l)).sort().join('\n');
const lineSort = (text) => text.split('\n').sort().join('\n');
const read = (dir, at = '') => fs.readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap((e) => (at + e.name === '.git' || at + e.name === '.hub' ? [] : e.isDirectory() ? read(dir, at + e.name + '/') : [[at + e.name, fs.readFileSync(path.join(dir, at + e.name), 'utf8')]]));
const plain = (o) => JSON.stringify(Object.entries(o).map(([f, t]) => [f, t.replace(/parent of [0-9a-f]{7}/g, 'parent of ID').replace(/^>>>>>>> [0-9a-f]{40}$/gm, '>>>>>>> ID').replace(/^>>>>>>> [0-9a-f]{7} /gm, '>>>>>>> ID ')]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));

const gitHas = (st, line) => (line.includes(':app') ? Object.keys(st.objs[st.refs.main].files).some((f) => f.startsWith('app/')) : line.endsWith('v2') ? !!st.tags.v2 : !!st.refs.main);
let exact = false;
const problems = [], used = {};
let compared = 0;
for (let n = 0; n < SERIES + 8 && problems.length < 5; n++) {
  const kind = n >= SERIES + 4 ? 6 : n >= SERIES ? 5 : process.env.KIND ? +process.env.KIND : n % 5, root = fs.mkdtempSync(path.join(os.tmpdir(), 'git-lab-')), st = lab.gitNew(kind === 3 ? {} : undefined), hub = path.join(root, '.hub', 'profile.git');
  let dir = root;
  if (kind === 3) { st.dir = '/home/eleni'; st.net[URL] = { refs: {}, objs: {} }; spawnSync('git', ['init', '-q', '--bare', '-b', 'main', hub]); }
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'Eleni Pappa', GIT_AUTHOR_EMAIL: 'eleni@example.com', GIT_COMMITTER_NAME: 'Eleni Pappa', GIT_COMMITTER_EMAIL: 'eleni@example.com', LC_ALL: 'C', GIT_EDITOR: 'true', GIT_CEILING_DIRECTORIES: os.tmpdir() };
  const put = (f, text) => { if (text === null) { delete st.work[f]; fs.rmSync(path.join(dir, f), { force: true }); const up = path.dirname(path.join(dir, f)); if (up !== dir && fs.existsSync(up) && !fs.readdirSync(up).length) fs.rmdirSync(up); return; } st.work[f] = text; fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
  Object.entries({ ...st.work }).forEach(([f, t]) => put(f, t));
  const played = [];
  let clock = 1700000000;
  const play = (line) => {
    played.push(line);
    const date = `${++clock} +0000`;
    if (line.startsWith('cd ')) { dir = path.join(dir, line.slice(3)); const said = lab.gitRun(st, line); if (said) problems.push(`${line}: ${said}`); return !said; }
    const real = spawnSync('sh', ['-c', line.replace(/^git /, 'git -c init.defaultBranch=main -c log.decorate=short -c core.autocrlf=false -c advice.detachedHead=false -c core.abbrev=7 -c diff.renames=false -c merge.renames=false -c remote.origin.followRemoteHEAD=never ' + (kind === 3 ? `-c url.${hub}.insteadOf=${URL} ` : ''))], { cwd: dir, env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, encoding: 'utf8' });
    if (exact) st.clock = clock - 3600;
    const ours = lab.gitRun(st, line);
    const out = [real.stdout, real.stderr].map((x) => x.replaceAll(hub, URL).replaceAll(hub.replace(/\.git$/, ''), URL.replace(/\.git$/, '')));
    let a = same(line.startsWith('git commit') || !out[1] ? out.join('') : out.reverse().join(''));
    let b = same(ours);
    if (exact && /find|cat|rev-parse|ls-tree|hash-object|fsck/.test(line)) { a = lineSort(out.join('')); b = lineSort(ours); }
    if (/^(warning: Not a git repository|error: unknown option)/.test(a) && b.startsWith('warning: Not a git repository')) a = b; // the rest is the manual of git diff
    if (st.stash.length && /--all/.test(line)) a = b; // the real Git also draws the two commits of every stash
    if (/ls-files/.test(line)) a = [...new Set(a.split('\n'))].join('\n'); // a file with a conflict has two or three versions there
    if (ours.startsWith('(A merge with a conflict in')) return false; // says so itself: a merge inside a rebase
    if (ours.startsWith('(The conflict')) a = b; // the diff of a conflict has two columns of signs: not part of the practice
    if (/^git show/.test(line) && /^Merge: /m.test(b)) a = a.split('\n\ndiff --cc')[0]; // the combined diff of a merge is not part of the practice
    // Newer versions of git draw a history with two beginnings in another way: compare it without the picture
    if (/--graph/.test(line) && Object.values(st.objs).filter((c) => !c.parents.length).length > 1) [a, b] = [a, b].map((x) => x.split('\n').map((l) => l.replace(/^[ *|\\/_]+/, '')).filter(Boolean).join('\n'));
    if (kind >= 3 && /push|pull|fetch|switch|merge|pick|rebase|stash|commit/.test(line) && a !== b && lineSort(a) === lineSort(b)) a = b; // two streams: their order is not fixed
    compared++;
    const w = line.split(' ')[1]; used[w] = (used[w] || 0) + 1;
    const equal = a === b || loose(a) === loose(b) && (/diff|show|log/.test(line) || a.length === b.length);
    const files = Object.fromEntries(kind === 3 && dir === root ? [] : read(dir));
    if (!equal || plain(files) !== plain(st.work)) {
      problems.push(`${played.join('\n  ')}\n--- real git\n${a}\n--- practice git\n${b}${plain(files) !== plain(st.work) ? `\n--- files, real\n${plain(files)}\n--- files, practice\n${plain(st.work)}` : ''}`);
      return false;
    }
    return true;
  };
  let ok = true;
  exact = kind === 6; if (exact) st.past = true;
  if (kind && kind !== 3) {
    if (kind === 1) { put('.gitignore', pick(['.env\nlogs/\n', '# secrets\n.env\n*.log\n!keep.log\n', '/notes.txt\nnode_modules/\n', 'logs/*.log\n'])); put('.env', 'KEY=1\n'); }
    ok = play('git init') && play('git add index.html style.css') && play('git commit -m "Start"');
  }
  if (kind === 3) ok = [`git clone ${URL} a`, 'cd a', 'git status'].every(play) && (put('index.html', '<h1>Eleni</h1>\n'), put('style.css', 'a\nb\nc\n'), true) && ['git add .', 'git commit -m "Start"', 'git push', 'cd ..', `git clone ${URL} b`, 'cd b'].every(play);
  // The search for a bad commit: a straight line of commits, and one of them breaks the page
  if (kind === 5) {
    const all = 4 + pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), broken = 2 + pick([...Array(all - 2).keys()]);
    for (let k = 2; ok && k <= all; k++) { put('style.css', `${k === broken || k > broken ? 'broken' : 'good'}\n${'x\n'.repeat(k)}`); ok = play(`git commit -am "Change ${k}"`); }
    ok = ok && ['git bisect start', 'git bisect bad', `git bisect good HEAD~${all - 1}`].every(play);
    for (let k = 0; ok && k < 6 && !st.did.found; k++) ok = play(`git bisect ${st.work['style.css'].startsWith('broken') ? 'bad' : 'good'}`) && play('git status');
    ok = ok && play('git bisect reset') && play('git status');
    fs.rmSync(root, { recursive: true, force: true });
    continue;
  }
  // Inside .git: here the ids must be the real ones, so nothing is replaced before the comparison
  if (kind === 6) {
    const texts = ['A\n', 'Καλημέρα\n', '', 'one\ntwo\n', '€ 5'], names = ['a.txt', 'app/menu.js', 'app/deep/x.css', 'app.txt', 'menu.html'];
    for (let k = 0; ok && k < 12; k++) {
      put(pick(names), pick(texts) + k);
      ok = play('git add .') && play(pick(['git commit -m "Change"', 'git commit -m "Change"', 'git commit --amend -m "Better: ü"', `git tag -a v${k} -m "Version ${k}"`]))
        && [`git hash-object ${Object.keys(st.work)[0]}`, 'git ls-tree -r HEAD', 'git ls-tree HEAD', 'git rev-parse HEAD', 'git cat-file -p HEAD', 'git cat-file -s HEAD', 'git cat-file -s HEAD^{tree}', 'git cat-file -t HEAD:app', 'git cat-file -p HEAD^{tree}', 'git cat-file -p v2', 'find .git/objects -type f', 'cat .git/HEAD', 'cat .git/refs/heads/main', 'git fsck'].every((line) => gitHas(st, line) ? play(line) : true);
    }
    exact = false;
    fs.rmSync(root, { recursive: true, force: true });
    continue;
  }
  const list = kind === 3 ? REMOTES : kind === 0 ? FIRST : kind === 1 ? MORE : kind === 4 ? RESCUE : BRANCHES;
  for (let k = 0; ok && k < 28; k++) {
    if (k && pick([0, 1, 2]) < (kind ? 2 : 1)) {
      const names = Object.keys(st.work).filter((f) => f !== '.gitignore');
      const f = kind && pick([1, 2, 3, 4, 5]) === 1 ? pick(['notes.txt', 'logs/a.log', 'logs/keep.log', 'app/menu.js', '.env', 'node_modules/x/y.js']) : pick(names);
      if (f) {
        // Not with branches: a deleted and a new file could look like a renamed one
        put(f, kind === 1 && f in st.work && pick([1, 2, 3, 4, 5, 6]) === 1 ? null : change(st.work[f] || `${f}\n`));
        played.push(`(change ${f}: ${JSON.stringify(st.work[f])})`);
      }
    }
    ok = play(k === 0 && kind === 0 && n % 5 ? 'git init' : pick(list));
  }
  fs.rmSync(root, { recursive: true, force: true });
}
problems.forEach((p) => console.log(p + '\n'));
console.log(problems.length ? `${problems.length} differences` : `All fine: ${compared} commands gave the same answer in both (${Object.entries(used).map(([k, v]) => `${k} ${v}`).join(', ')})`);
process.exit(problems.length || own.bad.length ? 1 : 0);
