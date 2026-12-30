/* The practice Git: gitRun(st, line) runs one command on the state `st` and returns what Git would print.
   No real Git runs here. The answers follow the real program: tools/check-git-lab.cjs plays the same
   commands in both and compares. What this Git does not know, it says in a line between brackets.
   The panel around it, and the exercises, are in panel.js; the chapters are in level-*.js.

   The state:
     work     { path: text }                       the files in the folder
     index    { path: text }                       the staging area: the whole next commit, not only the changes
     objs     { id: { id, message, files, parents, at, who } }   all commits
     refs     { main: id }                         the branches: a name and the commit it points to
     head     { branch } or { id }                 where you are; { id } is a detached HEAD
     op       null or { kind, … }                  a merge, revert… that waits for the solution of a conflict
     unmerged { path: 'both modified' }            files with a conflict
     remotes  { origin: url }                      the names of other copies
     track    { 'origin/main': id }                where their branches were when this folder last asked
     up       { main: 'origin/main' }              the upstream of each branch
     tags     { 'v1.0': { id, message, who, at } } names that do not move
     stash    [{ base, work, index, extra, on }]   work put aside, the newest first
     orig     id                                   ORIG_HEAD: where you were before the last big step
     bisect   { bad, good: [], from }              the search for a bad commit
     net      { url: { refs, objs } }              the repositories on GitHub, shared by all folders
     folders  { dir: … }                           other folders on this computer, while you are not in them (cd)
     did      { diff: true }                       what was already used, for the steps of a lab */

const GIT_START = {
  'index.html': '<h1>Eleni Pappa</h1>\n<p>I bake bread in Athens.</p>\n<a href="mailto:eleni@example.com">Write to me</a>\n',
  'style.css': 'body { font-family: sans-serif; }\nh1 { color: navy; }\n',
};
const GIT_ELENI = { name: 'Eleni Pappa', email: 'eleni@example.com' };
const gitNew = (files = GIT_START) => ({ repo: false, dir: '/home/eleni/profile', me: GIT_ELENI, work: { ...files }, index: {}, objs: {}, refs: {}, head: { branch: 'main' }, before: null, op: null, unmerged: {}, reflog: [], remotes: {}, track: {}, up: {}, tags: {}, stash: [], orig: null, bisect: null, kept: {}, conf: {}, net: {}, folders: {}, clock: 0, did: {} });

/* ---------- small helpers ---------- */
const gitHeadId = (st) => (st.head.branch ? st.refs[st.head.branch] : st.head.id) || null;
const gitFiles = (st, id) => (id ? st.objs[id].files : {});
const gitHead = (st) => gitFiles(st, gitHeadId(st));
const gitShort = (id) => id.slice(0, 7);
const gitSubject = (c) => c.message.split('\n')[0];
const gitChanged = (from, to) => [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((f) => from[f] !== to[f]).sort();
const gitLines = (text) => (text ? text.replace(/\n$/, '').split('\n') : []);
/* The commits from one place back to the first, newest first */
function gitHistory(st, from) {
  const seen = new Set(), todo = [].concat(from).filter(Boolean);
  while (todo.length) { const id = todo.pop(); if (seen.has(id)) continue; seen.add(id); todo.push(...st.objs[id].parents); }
  return [...seen].map((id) => st.objs[id]).sort((a, b) => b.at - a.at);
}
/* Every commit that has a name: branches, and the branches of other copies */
const gitNamed = (st) => [...Object.values(st.refs), ...Object.values(st.track), ...Object.values(st.tags || {}).map((t) => t.id)];
const gitIsIn = (st, id, of) => gitHistory(st, of).some((c) => c.id === id);
/* The newest commit that both have */
function gitBase(st, a, b) {
  const have = new Set(gitHistory(st, a).map((c) => c.id));
  const c = gitHistory(st, b).find((x) => have.has(x.id));
  return c ? c.id : null;
}
/* The ids are the real ones: SHA-1 of the type, the length, and the content, as in the .git folder of the real Git */
const gitShaKnown = new Map();
function gitSha(type, body) {
  const key = typeof body === 'string' ? `${type}\0${body}` : null;
  if (key && gitShaKnown.has(key)) return gitShaKnown.get(key);
  const data = typeof body === 'string' ? gitBytes(body) : body, all = [...gitBytes(`${type} ${data.length}\0`), ...data], bits = all.length * 8;
  all.push(0x80); while (all.length % 64 !== 56) all.push(0);
  for (let k = 7; k >= 0; k--) all.push(Math.floor(bits / 2 ** (8 * k)) & 255);
  const turn = (x, n) => (x << n) | (x >>> (32 - n)), h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0], w = [];
  for (let at = 0; at < all.length; at += 64) {
    for (let t = 0; t < 80; t++) w[t] = t < 16 ? (all[at + 4 * t] << 24) | (all[at + 4 * t + 1] << 16) | (all[at + 4 * t + 2] << 8) | all[at + 4 * t + 3] : turn(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
    let [a, b, c, d, e] = h;
    for (let t = 0; t < 80; t++) {
      const f = t < 20 ? ((b & c) | (~b & d)) + 0x5a827999 : t < 40 ? (b ^ c ^ d) + 0x6ed9eba1 : t < 60 ? ((b & c) | (b & d) | (c & d)) + 0x8f1bbcdc : (b ^ c ^ d) + 0xca62c1d6;
      [a, b, c, d, e] = [(turn(a, 5) + f + e + w[t]) | 0, a, turn(b, 30), c, d];
    }
    [a, b, c, d, e].forEach((x, k) => { h[k] = (h[k] + x) | 0; });
  }
  const id = h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  if (key) { if (gitShaKnown.size > 5000) gitShaKnown.clear(); gitShaKnown.set(key, id); }
  return id;
}
/* Text as UTF-8, without TextEncoder, so that it also runs where that is missing */
function gitBytes(text) { return unescape(encodeURIComponent(text)).split('').map((c) => c.charCodeAt(0)); }
/* The tree of some files, with the trees of its folders: { id, list: [[mode, type, id, name]] }. all collects them by id */
function gitTree(files, all = {}) {
  const list = [], folders = {};
  for (const [f, text] of Object.entries(files)) {
    const cut = f.indexOf('/');
    if (cut < 0) list.push(['100644', 'blob', gitSha('blob', text), f]); else (folders[f.slice(0, cut)] = folders[f.slice(0, cut)] || {})[f.slice(cut + 1)] = text;
  }
  for (const [name, inside] of Object.entries(folders)) list.push(['040000', 'tree', gitTree(inside, all).id, name]);
  const sort = (x) => x[3] + (x[1] === 'tree' ? '/' : '');
  list.sort((a, b) => (sort(a) < sort(b) ? -1 : 1));
  const id = gitSha('tree', list.flatMap(([mode, , of, name]) => [...gitBytes(`${mode.replace(/^0/, '')} ${name}\0`), ...of.match(/../g).map((x) => parseInt(x, 16))]));
  all[id] = list; return { id, list };
}
const gitWho = (who, at) => `${who.name} <${who.email}> ${who.when || at} +0000`;
const gitCommitText = (c) => `tree ${gitTree(c.files).id}\n${c.parents.map((p) => `parent ${p}\n`).join('')}author ${gitWho(c.who, c.at)}\ncommitter ${gitWho({ ...(c.by || c.who), when: 0 }, c.at)}\n\n${c.message}\n`;
const gitTagText = (name, t) => `object ${t.id}\ntype commit\ntag ${name}\ntagger ${gitWho(t.who, t.at)}\n\n${t.message}\n`;
class GitStop extends Error { constructor(say) { super(say); this.say = say; } }
const gitStop = (say) => { throw new GitStop(say); };
const gitUnknown = (rev) => gitStop(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'\n`);

/* A name for a commit (HEAD, HEAD~2, main, 3f2a9c1…) → its id, or null */
function gitFind(st, rev) {
  const m = /^(.*?)((?:~\d*|\^\d*)*)$/.exec(rev);
  let id = null;
  const name = m[1] || 'HEAD';
  if (name === 'HEAD' || name === '@') id = gitHeadId(st);
  else if (/^(HEAD)?@\{\d+\}$/.test(name)) { const n = +/\d+/.exec(name)[0]; if (!st.reflog[n]) gitStop(`fatal: log for 'HEAD' only has ${st.reflog.length} entries\n`); id = st.reflog[n].id; }
  else if (name === 'ORIG_HEAD') id = st.orig;
  else if (st.tags[name]) id = st.tags[name].id;
  else if (st.refs[name]) id = st.refs[name];
  else if (st.track[name]) id = st.track[name];
  else if (/^[0-9a-f]{4,40}$/.test(name)) { const hit = Object.keys(st.objs).filter((x) => x.startsWith(name)); if (hit.length === 1) id = hit[0]; }
  for (const step of m[2].match(/[~^]\d*/g) || []) {
    if (!id) return null;
    const n = step.length > 1 ? +step.slice(1) : 1;
    if (step[0] === '^') id = n === 0 ? id : st.objs[id].parents[n - 1] || null;
    else for (let k = 0; k < n && id; k++) id = st.objs[id].parents[0] || null;
  }
  return id;
}

/* ---------- comparing texts ---------- */
/* The lines of two texts, side by side: [' ' | '-' | '+', line] */
function gitCompare(a, b) {
  const x = Array.isArray(a) ? a : gitLines(a), y = Array.isArray(b) ? b : gitLines(b);
  const same = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) same[i][j] = x[i] === y[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push([' ', x[i]]); i++; j++; }
    else if (i < x.length && (j === y.length || same[i + 1][j] >= same[i][j + 1])) out.push(['-', x[i++]]);
    else out.push(['+', y[j++]]);
  }
  return out;
}
function gitDiff(from, to, files) {
  return files.filter((f) => from[f] !== to[f]).map((f) => {
    const rows = gitCompare(from[f], to[f]), at = rows.map((r, k) => (r[0] === ' ' ? -1 : k)).filter((k) => k >= 0);
    const head = `diff --git a/${f} b/${f}\n${f in from ? '' : 'new file mode 100644\n'}${f in to ? '' : 'deleted file mode 100644\n'}`;
    if (!at.length) return head;
    // Changes that are close together share one hunk, with three lines around them
    const hunks = [];
    for (const k of at) {
      const last = hunks[hunks.length - 1];
      if (last && k - last[1] <= 7) last[1] = k; else hunks.push([k, k]);
    }
    const side = (sign, a, b) => {
      const before = rows.slice(0, a).filter((r) => r[0] !== sign).length, n = rows.slice(a, b).filter((r) => r[0] !== sign).length;
      return `${n ? before + 1 : before}${n === 1 ? '' : `,${n}`}`;
    };
    return `${head}--- ${f in from ? `a/${f}` : '/dev/null'}\n+++ ${f in to ? `b/${f}` : '/dev/null'}\n` + hunks.map(([a, b]) => {
      const s = Math.max(0, a - 3), e = Math.min(rows.length, b + 4);
      return `@@ -${side('+', s, e)} +${side('-', s, e)} @@\n${rows.slice(s, e).map((r) => r.join('') + '\n').join('')}`;
    }).join('');
  }).join('');
}
const gitCount = (a, b) => { let plus = 0, minus = 0; for (const [s] of gitCompare(a, b)) { if (s === '+') plus++; if (s === '-') minus++; } return [plus, minus]; };
const gitN = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;
/* “ 1 file changed, 2 insertions(+)” */
function gitSum(from, to) {
  const files = gitChanged(from, to);
  let plus = 0, minus = 0;
  for (const f of files) { const [p, m] = gitCount(from[f], to[f]); plus += p; minus += m; }
  return ` ${gitN(files.length, 'file')} changed${plus || !minus ? `, ${gitN(plus, 'insertion')}(+)` : ''}${minus || !plus ? `, ${gitN(minus, 'deletion')}(-)` : ''}\n`;
}
const gitModes = (from, to) => gitChanged(from, to).filter((f) => !(f in from) || !(f in to)).map((f) => ` ${f in to ? 'create' : 'delete'} mode 100644 ${f}\n`).join('');
/* The picture with + and - for every file */
function gitStat(from, to) {
  const rows = gitChanged(from, to).map((f) => [f, ...gitCount(from[f], to[f])]);
  if (!rows.length) return '';
  const name = Math.max(...rows.map((r) => r[0].length)), num = String(Math.max(...rows.map((r) => r[1] + r[2]))).length, top = Math.max(...rows.map((r) => r[1] + r[2]));
  const scale = (k) => (top <= 40 ? k : k && Math.max(1, Math.round((k * 40) / top)));
  return rows.map(([f, p, m]) => ` ${f.padEnd(name)} | ${String(p + m).padStart(num)}${p + m ? ' ' : ''}${'+'.repeat(scale(p))}${'-'.repeat(scale(m))}\n`).join('') + gitSum(from, to);
}

/* ---------- .gitignore ---------- */
function gitIgnoreRules(st) {
  return gitLines(st.work['.gitignore']).map((text, k) => {
    let p = text.replace(/\s+$/, '');
    if (!p || p.startsWith('#')) return null;
    const not = p.startsWith('!'); if (not) p = p.slice(1);
    const dir = p.endsWith('/'); if (dir) p = p.slice(0, -1);
    const fixed = p.includes('/'); p = p.replace(/^\//, '');
    const re = p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/|\/\*\*|\*|\?/g, (x) => ({ '**/': '(?:.*/)?', '/**': '/.*', '*': '[^/]*', '?': '[^/]' }[x]));
    return { text: text.replace(/\s+$/, ''), line: k + 1, not, dir, re: new RegExp(`^${fixed ? '' : '(?:.*/)?'}${re}$`) };
  }).filter(Boolean);
}
/* The rule that decides about a path, and the part of the path it fits (a folder above it, or the file itself) */
function gitIgnored(st, path) {
  const rules = gitIgnoreRules(st), parts = path.replace(/\/$/, '').split('/');
  for (let k = 1; k <= parts.length; k++) {
    const p = parts.slice(0, k).join('/'), isDir = k < parts.length || path.endsWith('/') || Object.keys(st.work).some((f) => f.startsWith(p + '/'));
    const rule = rules.filter((r) => (!r.dir || isDir) && r.re.test(p)).pop();
    if (rule) { if (!rule.not) return { rule, at: isDir ? p + '/' : p }; if (k === parts.length) return null; }
  }
  return null;
}
/* Files that Git does not follow. A folder without a followed file is one entry, as in git status */
const gitFreshAll = (st) => Object.keys(st.work).sort().filter((f) => !(f in st.index) && !(f in st.unmerged) && !gitIgnored(st, f));
function gitFresh(st) {
  const fresh = new Set(), ignored = new Set(), tracked = Object.keys(st.index);
  for (const f of Object.keys(st.work).sort()) {
    if (f in st.index || f in st.unmerged) continue;
    const hit = gitIgnored(st, f);
    const parts = f.split('/');
    if (hit) {
      // A folder with nothing but ignored files is one entry too
      const whole = parts.slice(0, -1).map((p, k) => parts.slice(0, k + 1).join('/') + '/').find((d) => !tracked.some((t) => t.startsWith(d)) && Object.keys(st.work).every((x) => !x.startsWith(d) || gitIgnored(st, x)));
      ignored.add(whole && !hit.at.startsWith(whole) ? hit.at : whole || hit.at);
      continue;
    }
    let name = f;
    for (let k = 1; k < parts.length; k++) { const d = parts.slice(0, k).join('/') + '/'; if (!tracked.some((t) => t.startsWith(d))) { name = d; break; } }
    fresh.add(name);
  }
  return { fresh: [...fresh].sort(), ignored: [...ignored].sort() };
}

/* ---------- three-way merge of one file ---------- */
/* What one side changed: [start, end, new lines], as places in the lines of the common version */
function gitHunks(base, side) {
  const out = [];
  let at = 0, open = null;
  for (const [s, line] of gitCompare(base, side)) {
    if (s === ' ') { if (open) out.push(open); open = null; at++; continue; }
    open = open || [at, at, []];
    if (s === '-') { at++; open[1] = at; } else open[2].push(line);
  }
  if (open) out.push(open);
  return out;
}
/* → { text, bad }: bad is the number of conflicts. a and b are the names behind the markers */
function gitMergeText(base, ours, theirs, a, b) {
  const B = gitLines(base), x = gitHunks(B, gitLines(ours)), y = gitHunks(B, gitLines(theirs)), out = [];
  let at = 0, i = 0, j = 0;
  const plain = (lines) => lines.length && (out.length && !out[out.length - 1].ours ? out[out.length - 1].lines.push(...lines) : out.push({ lines: [...lines] }));
  const apply = (hunks, s, e) => { const r = []; let p = s; for (const h of hunks) { r.push(...B.slice(p, h[0]), ...h[2]); p = h[1]; } return [...r, ...B.slice(p, e)]; };
  while (i < x.length || j < y.length) {
    const one = i < x.length && (j >= y.length || x[i][0] <= y[j][0]) ? x[i] : y[j];
    let s = one[0], e = one[1];
    const mx = [], my = [];
    // Everything that overlaps or touches belongs together
    for (let more = true; more;) {
      more = false;
      while (i < x.length && x[i][0] <= e) { e = Math.max(e, x[i][1]); mx.push(x[i++]); more = true; }
      while (j < y.length && y[j][0] <= e) { e = Math.max(e, y[j][1]); my.push(y[j++]); more = true; }
    }
    plain(B.slice(at, s));
    const L = apply(mx, s, e), R = apply(my, s, e);
    if (!my.length) plain(L);
    else if (!mx.length || L.join('\n') === R.join('\n')) plain(R);
    else {
      // Lines that are the same in both answers are no conflict
      let l = [], r = [];
      const flush = () => { if (l.length || r.length) out.push({ ours: l, theirs: r }); l = []; r = []; };
      for (const [k, line] of gitCompare(L, R)) { if (k === ' ') { flush(); plain([line]); } else (k === '-' ? l : r).push(line); }
      flush();
    }
    at = e;
  }
  plain(B.slice(at));
  // Conflicts with three equal lines or fewer between them are shown as one
  for (let k = 0; k + 2 < out.length;) {
    if (out[k].ours && !out[k + 1].ours && out[k + 1].lines.length <= 3 && out[k + 2].ours) {
      const mid = out[k + 1].lines;
      out.splice(k, 3, { ours: [...out[k].ours, ...mid, ...out[k + 2].ours], theirs: [...out[k].theirs, ...mid, ...out[k + 2].theirs] });
    } else k++;
  }
  const lines = out.flatMap((p) => (p.ours ? [`<<<<<<< ${a}`, ...p.ours, '=======', ...p.theirs, `>>>>>>> ${b}`] : p.lines));
  return { text: lines.length ? lines.join('\n') + '\n' : '', bad: out.filter((p) => p.ours).length };
}
/* All files: puts the result into the folder and the staging area, and returns what Git says about it */
function gitMergeFiles(st, base, ours, theirs, a, b) {
  let say = '', bad = 0;
  const work = { ...ours }, unmerged = {};
  for (const f of [...new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])].sort()) {
    const o = base[f], x = ours[f], y = theirs[f];
    if (x === y || y === o) continue;
    if (x === o) { if (y === undefined) delete work[f]; else work[f] = y; continue; }
    if (x === undefined || y === undefined) {
      const [gone, kept] = x === undefined ? [a, b] : [b, a];
      say += `CONFLICT (modify/delete): ${f} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${f} left in tree.\n`;
      work[f] = x === undefined ? y : x; unmerged[f] = x === undefined ? 'deleted by us' : 'deleted by them'; bad++;
      continue;
    }
    say += `Auto-merging ${f}\n`;
    const m = gitMergeText(o, x, y, a, b);
    work[f] = m.text;
    if (m.bad) { say += `CONFLICT (${o === undefined ? 'add/add' : 'content'}): Merge conflict in ${f}\n`; unmerged[f] = o === undefined ? 'both added' : 'both modified'; bad++; }
  }
  return { say, bad, work, unmerged };
}
/* A merge stopped at a conflict: only the files that it touches change, and the staging area waits for the solution */
function gitStopAt(st, m, op) {
  const head = gitHead(st);
  for (const f of gitChanged(head, m.work)) { if (f in m.work) st.work[f] = m.work[f]; else delete st.work[f]; }
  st.index = { ...m.work };
  for (const f of Object.keys(m.unmerged)) { if (f in head) st.index[f] = head[f]; else delete st.index[f]; }
  st.unmerged = m.unmerged; st.op = op;
}
/* Back to the last commit. Work in files that the merge did not touch stays */
function gitGiveUp(st) {
  const head = gitHead(st), files = [...new Set([...gitChanged(head, st.index), ...Object.keys(st.unmerged)])].sort();
  const mine = files.find((f) => !st.unmerged[f] && f in st.work && st.work[f] !== st.index[f]);
  if (mine) return `error: ${mine in st.index ? `Entry '${mine}' not uptodate. Cannot merge.` : `Untracked working tree file '${mine}' would be overwritten by merge.`}\nfatal: Could not reset index file to revision '${st.op && st.op.kind !== 'merge' ? gitHeadId(st) : 'HEAD'}'.\n`;
  for (const f of files) { if (f in head) st.work[f] = head[f]; else delete st.work[f]; }
  if (st.op && st.op.kind !== 'merge') st.reflog.unshift({ id: gitHeadId(st), why: `reset: moving to ${gitHeadId(st)}` });
  st.index = { ...head }; st.unmerged = {}; st.op = null;
  return '';
}

/* ---------- making commits, moving branches ---------- */
/* A commit is never older than its parent; in the setup of an exercise, an hour lies between two */
function gitNow(st) { const at = st.past ? st.clock + 3600 : Math.max(Math.floor(Date.now() / 1000), st.clock + 1); st.clock = at; return at; }
function gitMove(st, id, why) {
  if (st.head.branch) st.refs[st.head.branch] = id; else st.head = { ...st.head, id };
  st.reflog.unshift({ id, why });
}
function gitCommit(st, message, parents, files, why, who = st.me) {
  const at = gitNow(st), c = { message, files: { ...files }, parents, who: { when: at, ...who }, by: st.me, at };
  c.id = gitSha('commit', gitCommitText(c));
  st.objs[c.id] = c;
  gitMove(st, c.id, `${why}: ${gitSubject(c)}`);
  return c;
}
const gitWhere = (st) => (st.head.branch ? st.head.branch : 'detached HEAD');
function gitSaid(st, c, date) {
  const from = c.parents.length ? st.objs[c.parents[0]].files : {};
  const line = `[${gitWhere(st)} ${c.parents.length || date ? '' : '(root-commit) '}${gitShort(c.id)}] ${gitSubject(c)}\n${date ? ` Date: ${gitDate(c.who.when || c.at)}\n` : ''}`;
  return c.parents.length > 1 ? line : `${line}${gitChanged(from, c.files).length ? gitSum(from, c.files) : ''}${gitModes(from, c.files)}`;
}
function gitDate(at) {
  const d = new Date(at * 1000), z = -d.getTimezoneOffset(), a = Math.abs(z), [day, month, date, year, time] = d.toString().split(' ');
  return `${day} ${month} ${+date} ${time} ${year} ${z < 0 ? '-' : '+'}${String(Math.floor(a / 60)).padStart(2, '0')}${String(a % 60).padStart(2, '0')}`;
}

/* ---------- status ---------- */
const gitDetached = (st) => `HEAD detached ${st.head.id === st.head.from ? 'at' : 'from'} ${st.head.label && st.track[st.head.label] === st.head.from ? st.head.label : gitShort(st.head.from)}`;
/* How far a branch and its upstream are apart: { up, gone } or { up, ahead, behind } */
function gitApart(st, branch) {
  const up = st.up[branch], theirs = up && st.track[up], ours = st.refs[branch];
  if (!up || !theirs || !ours) return up ? { up, gone: true } : null;
  const a = new Set(gitHistory(st, ours).map((c) => c.id)), b = new Set(gitHistory(st, theirs).map((c) => c.id));
  return { up, ahead: [...a].filter((x) => !b.has(x)).length, behind: [...b].filter((x) => !a.has(x)).length };
}
function gitApartText(st, advice = true) {
  const d = st.head.branch && gitHeadId(st) && gitApart(st, st.head.branch);
  if (!d) return '';
  if (d.gone) return `Your branch is based on '${d.up}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n`;
  if (d.ahead && d.behind) return `Your branch and '${d.up}' have diverged,\nand have ${d.ahead} and ${d.behind} different commits each, respectively.\n${advice ? '  (use "git pull" if you want to integrate the remote branch with yours)\n' : ''}`;
  if (d.ahead) return `Your branch is ahead of '${d.up}' by ${gitN(d.ahead, 'commit')}.\n  (use "git push" to publish your local commits)\n`;
  if (d.behind) return `Your branch is behind '${d.up}' by ${gitN(d.behind, 'commit')}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`;
  return `Your branch is up to date with '${d.up}'.\n`;
}
const GIT_OP_STATUS = {
  merge: (st, open) => (open ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\n' : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n\n'),
  'cherry-pick': (st, open) => `You are currently cherry-picking commit ${gitShort(st.op.id)}.\n  (${open ? 'fix conflicts and run "git cherry-pick --continue"' : 'all conflicts fixed: run "git cherry-pick --continue"'})\n  (use "git cherry-pick --skip" to skip this patch)\n  (use "git cherry-pick --abort" to cancel the cherry-pick operation)\n\n`,
  rebase: (st, open) => {
    const { done, todo, onto, branch } = st.op, row = (id) => `   pick ${gitShort(id)} ${gitSubject(st.objs[id])}\n`, n = done.length, m = todo.length;
    return `interactive rebase in progress; onto ${gitShort(onto)}\n${n ? `Last command${n > 1 ? 's' : ''} done (${gitN(n, 'command')} done):\n${done.slice(-2).map(row).join('')}${n > 2 ? '  (see more in file .git/rebase-merge/done)\n' : ''}` : ''}${m ? `Next command${m > 1 ? 's' : ''} to do (${m} remaining command${m > 1 ? 's' : ''}):\n${todo.slice(0, 2).map(row).join('')}  (use "git rebase --edit-todo" to view and edit)\n` : 'No commands remaining.\n'}You are currently ${st.op.edit ? 'editing a commit while ' : ''}rebasing${branch ? ` branch '${branch}' on '${gitShort(onto)}'` : ''}.\n${open ? '  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n\n' : '  (all conflicts fixed: run "git rebase --continue")\n\n'}`;
  },
  revert: (st, open) => `You are currently reverting commit ${gitShort(st.op.id)}.\n  (${open ? 'fix conflicts and run "git revert --continue"' : 'all conflicts fixed: run "git revert --continue"'})\n  (use "git revert --skip" to skip this patch)\n  (use "git revert --abort" to cancel the revert operation)\n\n`,
};
function gitStatus(st, none = 'No commits yet', withIgnored = false) {
  const head = gitHead(st), first = !gitHeadId(st), open = Object.keys(st.unmerged);
  const staged = gitChanged(head, st.index).filter((f) => !open.includes(f)), changed = Object.keys(st.index).sort().filter((f) => !open.includes(f) && st.index[f] !== st.work[f]), { fresh, ignored } = gitFresh(st);
  const word = (from, to, f) => (!(f in from) ? 'new file:   ' : !(f in to) ? 'deleted:    ' : 'modified:   ');
  let out = (st.op && st.op.kind === 'rebase' ? '' : st.head.branch ? `On branch ${st.head.branch}\n` : `${gitDetached(st)}\n`) + (first ? `\n${none}\n\n` : '');
  const apart = gitApartText(st, none !== 'Initial commit'); if (apart) out += apart + '\n';
  if (st.op) out += GIT_OP_STATUS[st.op.kind](st, open.length > 0);
  if (st.bisect) out += `You are currently bisecting, started from branch '${st.bisect.from}'.\n  (use "git bisect reset" to get back to the original branch)\n\n`;
  const joins = st.op && /merge|cherry/.test(st.op.kind);
  if (staged.length) out += `Changes to be committed:\n${joins ? '' : `  (use "${first ? 'git rm --cached <file>...' : 'git restore --staged <file>...'}" to unstage)\n`}${staged.map((f) => `\t${word(head, st.index, f)}${f}\n`).join('')}\n`;
  if (open.length) {
    const gone = open.some((f) => st.unmerged[f].startsWith('deleted'));
    out += `Unmerged paths:\n${joins ? '' : '  (use "git restore --staged <file>..." to unstage)\n'}  (use "git ${gone ? 'add/rm <file>..." as appropriate' : 'add <file>..."'} to mark resolution)\n${open.sort().map((f) => `\t${`${st.unmerged[f]}:`.padEnd(17)}${f}\n`).join('')}\n`;
  }
  if (changed.length) out += `Changes not staged for commit:\n  (use "git add${changed.some((f) => !(f in st.work)) ? '/rm' : ''} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n${changed.map((f) => `\t${f in st.work ? 'modified:   ' : 'deleted:    '}${f}\n`).join('')}\n`;
  if (fresh.length) out += `Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n${fresh.map((f) => `\t${f}\n`).join('')}\n`;
  if (withIgnored && ignored.length) out += `Ignored files:\n  (use "git add -f <file>..." to include in what will be committed)\n${ignored.map((f) => `\t${f}\n`).join('')}\n`;
  if (staged.length) return out;
  if (changed.length || open.length) return out + 'no changes added to commit (use "git add" and/or "git commit -a")\n';
  if (fresh.length) return out + 'nothing added to commit but untracked files present (use "git add" to track)\n';
  if (first) return out + 'nothing to commit (create/copy files and use "git add" to track)\n';
  return st.op && st.op.kind === 'merge' ? out : out + 'nothing to commit, working tree clean\n';
}
function gitStatusShort(st) {
  const head = gitHead(st), rows = [];
  for (const f of new Set([...Object.keys(head), ...Object.keys(st.index), ...Object.keys(st.unmerged)])) {
    if (st.unmerged[f]) { rows.push([f, { 'both modified': 'UU', 'both added': 'AA', 'deleted by us': 'DU', 'deleted by them': 'UD' }[st.unmerged[f]]]); continue; }
    const x = head[f] === st.index[f] ? ' ' : !(f in head) ? 'A' : !(f in st.index) ? 'D' : 'M', y = !(f in st.index) || st.index[f] === st.work[f] ? ' ' : f in st.work ? 'M' : 'D';
    if (x + y !== '  ') rows.push([f, x + y]);
  }
  rows.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return [...rows, ...gitFresh(st).fresh.map((f) => [f, '??'])].map(([f, k]) => `${k} ${f}\n`).join('');
}

/* ---------- log ---------- */
/* The names that point to a commit, in the order in which Git writes them */
function gitNames(st, id) {
  const here = gitHeadId(st) === id, own = Object.keys(st.refs).filter((b) => st.refs[b] === id && b !== (here && st.head.branch)).sort().reverse();
  const far = Object.keys(st.track).filter((b) => st.track[b] === id);
  if (st.farHead && st.track[st.farHead] === id) far.push('origin/HEAD');
  const tags = Object.keys(st.tags).filter((t) => st.tags[t].id === id).sort().reverse().map((t) => `tag: ${t}`);
  const names = [...(here ? [st.head.branch ? `HEAD -> ${st.head.branch}` : 'HEAD'] : []), ...tags, ...far.sort().reverse(), ...own];
  return names.length ? ` (${names.join(', ')})` : '';
}
/* Children before parents, and one line of work after the other: the order of git log --graph */
function gitTopo(st, list) {
  const inside = new Set(list.map((c) => c.id)), waits = {};
  list.forEach((c) => c.parents.forEach((p) => { if (inside.has(p)) waits[p] = (waits[p] || 0) + 1; }));
  const todo = list.filter((c) => !waits[c.id]).reverse(), out = [];
  while (todo.length) { const c = todo.pop(); out.push(c); c.parents.forEach((p) => { if (inside.has(p) && --waits[p] === 0) todo.push(st.objs[p]); }); }
  return out;
}
/* The lines of git log --graph, after the method of graph.c in Git itself (for commits with one or two parents) */
function gitGraph(list, inside) {
  const out = [];
  let cols = [], next = [], map = [], old = [], width = 0, state = 'PADDING', prev = 'PADDING', at = 0, prevAt = 0, layout = 0, added = 0, prevAdded = 0;
  const right = () => map.every((t, i) => t < 0 || t === i >> 1), to = (s) => { prev = state; state = s; };
  const pad = (s) => s.padEnd(width);
  for (const c of list) {
    const parents = c.parents.filter((p) => inside.has(p));
    prevAt = at; cols = next; next = []; map = []; width = 0; prevAdded = added; added = 0;
    const size = 2 * (cols.length + parents.length);
    map = new Array(size).fill(-1);
    const insert = (id, idx) => {
      let i = next.indexOf(id), m;
      if (i < 0) { i = next.length; next.push(id); }
      if (parents.length > 1 && idx > -1 && layout === -1) {
        const dist = idx - i, shift = dist > 1 ? 2 * dist - 3 : 1;
        layout = dist > 0 ? 0 : 1; added = parents.length + layout - 2;
        m = width + (layout - 1) * shift; width += 2 * layout;
      } else if (added > 0 && i === map[width - 2]) { m = width - 2; added = -1; } else { m = width; width += 2; }
      map[m] = i;
    };
    let seen = false;
    for (let i = 0; i <= cols.length; i++) {
      if (i === cols.length && seen) break;
      const id = i === cols.length ? c.id : cols[i];
      if (id === c.id) { seen = true; at = i; layout = -1; parents.forEach((p) => insert(p, i)); if (!parents.length) width += 2; } else insert(id, -1);
    }
    while (map.length > 1 && map[map.length - 1] < 0) map.pop();
    to('COMMIT');
    let line = ''; seen = false;
    for (let i = 0; i <= cols.length; i++) {
      if (i === cols.length && seen) break;
      const id = i === cols.length ? c.id : cols[i];
      if (id === c.id) { seen = true; line += '*'; } else if (seen && added > 1) line += '\\';
      else if (seen && added === 1) line += prev === 'POST' && prevAdded > 0 && prevAt < i ? '\\' : '|';
      else if (prev === 'COLLAPSING' && old[2 * i + 1] === i && map[2 * i] < i) line += '/';
      else line += '|';
      line += ' ';
    }
    out.push([pad(line), c]);
    to(parents.length > 1 ? 'POST' : right() ? 'PADDING' : 'COLLAPSING');
    if (state === 'POST') {
      line = ''; seen = false;
      let above = false;
      for (let i = 0; i <= cols.length; i++) {
        if (i === cols.length && seen) break;
        const id = i === cols.length ? c.id : cols[i];
        if (id === c.id) {
          seen = true;
          let idx = layout;
          parents.forEach((p, j) => { line += '/|\\'[idx]; if (idx === 2) { if (added > 0 || j < parents.length - 1) line += ' '; } else idx++; });
          if (added === 0) line += ' ';
        } else if (seen) line += (added > 0 ? '\\' : '|') + ' ';
        else { line += '|'; if (layout !== 0 || i !== at - 1) line += above ? '_' : ' '; }
        if (id === parents[0]) above = true;
      }
      out.push([pad(line), null]);
      to(right() ? 'PADDING' : 'COLLAPSING');
    }
    while (state === 'COLLAPSING') {
      old = map; map = new Array(old.length).fill(-1);
      let flat = false, edge = -1, target = -1;
      for (let i = 0; i < old.length; i++) {
        const t = old[i];
        if (t < 0) continue;
        const far = (from) => { if (edge === -1) { edge = from; target = t; for (let j = t * 2 + 3; j < i - 2; j += 2) map[j] = t; } };
        if (t * 2 === i) map[i] = t;
        else if (map[i - 1] < 0) { map[i - 1] = t; far(i); }
        else if (map[i - 1] !== t) { map[i - 2] = t; far(i - 1); }
      }
      old = [...map];
      if (map[map.length - 1] < 0) map.pop();
      line = '';
      for (let i = 0; i < map.length; i++) {
        const t = map[i];
        if (t < 0) line += ' ';
        else if (t * 2 === i) line += '|';
        else if (t === target && i !== edge - 1) { if (i !== t * 2 + 3) map[i] = -1; flat = true; line += '_'; }
        else { if (flat && i < edge) map[i] = -1; line += '/'; }
      }
      out.push([pad(line), null]);
      to(right() ? 'PADDING' : 'COLLAPSING');
    }
  }
  return out;
}
const gitHeader = (st, c, names = '') => `commit ${c.id}${names}\n${c.parents.length > 1 ? `Merge: ${c.parents.map(gitShort).join(' ')}\n` : ''}Author: ${c.who.name} <${c.who.email}>\nDate:   ${gitDate(c.who.when || c.at)}\n\n${c.message.split('\n').map((l) => `    ${l}\n`).join('')}`;

/* ---------- the commands ---------- */
/* Options are checked against the ones that the practice Git knows, so nothing is ignored in silence */
function gitArgs(args, cmd, known = {}) {
  const o = { names: [], paths: null };
  for (let k = 0; k < args.length; k++) {
    const a = args[k];
    if (a === '--') { o.paths = args.slice(k + 1).map(gitPath); break; }
    if (!a.startsWith('-') || a === '-') { o.names.push(a); continue; }
    let [flag, value] = a.startsWith('--') && a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    if (cmd === 'log' && /^-\d+$/.test(a)) { o['-n'] = a.slice(1); continue; }
    if (cmd === 'commit' && flag === '-am') { o['-a'] = true; flag = '-m'; }
    if (!(flag in known)) gitStop(`(This practice Git does not know the option ${flag} here.)\n`);
    if (known[flag] === 1) { if (value === undefined) { value = args[++k]; if (value === undefined) gitStop(flag === '-m' ? "error: switch `m' requires a value\n" : `error: option \`${flag.replace(/^-+/, '')}' requires a value\n`); } o[flag] = value; } else o[flag] = true;
  }
  return o;
}
const gitPath = (p) => p.replace(/^\.\//, '');
/* A folder or a dot stands for all files in it */
const gitPick = (list, p) => (p === '.' || p === '' ? [...list] : [...list].filter((f) => f === p || f.startsWith(p.replace(/\/?$/, '/'))));
const gitClean = (st) => !gitChanged(gitHead(st), st.index).length && Object.keys(st.index).every((f) => st.index[f] === st.work[f]);

/* Going to another commit: may the files change? Local work in the same file is never overwritten */
function gitGuard(st, to, what, advice) {
  const head = gitHead(st), touched = gitChanged(head, to);
  // First what is staged, then what is only in the folder
  const staged = touched.filter((f) => st.index[f] !== to[f] && st.index[f] !== head[f]), open = touched.filter((f) => !staged.includes(f) && st.index[f] !== to[f] && f in st.index && f in st.work && st.work[f] !== st.index[f]);
  const lost = touched.filter((f) => f in to && !(f in head) && !(f in st.index) && f in st.work && st.work[f] !== to[f]);
  const say = [staged, open].filter((x) => x.length).map((x) => `error: Your local changes to the following files would be overwritten by ${what}:\n${x.map((f) => `\t${f}\n`).join('')}Please commit your changes or stash them before you ${advice}.\n`).join('')
    + (lost.length ? `error: The following untracked working tree files would be overwritten by ${what}:\n${lost.map((f) => `\t${f}\n`).join('')}Please move or remove them before you ${advice}.\n` : '');
  if (say) gitStop(say + 'Aborting\n');
}
const gitInTheWay = (dirty, lost) => (dirty.length ? `error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((f) => `\t${f}\n`).join('')}Please commit your changes or stash them before you merge.\n` : '') + (lost.length ? `error: The following untracked working tree files would be overwritten by merge:\n${lost.map((f) => `\t${f}\n`).join('')}Please move or remove them before you merge.\n` : '');
/* Takes the files of another commit, and carries local changes in other files along */
function gitGo(st, to) {
  const head = gitHead(st);
  for (const f of gitChanged(head, to)) { if (f in to) { if (st.index[f] !== to[f] || !gitHeadId(st)) st.work[f] = to[f]; st.index[f] = to[f]; } else { delete st.work[f]; delete st.index[f]; } }
}

/* The local changes that come along, as git switch lists them */
function gitKept(st, to) {
  const files = [...new Set([...gitChanged(gitHead(st), st.index), ...Object.keys(st.index).filter((f) => st.index[f] !== st.work[f])])].sort().filter((f) => !(st.index[f] === to[f] && st.work[f] === to[f]));
  return files.map((f) => `${!(f in to) ? 'A' : !(f in st.index) || !(f in st.work) ? 'D' : 'M'}\t${f}\n`).join('');
}

/* Leaving a detached HEAD: commits that no branch holds are easy to lose, so Git says so */
function gitLeave(st, from, to) {
  const held = new Set(gitHistory(st, [...gitNamed(st), to]).map((c) => c.id)), lost = gitHistory(st, from).filter((c) => !held.has(c.id)), one = lost.length === 1;
  if (!lost.length) return `Previous HEAD position was ${gitShort(from)} ${gitSubject(st.objs[from])}\n`;
  return `Warning: you are leaving ${gitN(lost.length, 'commit')} behind, not connected to\nany of your branches:\n\n${lost.slice(0, 4).map((c) => `  ${gitShort(c.id)} ${gitSubject(c)}\n`).join('')}${lost.length > 4 ? ` ... and ${lost.length - 4} more.\n` : ''}\nIf you want to keep ${one ? 'it' : 'them'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${gitShort(from)}\n\n`;
}

const GIT_EMPTY = "The previous cherry-pick is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git cherry-pick --skip'\n";
const GIT_CMDS = {
  status(st, args) {
    const o = gitArgs(args, 'status', { '-s': 0, '--short': 0, '--ignored': 0 });
    st.did.status = true; if (o['--ignored']) st.did.ignored = true;
    return o['-s'] || o['--short'] ? gitStatusShort(st) : gitStatus(st, undefined, o['--ignored']);
  },

  add(st, args) {
    const o = gitArgs(args, 'add', { '-A': 0, '--all': 0, '-f': 0, '--force': 0 }), all = o['-A'] || o['--all'], names = (o.paths || o.names).map(gitPath);
    if (!names.length && !all) return "Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?\n";
    const known = [...new Set([...Object.keys(st.work), ...Object.keys(st.index), ...Object.keys(st.unmerged)])], picked = new Set(), blocked = [];
    for (const p of all && !names.length ? ['.'] : names) {
      const hit = gitPick(known, p);
      if (!hit.length && p !== '.' && p !== '') gitStop(`fatal: pathspec '${p}' did not match any files\n`);
      const ok = hit.filter((f) => f in st.index || f in st.unmerged || o['-f'] || o['--force'] || !gitIgnored(st, f));
      if (!ok.length && hit.length && p !== '.' && p !== '') blocked.push(gitIgnored(st, hit[0]).at.replace(/\/$/, ''));
      ok.forEach((f) => picked.add(f));
    }
    for (const f of picked) { if (f in st.work) st.index[f] = st.work[f]; else delete st.index[f]; delete st.unmerged[f]; }
    return blocked.length ? `The following paths are ignored by one of your .gitignore files:\n${blocked.map((f) => f + '\n').join('')}hint: Use -f if you really want to add them.\n` : '';
  },

  commit(st, args) {
    const o = gitArgs(args, 'commit', { '-m': 1, '--message': 1, '-a': 0, '--amend': 0, '--no-edit': 0 });
    const said = o['-m'] ?? o['--message'], head = gitHeadId(st);
    if (o.names.length) return `error: pathspec '${o.names[0]}' did not match any file(s) known to git\n(Put the whole message between two quotation marks.)\n`;
    if (o['--amend'] && !head) return 'fatal: You have nothing to amend.\n';
    if (o['--amend'] && st.op && st.op.kind !== 'revert') return `fatal: You are in the middle of a ${st.op.kind} -- cannot amend.\n`;
    if (o['-a']) {
      // Without a commit, the staging area stays as it was
      const kept = { index: { ...st.index }, unmerged: { ...st.unmerged } };
      for (const f of Object.keys(st.index)) { if (f in st.work) st.index[f] = st.work[f]; else delete st.index[f]; delete st.unmerged[f]; }
      const said2 = GIT_CMDS.commit(st, args.map((x) => (x === '-am' ? '-m' : x)).filter((x) => x !== '-a'));
      if (gitHeadId(st) === head) Object.assign(st, kept);
      return said2;
    }
    if (Object.keys(st.unmerged).length) return `error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n${Object.keys(st.unmerged).sort().map((f) => `U\t${f}\n`).join('')}`;
    if (o['--amend']) {
      const old = st.objs[head], message = said ?? old.message;
      if (said === undefined && !o['--no-edit']) return '(Now the real Git opens a text editor with the old message. Here, write the new one in the command: git commit --amend -m "Say what changed", or keep the old one with --no-edit)\n';
      if (!message.trim()) return 'Aborting commit due to empty commit message.\n';
      if (!gitChanged(gitFiles(st, old.parents[0]), st.index).length && old.parents.length < 2) return 'You asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with "git reset HEAD^".\n';
      st.did.amend = true; st.op = null;
      return gitSaid(st, gitCommit(st, message.trim(), old.parents, st.index, 'commit (amend)', old.who), true);
    }
    const op = st.op;
    if ((!op || op.kind !== 'merge') && !gitChanged(gitHead(st), st.index).length) return gitStatus(st, 'Initial commit') + (op && op.kind === 'cherry-pick' ? GIT_EMPTY : '');
    if (said === undefined && !op && o['--no-edit']) return 'Aborting commit due to empty commit message.\n';
    if (said === undefined && !op) return '(Now the real Git opens a text editor for the message. Here, write it in the command: git commit -m "Say what changed")\n';
    const message = said ?? op.message;
    if (!message.trim()) return 'Aborting commit due to empty commit message.\n';
    const c = gitCommit(st, message.trim(), [...(head ? [head] : []), ...(op && op.kind === 'merge' ? [op.id] : [])], st.index, op && op.kind === 'merge' ? 'commit (merge)' : op && op.kind === 'cherry-pick' ? 'commit (cherry-pick)' : head ? 'commit' : 'commit (initial)', (op && op.who) || st.me);
    if (!op || op.kind !== 'rebase') st.op = null;
    if (op && op.who) return gitSaid(st, c, true);
    if (c.parents.length > 1) st.did.merged = true;
    return gitSaid(st, c);
  },

  log(st, args) {
    const o = gitArgs(args, 'log', { '--oneline': 0, '--graph': 0, '--all': 0, '-n': 1, '--stat': 0, '-p': 0 });
    if (!gitHeadId(st) && !o['--all']) gitStop(`fatal: your current branch '${st.head.branch}' does not have any commits yet\n`);
    let from = [], not = [], paths = o.paths;
    for (const n of o.names) {
      const r = /^(.*?)\.\.(.*)$/.exec(n);
      if (r) { const [a, b] = [gitFind(st, r[1] || 'HEAD'), gitFind(st, r[2] || 'HEAD')]; if (!a || !b) gitUnknown(n); not.push(a); from.push(b); } else if (gitFind(st, n)) from.push(gitFind(st, n)); else if (!paths && n in { ...st.work, ...st.index }) paths = [gitPath(n)]; else gitUnknown(n);
    }
    if (o['--all']) from.push(...gitNamed(st), gitHeadId(st));
    if (!from.length) from = [gitHeadId(st)];
    const out = new Set(gitHistory(st, not).map((c) => c.id));
    let list = gitHistory(st, from).filter((c) => !out.has(c.id));
    const before = (c) => gitFiles(st, c.parents[0]);
    if (paths) list = list.filter((c) => (c.parents.length < 2 ? gitChanged(before(c), c.files).some((f) => paths.some((p) => gitPick([f], p).length)) : false));
    st.did.log = true; if (o['--graph']) st.did.graph = true;
    if (o['--graph']) {
      if (!o['--oneline'] || paths || o['--stat'] || o['-p']) gitStop('(In this practice Git, use --graph together with --oneline: git log --oneline --graph --all)\n');
      list = gitTopo(st, list);
      const inside = new Set(list.map((c) => c.id));
      let rows = gitGraph(list, inside);
      if (o['-n'] !== undefined) { const end = rows.findIndex((r) => r[1] === list[+o['-n']]); if (end >= 0) rows = rows.slice(0, end); }
      return rows.map(([g, c]) => (c ? `${g}${gitShort(c.id)}${gitNames(st, c.id)} ${gitSubject(c)}` : g).trimEnd() + '\n').join('');
    }
    if (o['-n'] !== undefined) list = list.slice(0, +o['-n']);
    const extra = (c) => (c.parents.length > 1 ? '' : o['-p'] ? gitDiff(before(c), c.files, gitChanged(before(c), c.files)) : o['--stat'] ? gitStat(before(c), c.files) : '');
    if (o['--oneline']) return list.map((c) => `${gitShort(c.id)}${gitNames(st, c.id)} ${gitSubject(c)}\n${extra(c)}`).join('');
    return list.map((c) => { const x = extra(c); return gitHeader(st, c, gitNames(st, c.id)) + (x ? '\n' + x : ''); }).join('\n');
  },

  show(st, args) {
    const o = gitArgs(args, 'show', { '--stat': 0, '--oneline': 0 }), what = o.names[0] || 'HEAD', at = what.indexOf(':');
    if (o.names.length > 1) gitStop('(In this practice Git, git show takes one commit at a time.)\n');
    st.did.show = true;
    if (at > 0) {
      const id = gitFind(st, what.slice(0, at)), f = gitPath(what.slice(at + 1));
      if (!id) gitStop(`fatal: invalid object name '${what.slice(0, at)}'.\n`);
      if (!(f in st.objs[id].files)) gitStop(`fatal: path '${f}' ${f in st.work ? 'exists on disk, but not' : 'does not exist'} in '${what.slice(0, at)}'\n`);
      return st.objs[id].files[f];
    }
    const id = gitFind(st, what);
    if (!id) { if (what === 'HEAD') gitStop(`fatal: your current branch '${st.head.branch}' does not have any commits yet\n`); gitUnknown(what); }
    const c = st.objs[id], before = gitFiles(st, c.parents[0]), t = st.tags[what], head = t && t.message ? `tag ${what}\nTagger: ${t.who.name} <${t.who.email}>\nDate:   ${gitDate(t.at)}\n\n${t.message}\n\n` : '';
    const body = o['--stat'] ? gitStat(before, c.files) : c.parents.length > 1 ? '' : gitDiff(before, c.files, gitChanged(before, c.files));
    if (o['--oneline']) return `${head}${gitShort(id)}${gitNames(st, id)} ${gitSubject(c)}\n${body}`;
    return `${head}${gitHeader(st, c, gitNames(st, id))}${body ? '\n' + body : ''}`;
  },

  diff(st, args) {
    const o = gitArgs(args, 'diff', { '--staged': 0, '--cached': 0, '--stat': 0, '--name-only': 0 }), staged = o['--staged'] || o['--cached'];
    let revs = [], paths = o.paths ? [...o.paths] : [];
    for (const n of o.names) {
      const r = /^(.*?)\.\.(\.?)(.*)$/.exec(n);
      if (r && r[0] !== '.' && r[0] !== '..') { const a = gitFind(st, r[1] || 'HEAD'), b = gitFind(st, r[3] || 'HEAD'); if (!a || !b) gitUnknown(n); revs = [r[2] ? gitBase(st, a, b) : a, b]; } else if (!paths.length && gitFind(st, n) && !(n in st.work)) revs.push(gitFind(st, n)); else if (n === '.' || gitPick(Object.keys({ ...st.work }), gitPath(n)).length) paths.push(gitPath(n)); else gitUnknown(n);
    }
    const followed = Object.fromEntries(Object.entries(st.work).filter(([f]) => f in st.index));
    let from, to;
    if (revs.length > 1) [from, to] = [gitFiles(st, revs[0]), gitFiles(st, revs[1])];
    else if (staged) [from, to] = [revs.length ? gitFiles(st, revs[0]) : gitHead(st), st.index];
    else [from, to] = [revs.length ? gitFiles(st, revs[0]) : st.index, followed];
    if (Object.keys(st.unmerged).length && revs.length < 2) return `(The conflict is in ${Object.keys(st.unmerged).join(', ')}. The real Git shows both sides at once here. In this practice, open the file in the editor and look for the lines <<<<<<<, ======= and >>>>>>>.)\n`;
    const files = gitChanged(from, to).filter((f) => !paths.length || paths.some((p) => gitPick([f], p).length));
    const cut = (x) => Object.fromEntries(files.filter((f) => f in x).map((f) => [f, x[f]]));
    const out = o['--name-only'] ? files.map((f) => f + '\n').join('') : o['--stat'] ? gitStat(cut(from), cut(to)) : gitDiff(from, to, files);
    if (out) { if (revs.length > 1) st.did.compare = true; else if (staged) st.did.diffStaged = true; else st.did.diff = true; }
    return out;
  },

  restore(st, args) {
    const o = gitArgs(args, 'restore', { '--staged': 0, '-S': 0, '--worktree': 0, '-W': 0, '--source': 1, '-s': 1 });
    const names = [...o.names, ...(o.paths || [])].map(gitPath), src = o['--source'] ?? o['-s'], staged = o['--staged'] || o['-S'], work = o['--worktree'] || o['-W'] || !staged;
    if (!names.length) return 'fatal: you must specify path(s) to restore\n';
    if (staged && !src && !gitHeadId(st)) return "fatal: could not resolve 'HEAD'\n";
    const id = src && gitFind(st, src);
    if (src && !id) return `fatal: could not resolve ${src}\n`;
    const from = src ? st.objs[id].files : staged ? gitHead(st) : st.index;
    const known = { ...from, ...st.index, ...st.unmerged };
    for (const n of names) if (!gitPick(Object.keys(known), n).length) return `error: pathspec '${n}' did not match any file(s) known to git\n`;
    const files = new Set(names.flatMap((n) => gitPick(Object.keys(known), n)));
    for (const f of files) if (st.unmerged[f] && !((src || staged) && f in from)) return `error: path '${f}' is unmerged\n`;
    for (const f of files) {
      if (staged) { if (f in from) st.index[f] = from[f]; else delete st.index[f]; delete st.unmerged[f]; }
      if (work) { if (gitHeadId(st) && st.work[f] !== from[f]) st.did.restore = true; if (f in from) st.work[f] = from[f]; else delete st.work[f]; }
    }
    if (staged) st.did.unstage = true;
    if (src) st.did.source = true;
    return '';
  },

  rm(st, args) {
    const o = gitArgs(args, 'rm', { '--cached': 0, '-r': 0, '-f': 0 }), names = [...o.names, ...(o.paths || [])].map(gitPath);
    if (!names.length) return 'fatal: No pathspec was given. Which files should I remove?\n';
    const files = [];
    for (const n of names) {
      const hit = gitPick(Object.keys({ ...st.index, ...st.unmerged }), n);
      if (!hit.length) return `fatal: pathspec '${n}' did not match any files\n`;
      if (!o['-r'] && !hit.includes(n)) return `fatal: not removing '${n}' recursively without -r\n`;
      files.push(...hit);
    }
    const head = gitHead(st), both = files.filter((f) => !st.unmerged[f] && st.index[f] !== head[f] && f in st.work && st.work[f] !== st.index[f]);
    if (!o['-f'] && both.length) return `error: the following ${both.length > 1 ? 'files have' : 'file has'} staged content different from both the\nfile and the HEAD:\n${both.map((f) => `    ${f}\n`).join('')}(use -f to force removal)\n`;
    if (!o['-f'] && !o['--cached']) for (const f of files.filter((x) => !st.unmerged[x] && x in st.work)) {
      if (st.work[f] !== st.index[f]) return `error: the following file has local modifications:\n    ${f}\n(use --cached to keep the file, or -f to force removal)\n`;
      if (st.index[f] !== head[f]) return `error: the following file has changes staged in the index:\n    ${f}\n(use --cached to keep the file, or -f to force removal)\n`;
    }
    for (const f of files) { delete st.index[f]; delete st.unmerged[f]; if (!o['--cached']) delete st.work[f]; }
    return files.sort().map((f) => `rm '${f}'\n`).join('');
  },

  'check-ignore': (st, args) => {
    const o = gitArgs(args, 'check-ignore', { '-v': 0 });
    if (!o.names.length) return 'fatal: no path specified\n';
    st.did.checkIgnore = true;
    return o.names.map((n) => { const hit = !(n in st.index) && gitIgnored(st, gitPath(n)); return !hit ? '' : o['-v'] ? `.gitignore:${hit.rule.line}:${hit.rule.text}\t${n}\n` : `${n}\n`; }).join('');
  },

  'ls-files': (st, args) => { gitArgs(args, 'ls-files'); return Object.keys({ ...st.index, ...st.unmerged }).sort().map((f) => f + '\n').join(''); },

  revert(st, args) {
    const o = gitArgs(args, 'revert', { '--no-edit': 0, '--abort': 0, '--continue': 0, '--skip': 0 });
    if (o['--abort'] || o['--continue'] || o['--skip']) {
      if (!st.op || st.op.kind !== 'revert') return `error: no cherry-pick or revert in progress\nfatal: revert failed\n`;
      if (o['--continue']) return GIT_CMDS.commit(st, ['--no-edit']);
      return gitGiveUp(st);
    }
    if (Object.keys(st.unmerged).length) return "error: Reverting is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: revert failed\n";
    if (o.names.length !== 1) return '(Name one commit, for example: git revert HEAD, or git revert and the first letters of its id.)\n';
    const id = gitFind(st, o.names[0]);
    if (!id) return `fatal: bad revision '${o.names[0]}'\n`;
    const c = st.objs[id];
    if (c.parents.length > 1) return `error: commit ${id} is a merge but no -m option was given.\nfatal: revert failed\n`;
    if (gitChanged(gitHead(st), st.index).length) return 'error: your local changes would be overwritten by revert.\nhint: commit your changes or stash them to proceed.\nfatal: revert failed\n';
    const label = c.parents.length ? `parent of ${gitShort(id)} (${gitSubject(c)})` : '(empty tree)', before = gitFiles(st, c.parents[0]);
    const m = gitMergeFiles(st, c.files, gitHead(st), before, 'HEAD', label);
    const message = `${/^Revert "/.test(c.message) ? gitSubject(c).replace(/^Revert "(.*)"$/, 'Reapply "$1"') : `Revert "${gitSubject(c)}"`}\n\nThis reverts commit ${id}.`;
    const touched = gitChanged(gitHead(st), m.work), dirty = touched.filter((f) => f in st.index && f in st.work && st.work[f] !== st.index[f]);
    const lost = touched.filter((f) => !(f in st.index) && f in st.work);
    if (dirty.length || lost.length) return `${gitInTheWay(dirty, lost)}Aborting\nfatal: revert failed\n`;
    if (m.bad) {
      gitStopAt(st, m, { kind: 'revert', id, message });
      return `${m.say}error: could not revert ${gitShort(id)}... ${gitSubject(c)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git revert --continue".\nhint: To get back to the state before "git revert", run "git revert --abort".\n`;
    }
    if (!touched.length) return gitStatus(st);
    gitGo(st, m.work);
    st.did.revert = true;
    return m.say + gitSaid(st, gitCommit(st, message, [gitHeadId(st)], st.index, 'revert'), true);
  },

  branch(st, args) {
    const o = gitArgs(args, 'branch', { '-d': 0, '-D': 0, '--delete': 0, '-v': 0, '-a': 0, '--all': 0, '-m': 0, '--show-current': 0, '--list': 0, '--merged': 0, '-r': 0, '-vv': 0, '-u': 1, '--set-upstream-to': 1, '--unset-upstream': 0 }), [name, from] = o.names;
    const wanted = o['-u'] ?? o['--set-upstream-to'], which = name || st.head.branch;
    if (wanted !== undefined) {
      if (!which) return `fatal: could not set upstream of HEAD to ${wanted} when it does not point to any branch\n`;
      if (!st.track[wanted]) return `fatal: the requested upstream branch '${wanted}' does not exist\nhint: (Fetch it first with git fetch, or push your branch with git push -u.)\n`;
      if (!st.refs[which]) return `fatal: branch '${which}' does not exist\n`;
      st.up[which] = wanted;
      return `branch '${which}' set up to track '${wanted}'.\n`;
    }
    if (o['--unset-upstream']) { if (!which) return 'fatal: could not unset upstream of HEAD when it does not point to any branch\n'; if (!st.up[which]) return `fatal: branch '${which}' has no upstream information\n`; delete st.up[which]; return ''; }
    if (o['--show-current']) return st.head.branch ? st.head.branch + '\n' : '';
    if (o['-m']) {
      const [a, b] = o.names.length > 1 ? o.names : [st.head.branch, name];
      if (!st.refs[a]) return `fatal: no branch named '${a}'\n`;
      if (st.refs[b] && a !== b) return `fatal: a branch named '${b}' already exists\n`;
      const id = st.refs[a]; delete st.refs[a]; st.refs[b] = id; if (st.up[a]) { st.up[b] = st.up[a]; delete st.up[a]; } if (st.head.branch === a) st.head = { branch: b };
      return '';
    }
    if (o['-d'] || o['-D'] || o['--delete']) {
      if (!name) return 'fatal: branch name required\n';
      return o.names.map((b) => {
        if (!st.refs[b]) return `error: branch '${b}' not found\n`;
        if (st.head.branch === b) return `error: cannot delete branch '${b}' used by worktree at '${st.dir}'\n`;
        const far = st.track[st.up[b]], here = gitIsIn(st, st.refs[b], gitHeadId(st)), safe = far ? gitIsIn(st, st.refs[b], far) : here;
        let note = '';
        if (!o['-D'] && safe && !here) note = `warning: deleting branch '${b}' that has been merged to\n         'refs/remotes/${st.up[b]}', but not yet merged to HEAD\n`;
        if (!o['-D'] && !safe && here) note = `warning: not deleting branch '${b}' that is not yet merged to\n         'refs/remotes/${st.up[b]}', even though it is merged to HEAD\n`;
        if (!o['-D'] && !safe) return `${note}error: the branch '${b}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${b}'\n`;
        const id = st.refs[b]; delete st.refs[b]; delete st.up[b]; st.did.deleted = true;
        return `${note}Deleted branch ${b} (was ${gitShort(id)}).\n`;
      }).join('');
    }
    if (name) {
      if (!gitHeadId(st)) return `fatal: not a valid object name: '${st.head.branch}'\n`;
      gitBranchName(name);
      if (st.refs[name]) return `fatal: a branch named '${name}' already exists\n`;
      const id = gitFind(st, from || 'HEAD');
      if (!id) return `fatal: not a valid object name: '${from}'\n`;
      st.refs[name] = id;
      if (st.track[from]) { st.up[name] = from; return `branch '${name}' set up to track '${from}'.\n`; }
      return '';
    }
    const own = o['-r'] ? [] : Object.keys(st.refs).sort().filter((b) => !o['--merged'] || gitIsIn(st, st.refs[b], gitHeadId(st)));
    const far = o['-r'] || o['-a'] || o['--all'] ? [...(st.farHead ? ['origin/HEAD'] : []), ...Object.keys(st.track)].sort().map((b) => [(o['-r'] ? '' : 'remotes/') + b, b]) : [];
    const v = o['-v'] || o['-vv'], lost = !st.head.branch && !o['-r'];
    const wide = Math.max(0, ...own.map((b) => b.length), ...far.map((b) => b[0].length), lost ? gitDetached(st).length + 2 : 0);
    const apart = (b) => {
      const d = gitApart(st, b);
      if (!d) return '';
      const far2 = [d.ahead && `ahead ${d.ahead}`, d.behind && `behind ${d.behind}`].filter(Boolean).join(', '), more = d.gone ? 'gone' : far2;
      return o['-vv'] ? `[${d.up}${more ? `: ${more}` : ''}] ` : more ? `[${more}] ` : '';
    };
    const tail = (id, b) => (v ? ` ${gitShort(id)} ${b ? apart(b) : ''}${gitSubject(st.objs[id])}` : '');
    st.did.branches = true;
    return (lost ? `* ${`(${gitDetached(st)})`.padEnd(v ? wide : 0)}${tail(st.head.id)}\n` : '') + own.map((b) => `${b === st.head.branch ? '*' : ' '} ${v ? b.padEnd(wide) : b}${tail(st.refs[b], b)}\n`).join('')
      + far.map(([shown, b]) => (b === 'origin/HEAD' ? `  ${v ? shown.padEnd(wide) : shown} -> ${st.farHead}\n` : `  ${v ? shown.padEnd(wide) : shown}${tail(st.track[b])}\n`)).join('');
  },

  switch(st, args) {
    const o = gitArgs(args, 'switch', { '-c': 1, '--create': 1, '--detach': 0, '-d': 0 }), fresh = o['-c'] ?? o['--create'], detach = o['--detach'] || o['-d'];
    let [name] = o.names;
    if (!fresh && !name) return detach ? '' : 'fatal: missing branch or commit argument\n';
    const known = fresh ? !st.refs[fresh] && (!name || gitFind(st, name)) : name === '-' || gitFind(st, name) || st.track[`origin/${name}`];
    if (known && !(fresh && !name) && !st.op && Object.keys(st.unmerged).length) return `${Object.keys(st.unmerged).sort().map((f) => `${f}: needs merge\n`).join('')}error: you need to resolve your current index first\n`;
    if (st.op && known) return `fatal: cannot switch branch while ${{ merge: 'merging', revert: 'reverting', 'cherry-pick': 'cherry-picking', rebase: 'rebasing' }[st.op.kind]}\nConsider "git ${st.op.kind} --quit" or "git worktree add".\n`;
    if (fresh) {
      gitBranchName(fresh);
      if (st.refs[fresh]) return `fatal: a branch named '${fresh}' already exists\n`;
      if (!gitHeadId(st)) { st.head = { branch: fresh }; return `Switched to a new branch '${fresh}'\n`; }
      const id = gitFind(st, name || 'HEAD');
      if (!id) return `fatal: invalid reference: ${name}\n`;
      gitGuard(st, st.objs[id].files, 'checkout', 'switch branches');
      const kept = name ? gitKept(st, st.objs[id].files) : '';
      gitGo(st, st.objs[id].files);
      st.before = st.head; st.refs[fresh] = id; st.head = { branch: fresh }; st.did.create = true;
      const follow = st.track[name] ? `branch '${fresh}' set up to track '${name}'.\n` : ''; if (follow) st.up[fresh] = name;
      st.reflog.unshift({ id, why: `checkout: moving from ${st.before.branch || st.before.id} to ${fresh}` });
      return `${kept}${st.before.branch || st.before.id === id ? '' : gitLeave(st, st.before.id, id).replace(/^Previous.*\n/, name ? '$&' : '')}Switched to a new branch '${fresh}'\n${follow}`;
    }
    if (name === '-') { if (!st.before || (st.before.branch && !st.refs[st.before.branch])) return 'fatal: invalid reference: @{-1}\n'; if (!st.before.branch) return `fatal: a branch is expected, got commit '${st.before.id}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.\n`; name = st.before.branch; }
    // A branch that only the other copy has: make it here too, and let it follow
    if (!st.refs[name] && !detach && st.track[`origin/${name}`]) return GIT_CMDS.switch(st, ['-c', name, `origin/${name}`]);
    const id = gitFind(st, name);
    if (name === st.head.branch && !id) return `fatal: invalid reference: ${name}\n`;
    if (!id) return `fatal: invalid reference: ${name}\n`;
    if (!st.refs[name] && !detach) return `fatal: a branch is expected, got ${st.track[name] ? 'remote branch' : 'commit'} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.\n`;
    const old = st.head, oldId = gitHeadId(st), to = st.objs[id].files;
    gitGuard(st, to, 'checkout', 'switch branches');
    const kept = gitKept(st, to);
    if (name === old.branch && !detach) { st.before = old; st.reflog.unshift({ id, why: `checkout: moving from ${name} to ${name}` }); }
    if (name === old.branch && !detach) return `${kept}Already on '${name}'\n${gitApartText(st)}`;
    gitGo(st, to);
    st.before = old;
    st.head = st.refs[name] && !detach ? { branch: name } : { id, from: id, label: st.track[name] ? name : undefined };
    st.reflog.unshift({ id, why: `checkout: moving from ${old.branch || old.id} to ${name}` });
    st.did.switch = true;
    return `${kept}${old.branch || oldId === id ? '' : gitLeave(st, oldId, id)}${st.head.branch ? `Switched to branch '${name}'\n${gitApartText(st)}` : `HEAD is now at ${gitShort(id)} ${gitSubject(st.objs[id])}\n`}`;
  },

  checkout(st, args) {
    if (args[0] === '-b') return GIT_CMDS.switch(st, ['-c', ...args.slice(1)]);
    if (args.length === 1 && (st.refs[args[0]] || st.track[`origin/${args[0]}`] || args[0] === '-')) return GIT_CMDS.switch(st, args);
    return '(git checkout is an older command with two jobs. In this course: git switch for branches, git restore for files.)\n';
  },

  merge(st, args) {
    const o = gitArgs(args, 'merge', { '--abort': 0, '--continue': 0, '--no-ff': 0, '--ff-only': 0, '--no-edit': 0, '-m': 1 });
    if (o['--abort']) {
      if (!st.op || st.op.kind !== 'merge') return 'fatal: There is no merge to abort (MERGE_HEAD missing).\n';
      st.did.abort = true;
      return gitGiveUp(st);
    }
    if (o['--continue']) return st.op && st.op.kind === 'merge' ? GIT_CMDS.commit(st, ['--no-edit']) : 'fatal: There is no merge in progress (MERGE_HEAD missing).\n';
    if (Object.keys(st.unmerged).length) return `error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`;
    if (st.op && st.op.kind === 'cherry-pick') return 'fatal: You have not concluded your cherry-pick (CHERRY_PICK_HEAD exists).\nPlease, commit your changes before you merge.\n';
    if (st.op && st.op.kind === 'merge') return 'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.\n';
    const name = o.names[0] || st.up[st.head.branch];
    if (!name && !st.head.branch) return 'fatal: No current branch.\n';
    if (!name) return 'fatal: No remote for the current branch.\n(Name the branch: git merge dark-mode)\n';
    const theirs = gitFind(st, name);
    if (!theirs) return `merge: ${o.names[0] || `refs/remotes/${name}`} - not something we can merge\n`;
    const label = o.names[0] ? name : `refs/remotes/${name}`;
    return gitJoin(st, theirs, label, st.refs[name] ? `branch '${name}'` : st.track[name] ? `remote-tracking branch '${label}'` : `commit '${name}'`, o, `merge ${name}`);
  },

  config(st, args) {
    const [key, value] = args.filter((a) => !/^--(global|local|get)$/.test(a));
    if (key === 'pull.rebase') { if (value === undefined) return st.conf.pull ? st.conf.pull + '\n' : ''; st.conf.pull = value; return ''; }
    if ((key === 'user.name' || key === 'user.email') && value === undefined) return st.me[key.slice(5)] + '\n';
    return `(Here Git already knows who you are: ${st.me.name}. On your own computer, set your name as in “Set up your computer”.)\n`;
  },
};
/* Brings another line of work into this one: what git merge and git pull share.
   what: "branch 'dark'", for the message; why: for the reflog; label: the name of the other side in a conflict */
function gitJoin(st, theirs, label, what, o, why) {
  const ours = gitHeadId(st);
  {
    if (gitIsIn(st, theirs, ours)) return 'Already up to date.\n';
    const to = st.objs[theirs].files, base = gitBase(st, ours, theirs);
    if (base === ours && !o['--no-ff']) {
      const from = gitHead(st), start = `Updating ${gitShort(ours)}..${gitShort(theirs)}\n`;
      st.orig = ours;
      try { gitGuard(st, to, 'merge', 'merge'); } catch (e) { if (e.say) e.say = start + e.say; throw e; }
      gitGo(st, to); gitMove(st, theirs, `${why}: Fast-forward`); st.did.ff = true;
      return `${start}Fast-forward\n${gitStat(from, to)}${gitModes(from, to)}`;
    }
    if (o['--ff-only']) return 'hint: Diverging branches can\'t be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nfatal: Not possible to fast-forward, aborting.\n';
    st.orig = ours;
    if (!base) return 'fatal: refusing to merge unrelated histories\n';
    const staged = gitChanged(gitHead(st), st.index);
    if (staged.length) return `error: Your local changes to the following files would be overwritten by merge:\n  ${staged.join(' ')}\nMerge with strategy ort failed.\n`;
    const from = gitHead(st), m = gitMergeFiles(st, st.objs[base].files, from, to, 'HEAD', label);
    const message = o['-m'] || `Merge ${what}${st.head.branch === 'main' || st.head.branch === 'master' ? '' : ` into ${st.head.branch || 'HEAD'}`}`;
    const touched = gitChanged(from, m.work), dirty = touched.filter((f) => f in st.index && f in st.work && st.work[f] !== st.index[f]), lost = touched.filter((f) => !(f in st.index) && f in st.work);
    if (dirty.length || lost.length) return `${gitInTheWay(dirty, lost)}Aborting\nMerge with strategy ort failed.\n`;
    if (m.bad && st.op) return `(A merge with a conflict in the middle of a ${st.op.kind}: this practice terminal cannot do that. Finish the ${st.op.kind} first, or stop it with git ${st.op.kind} --abort.)\n`;
    if (m.bad) {
      gitStopAt(st, m, { kind: 'merge', id: theirs, name: label, message }); st.did.conflict = true;
      return `${m.say}Automatic merge failed; fix conflicts and then commit the result.\n`;
    }
    gitGo(st, m.work);
    gitCommit(st, message, [ours, theirs], st.index, why);
    st.reflog[0].why = `${why}: Merge made by the 'ort' strategy.`; st.did.merged = true;
    return `${m.say}Merge made by the 'ort' strategy.\n${gitStat(from, st.index)}${gitModes(from, st.index)}`;
  }
}
function gitBranchName(name) {
  if (/^[-.]|\.\.|[ ~^:?*[\\]|\/$|\.lock$|^@$|\/\//.test(name)) gitStop(`fatal: '${name}' is not a valid branch name\nhint: See \`man git check-ref-format\`\n`);
}

/* ---------- rescue and tidy ---------- */
/* What is changed in the folder, compared with the staging area, in the form of git reset */
const gitUnstaged = (st) => { const f = Object.keys({ ...st.index, ...st.unmerged }).sort().filter((x) => st.unmerged[x] || st.index[x] !== st.work[x]); return f.length ? `Unstaged changes after reset:\n${f.map((x) => `${st.unmerged[x] ? 'U' : x in st.work ? 'M' : 'D'}\t${x}\n`).join('')}` : ''; };
function gitHard(st, to) {
  for (const f of new Set([...Object.keys(gitHead(st)), ...Object.keys(st.index), ...Object.keys(st.unmerged), ...Object.keys(to)])) { if (f in to) st.work[f] = to[f]; else delete st.work[f]; }
  st.index = { ...to }; st.unmerged = {};
}
const gitDirty = (st) => ({ staged: gitChanged(gitHead(st), st.index).length > 0 || Object.keys(st.unmerged).length > 0, open: Object.keys(st.index).some((f) => st.index[f] !== st.work[f]) || Object.keys(st.unmerged).length > 0 });
/* The change of one commit, on top of where we are */
function gitPickOne(st, id, label) {
  const c = st.objs[id], from = gitHead(st), m = gitMergeFiles(st, gitFiles(st, c.parents[0]), from, c.files, 'HEAD', label);
  const touched = gitChanged(from, m.work), dirty = touched.filter((f) => f in st.index && f in st.work && st.work[f] !== st.index[f]), lost = touched.filter((f) => !(f in st.index) && f in st.work);
  return { c, m, touched, way: dirty.length || lost.length ? gitInTheWay(dirty, lost) : '' };
}
/* Goes on with a rebase, until it is finished or a conflict stops it */
function gitRebaseOn(st, say = '') {
  const op = st.op;
  while (op.todo.length) {
    const id = op.todo.shift(), c = st.objs[id];
    op.done.push(id);
    if (c.parents[0] === gitHeadId(st)) { gitGo(st, c.files); gitMove(st, id, `rebase (pick): ${gitSubject(c)}`); continue; }
    const { m, touched } = gitPickOne(st, id, `${gitShort(id)} (${gitSubject(c)})`);
    if (m.bad) {
      gitStopAt(st, m, op); op.message = c.message; op.who = c.who; st.did.conflict = true;
      return `${say}${m.say}error: could not apply ${gitShort(id)}... ${gitSubject(c)}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\nCould not apply ${gitShort(id)}... ${gitSubject(c)}\n`;
    }
    say += m.say;
    if (!touched.length) { say += `dropping ${id} ${gitSubject(c)} -- patch contents already upstream\n`; continue; }
    gitGo(st, m.work);
    gitCommit(st, c.message, [gitHeadId(st)], st.index, 'rebase (pick)', c.who);
  }
  const id = gitHeadId(st); st.op = null; st.did.rebased = true;
  if (!op.branch) return `${say}Successfully rebased and updated detached HEAD.\n`;
  st.refs[op.branch] = id; st.head = { branch: op.branch };
  st.reflog.unshift({ id, why: `rebase (finish): returning to refs/heads/${op.branch}` });
  return `${say}Successfully rebased and updated refs/heads/${op.branch}.\n`;
}
function gitRebase(st, upId, name) {
  const d = gitDirty(st), head = gitHeadId(st), ours = gitHistory(st, head), known = new Set(gitHistory(st, upId).map((c) => c.id));
  if (d.open || d.staged) return `${Object.keys(st.unmerged).sort().map((f) => `${f}: needs merge\n`).join('')}error: cannot rebase: ${d.open ? 'You have unstaged changes' : 'Your index contains uncommitted changes'}.\n${d.open && d.staged ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.\n`;
  const mine = ours.filter((c) => !known.has(c.id));
  if (gitIsIn(st, upId, head) && mine.every((c) => c.parents.length === 1)) return st.head.branch ? `Current branch ${st.head.branch} is up to date.\n` : 'HEAD is up to date.\n';
  // A commit whose change the other side already has is left out
  const change = (c) => gitDiff(gitFiles(st, c.parents[0]), c.files, gitChanged(gitFiles(st, c.parents[0]), c.files)), have = new Set(gitHistory(st, upId).filter((c) => c.parents.length < 2 && !gitIsIn(st, c.id, head)).map(change));
  const again = mine.filter((c) => c.parents.length < 2 && have.has(change(c)));
  const todo = gitTopo(st, mine).reverse().filter((c) => c.parents.length < 2 && !again.includes(c)).map((c) => c.id);
  gitGuard(st, st.objs[upId].files, 'checkout', 'switch branches');
  st.op = { kind: 'rebase', branch: st.head.branch, orig: head, onto: upId, todo, done: [] }; st.orig = head;
  gitGo(st, st.objs[upId].files);
  st.head = { id: upId, from: upId }; st.reflog.unshift({ id: upId, why: `rebase (start): checkout ${name}` });
  return gitRebaseOn(st, again.reverse().map((c) => `warning: skipped previously applied commit ${gitShort(c.id)}\n`).join('') + (again.length ? 'hint: use --reapply-cherry-picks to include skipped commits\n' : ''));
}
const gitStashAt = (st, name = '0') => { const n = /^(?:stash@\{)?(\d+)\}?$/.exec(name); if (!n) return gitStop(`error: ${name} is not a valid reference\n`); if (!st.stash.length) return gitStop('No stash entries found.\n'); if (!st.stash[+n[1]]) return gitStop(`error: stash@{${n[1]}} is not a valid reference\n`); return +n[1]; };
Object.assign(GIT_CMDS, {
  reset(st, args) {
    const o = gitArgs(args, 'reset', { '--soft': 0, '--mixed': 0, '--hard': 0 }), names = [...o.names], rev = names.length && !(o.paths === null && !gitFind(st, names[0]) && gitPick(Object.keys({ ...st.index, ...gitHead(st) }), gitPath(names[0])).length) ? names.shift() : null;
    const paths = [...names.map(gitPath), ...(o.paths || [])], id = gitFind(st, rev || 'HEAD'), kind = o['--soft'] ? 'soft' : o['--hard'] ? 'hard' : 'mixed';
    if (rev && !id) gitUnknown(rev);
    if (paths.length) {
      if (kind !== 'mixed') return `fatal: Cannot do ${kind} reset with paths.\n`;
      const to = gitFiles(st, id), all = Object.keys({ ...st.index, ...to, ...st.unmerged });
      for (const p of paths) for (const f of gitPick(all, p)) { if (f in to) st.index[f] = to[f]; else delete st.index[f]; delete st.unmerged[f]; }
      st.did.unstage = true;
      return gitUnstaged(st);
    }
    if (kind === 'soft' && st.op && st.op.kind === 'merge') return 'fatal: Cannot do a soft reset in the middle of a merge.\n';
    if (kind === 'soft' && Object.keys(st.unmerged).length) return 'fatal: Cannot do a soft reset in the middle of a merge.\n';
    if (!id) { st.index = {}; return ''; }
    const to = st.objs[id].files;
    if (kind === 'hard') gitHard(st, to); else if (kind === 'mixed') { st.index = { ...to }; st.unmerged = {}; }
    if (st.op && st.op.kind !== 'rebase') st.op = null;
    st.orig = gitHeadId(st); gitMove(st, id, `reset: moving to ${rev || 'HEAD'}`); st.did.reset = kind;
    return kind === 'hard' ? `HEAD is now at ${gitShort(id)} ${gitSubject(st.objs[id])}\n` : kind === 'mixed' ? gitUnstaged(st) : '';
  },

  reflog(st, args) {
    const o = gitArgs(args, 'log', { '-n': 1 }); st.did.reflog = true;
    return st.reflog.slice(0, o['-n'] === undefined ? undefined : +o['-n']).map((x, n) => `${gitShort(x.id)}${gitNames(st, x.id)} HEAD@{${n}}: ${x.why}\n`).join('');
  },

  stash(st, args) {
    const [what, ...rest] = args[0] && !args[0].startsWith('-') ? args : ['push', ...args];
    if (what === 'push') {
      const o = gitArgs(rest, 'stash', { '-m': 1, '--message': 1, '-u': 0, '--include-untracked': 0 }), said = o['-m'] ?? o['--message'], head = gitHeadId(st), fresh = o['-u'] || o['--include-untracked'] ? gitFreshAll(st) : [];
      if (o.names.length || o.paths) return '(In this practice Git, a stash takes all changes: git stash)\n';
      if (!head) return 'You do not have the initial commit yet\n';
      if (Object.keys(st.unmerged).length) return `${Object.keys(st.unmerged).sort().map((f) => `${f}: needs merge\n`).join('')}`;
      const d = gitDirty(st);
      if (!d.staged && !d.open && !fresh.length) return 'No local changes to save\n';
      const work = {}, line = `${gitShort(head)} ${gitSubject(st.objs[head])}`, on = st.head.branch || '(no branch)';
      for (const f of Object.keys({ ...gitHead(st), ...st.index })) if (f in st.work && (f in st.index)) work[f] = st.work[f];
      st.stash.unshift({ id: gitSha('stash', JSON.stringify([work, st.clock, st.stash.length])), base: head, work, index: { ...st.index }, extra: Object.fromEntries(fresh.map((f) => [f, st.work[f]])), text: said ? `On ${on}: ${said}` : `WIP on ${on}: ${line}` });
      fresh.forEach((f) => delete st.work[f]);
      gitHard(st, gitHead(st)); st.did.stash = true; st.orig = head; if (st.op && st.op.kind !== 'rebase') st.op = null;
      st.reflog.unshift({ id: head, why: 'reset: moving to HEAD' });
      return `Saved working directory and index state ${st.stash[0].text}\n`;
    }
    if (what === 'list') { st.did.stashList = true; return st.stash.map((x, n) => `stash@{${n}}: ${x.text}\n`).join(''); }
    if (what === 'clear') { st.stash = []; return ''; }
    if (!['pop', 'apply', 'drop', 'show'].includes(what)) return '(In this practice Git: git stash, git stash -u, git stash list, show, pop, apply, drop, clear.)\n';
    const o = gitArgs(rest, 'stash', what === 'show' ? { '-p': 0, '--stat': 0 } : {}), n = gitStashAt(st, o.names[0]), x = st.stash[n];
    const drop = () => { st.stash.splice(n, 1); return `Dropped refs/stash@{${n}} (${x.id})\n`; };
    if (what === 'drop') return drop();
    const base = st.objs[x.base].files;
    if (what === 'show') return o['-p'] ? gitDiff(base, x.work, gitChanged(base, x.work)) : gitStat(base, x.work);
    const kept = what === 'pop' ? 'The stash entry is kept in case you need it again.\n' : '';
    if (Object.keys(st.unmerged).length) return `${Object.keys(st.unmerged).sort().map((f) => `${f}: needs merge\n`).join('')}${kept}`;
    const ours = { ...st.index }, m = gitMergeFiles(st, base, ours, x.work, 'Updated upstream', 'Stashed changes'), touched = gitChanged(ours, m.work);
    const dirty = touched.filter((f) => f in st.index && f in st.work && st.work[f] !== st.index[f]), lost = touched.filter((f) => !(f in st.index) && f in st.work);
    const inWay = Object.keys(x.extra).filter((f) => f in st.work), extra = () => { for (const f of Object.keys(x.extra)) if (!inWay.includes(f)) st.work[f] = x.extra[f]; if (inWay.length) return `${inWay.map((f) => `${f} already exists, no checkout\n`).join('')}error: could not restore untracked files from stash\n`; return ''; };
    if (dirty.length || lost.length) { const more = extra(); return `${gitInTheWay(dirty, lost)}Aborting\n${more}${gitStatus(st)}${kept}`; }
    let say = gitChanged(base, x.work).length ? m.say : 'Already up to date.\n';
    for (const f of touched) { if (f in m.work) st.work[f] = m.work[f]; else delete st.work[f]; }
    if (m.bad) { for (const f of touched) if (!m.unmerged[f]) { if (f in m.work) st.index[f] = m.work[f]; else delete st.index[f]; } st.unmerged = { ...m.unmerged }; st.did.conflict = true; } else for (const f of touched) if (!(f in ours) && f in m.work) st.index[f] = m.work[f];
    if (inWay.length) return say + extra() + gitStatus(st) + kept;
    extra();
    st.did.pop = true;
    say += gitStatus(st);
    return m.bad ? say + kept : what === 'pop' ? say + drop() : say;
  },

  'cherry-pick'(st, args) {
    const o = gitArgs(args, 'cherry-pick', { '--abort': 0, '--continue': 0, '--skip': 0, '--no-edit': 0 });
    if (o['--abort'] || o['--continue'] || o['--skip']) {
      if (!st.op || !['cherry-pick', 'revert'].includes(st.op.kind)) return `error: no cherry-pick ${o['--skip'] ? '' : 'or revert '}in progress\nfatal: cherry-pick failed\n`;
      return o['--continue'] ? GIT_CMDS.commit(st, ['--no-edit']) : gitGiveUp(st);
    }
    if (o.names.length !== 1) return '(In this practice Git, git cherry-pick takes one commit at a time.)\n';
    const id = gitFind(st, o.names[0]);
    if (!id) return `fatal: bad revision '${o.names[0]}'\n`;
    if (Object.keys(st.unmerged).length) return "error: Cherry-picking is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: cherry-pick failed\n";
    if (st.objs[id].parents.length > 1) return `error: commit ${id} is a merge but no -m option was given.\nfatal: cherry-pick failed\n`;
    if (gitChanged(gitHead(st), st.index).length) return 'error: your local changes would be overwritten by cherry-pick.\nhint: commit your changes or stash them to proceed.\nfatal: cherry-pick failed\n';
    const { c, m, touched, way } = gitPickOne(st, id, `${gitShort(id)} (${gitSubject(st.objs[id])})`);
    if (way) return `${way}Aborting\nfatal: cherry-pick failed\n`;
    const op = { kind: 'cherry-pick', id, message: c.message, who: c.who };
    if (m.bad) {
      gitStopAt(st, m, op); st.did.conflict = true;
      return `${m.say}error: could not apply ${gitShort(id)}... ${gitSubject(c)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git cherry-pick --continue".\nhint: You can instead skip this commit with "git cherry-pick --skip".\nhint: To abort and get back to the state before "git cherry-pick",\nhint: run "git cherry-pick --abort".\n`;
    }
    if (!touched.length) { st.op = op; return `${m.say}${GIT_EMPTY}${gitStatus(st)}`; }
    gitGo(st, m.work); st.did.picked = true;
    return m.say + gitSaid(st, gitCommit(st, c.message, [gitHeadId(st)], st.index, 'cherry-pick', c.who), true);
  },

  rebase(st, args) {
    const o = gitArgs(args, 'rebase', { '--abort': 0, '--continue': 0, '--skip': 0, '-i': 0, '--interactive': 0 }), on = st.op && st.op.kind === 'rebase';
    if (o['--abort'] || o['--continue'] || o['--skip']) {
      if (!on) return 'fatal: no rebase in progress\n';
      const op = st.op;
      if (o['--abort']) {
        gitHard(st, gitHead(st)); gitGo(st, st.objs[op.orig].files);
        st.head = op.branch ? { branch: op.branch } : { id: op.orig, from: op.orig }; st.op = null; st.did.abort = true;
        st.reflog.unshift({ id: op.orig, why: `rebase (abort): returning to ${op.branch ? `refs/heads/${op.branch}` : op.orig}` });
        return '';
      }
      if (o['--skip']) { gitHard(st, gitHead(st)); return gitRebaseOn(st); }
      const open = Object.keys(st.unmerged).sort();
      if (open.length) return `${open.map((f) => `${f}: needs merge\n`).join('')}You must edit all merge conflicts and then\nmark them as resolved using git add\n`;
      if (Object.keys(st.index).some((f) => st.index[f] !== st.work[f])) return 'error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.\n(Add them first: git add)\n';
      if (!gitChanged(gitHead(st), st.index).length) return gitRebaseOn(st);
      const c = gitCommit(st, op.message, [gitHeadId(st)], st.index, 'rebase (continue)', op.who);
      return gitRebaseOn(st, gitSaid(st, c));
    }
    if (on) return "fatal: It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.\n(Finish it with git rebase --continue, or go back with git rebase --abort.)\n";
    if (o['-i'] || o['--interactive']) return '(git rebase -i opens a list of your commits in the text editor. This practice terminal has no editor for it. Here, use git rebase, or git reset --soft.)\n';
    const name = o.names[0] || st.up[st.head.branch];
    if (!name) return st.head.branch ? `There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${Object.keys(st.remotes).length === 1 ? Object.keys(st.remotes)[0] : '<remote>'}/<branch> ${st.head.branch}\n\n` : "You are not currently on a branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n\n";
    const id = gitFind(st, name);
    if (!id) return `fatal: invalid upstream '${name}'\n`;
    if (o.names.length > 1) return '(In this practice Git: go to your branch, then git rebase and the name of the other branch.)\n';
    return gitRebase(st, id, name);
  },

  bisect(st, args) {
    const [what, ...revs] = args, b = st.bisect;
    const go = () => {
      const x = st.bisect;
      if (!x.bad && !x.good.length) return 'status: waiting for both good and bad commits\n';
      if (!x.bad) return `status: waiting for bad commit, ${x.good.length === 1 ? '1 good commit' : `${x.good.length} good commits`} known\n`;
      if (!x.good.length) return 'status: waiting for good commit(s), bad commit known\n';
      const out = new Set(gitHistory(st, x.good).map((c) => c.id)), list = gitHistory(st, x.bad).filter((c) => !out.has(c.id)).reverse(), n = list.length;
      if (!n) return '(The bad commit is older than the good one. Start again: git bisect reset)\n';
      const visit = (id) => { gitGuard(st, st.objs[id].files, 'checkout', 'switch branches'); const from = st.head.branch || st.head.id; gitGo(st, st.objs[id].files); st.head = { id, from: id }; st.reflog.unshift({ id, why: `checkout: moving from ${from} to ${id}` }); };
      if (n === 1) { const c = list[0]; st.did.found = c.id; const from = gitFiles(st, c.parents[0]); return `${c.id} is the first bad commit\n${gitHeader(st, c)}\n${gitStat(from, c.files)}${gitModes(from, c.files)}`; }
      const reach = (c) => gitHistory(st, c.id).filter((y) => !out.has(y.id)).length, mid = list.find((c) => reach(c) > 1 && Math.abs(2 * reach(c) - n) <= 1) || list[Math.floor((n - 1) / 2)], rest = Math.max(0, n - reach(mid) - 1);
      const e = Math.floor(Math.log2(n)), steps = n < 3 ? 0 : (2 ** e < 3 * (n - 2 ** e) ? e : e - 1);
      visit(mid.id);
      return `Bisecting: ${rest === 1 ? '1 revision' : `${rest} revisions`} left to test after this (roughly ${steps === 1 ? '1 step' : `${steps} steps`})\n[${mid.id}] ${gitSubject(mid)}\n`;
    };
    const ids = revs.map((r) => gitFind(st, r) || gitStop(`error: Bad rev input: ${r}\n`));
    if (what === 'start') {
      if (b) return '(You are already searching. To begin again: git bisect reset)\n';
      st.bisect = { bad: ids[0] || null, good: ids.slice(1), from: st.head.branch || st.head.id }; st.did.bisect = true;
      return go();
    }
    if (!b) return what === 'reset' ? 'We are not bisecting.\n' : 'You need to start by "git bisect start"\n';
    if (what === 'bad' || what === 'new') { b.bad = ids[0] || gitHeadId(st); return go(); }
    if (what === 'good' || what === 'old') { b.good.push(...(ids.length ? ids : [gitHeadId(st)])); return go(); }
    if (what === 'reset') {
      const say = gitHeadId(st), old = st.objs[say]; st.bisect = null; const back = st.refs[b.from] ? b.from : null;
      if (st.head.branch === back) return `Already on '${back}'\n`;
      const said = back ? GIT_CMDS.switch(st, [back]) : GIT_CMDS.switch(st, ['--detach', b.from]);
      return said || `Previous HEAD position was ${gitShort(say)} ${gitSubject(old)}\n`;
    }
    return '(In this practice Git: git bisect start, bad, good and reset.)\n';
  },

  tag(st, args) {
    const o = gitArgs(args, 'tag', { '-a': 0, '-m': 1, '-d': 0, '--delete': 0, '-l': 0, '--list': 0, '-n': 0 }), [name, rev] = o.names;
    if (o['-d'] || o['--delete']) return o.names.map((t) => { if (!st.tags[t]) return `error: tag '${t}' not found.\n`; const x = st.tags[t]; delete st.tags[t]; return `Deleted tag '${t}' (was ${gitShort(x.tag || x.id)})\n`; }).join('');
    if (!name) return Object.keys(st.tags).sort().map((t) => `${o['-n'] ? `${t.padEnd(15)} ${(st.tags[t].message || gitSubject(st.objs[st.tags[t].id])).split('\n')[0]}` : t}\n`).join('');
    if (o['-l'] || o['--list']) return Object.keys(st.tags).sort().filter((t) => new RegExp(`^${name.replace(/[.]/g, '\\.').replace(/\*/g, '.*')}$`).test(t)).map((t) => t + '\n').join('');
    const id = gitFind(st, rev || 'HEAD');
    if (!id) return `fatal: Failed to resolve '${rev || 'HEAD'}' as a valid ref.\n`;
    if (st.tags[name]) return `fatal: tag '${name}' already exists\n`;
    if (/^[-.]|\.\.|[ ~^:?*[\\]/.test(name)) return `fatal: '${name}' is not a valid tag name.\n`;
    if (o['-a'] && o['-m'] === undefined) return '(Now the real Git opens a text editor for the message. Here, write it in the command: git tag -a v1.0 -m "What is new")\n';
    const at = gitNow(st); st.did.tag = true;
    st.tags[name] = { id };
    if (o['-m'] !== undefined) { Object.assign(st.tags[name], { message: o['-m'], who: st.me, at }); st.tags[name].tag = gitSha('tag', gitTagText(name, st.tags[name])); }
    return '';
  },
});

/* ---------- inside .git ---------- */
/* Everything that Git has stored: { id: { type, text } }, for a tree with list */
function gitStore(st) {
  const all = {}, trees = {};
  const blob = (text) => { all[gitSha('blob', text)] = { type: 'blob', text }; };
  Object.values(st.kept).forEach(blob);
  for (const c of Object.values(st.objs)) { Object.values(c.files).forEach(blob); gitTree(c.files, trees); all[c.id] = { type: 'commit', text: gitCommitText(c) }; }
  for (const [id, list] of Object.entries(trees)) all[id] = { type: 'tree', list, text: list.map(([mode, type, of, name]) => `${mode} ${type} ${of}\t${name}\n`).join(''), size: list.reduce((n, [mode, , , name]) => n + mode.replace(/^0/, '').length + gitBytes(name).length + 22, 0) };
  for (const [name, t] of Object.entries(st.tags)) if (t.tag) all[t.tag] = { type: 'tag', text: gitTagText(name, t) };
  return all;
}
/* The files in .git that the practice shows: { path: text }. An empty text stands for a compressed file */
function gitInside(st) {
  const out = { '.git/HEAD': st.head.branch ? `ref: refs/heads/${st.head.branch}\n` : `${st.head.id}\n`, '.git/config': `[core]\n\trepositoryformatversion = 0\n${Object.entries(st.remotes).map(([n, url]) => `[remote "${n}"]\n\turl = ${url}\n\tfetch = +refs/heads/*:refs/remotes/${n}/*\n`).join('')}${Object.entries(st.up).map(([b, t]) => `[branch "${b}"]\n\tremote = ${t.split('/')[0]}\n\tmerge = refs/heads/${t.split('/').slice(1).join('/')}\n`).join('')}` };
  for (const [b, id] of Object.entries(st.refs)) if (id) out[`.git/refs/heads/${b}`] = `${id}\n`;
  for (const [b, id] of Object.entries(st.track)) out[`.git/refs/remotes/${b}`] = `${id}\n`;
  for (const [t, x] of Object.entries(st.tags)) out[`.git/refs/tags/${t}`] = `${x.tag || x.id}\n`;
  if (Object.keys(st.index).length || gitHeadId(st)) out['.git/index'] = '';
  for (const id of Object.keys(gitStore(st))) out[`.git/objects/${id.slice(0, 2)}/${id.slice(2)}`] = '';
  return out;
}
/* The id behind a name: HEAD, a branch, a tag, HEAD^{tree}, HEAD:index.html, or the beginning of an id */
function gitName(st, name, store = gitStore(st)) {
  const tree = (id) => { const c = st.objs[gitTagged(st, id)]; return c ? gitTree(c.files).id : store[id] && store[id].type === 'tree' ? id : null; };
  const at = name.indexOf(':');
  if (at > 0) {
    let id = tree(gitName(st, name.slice(0, at), store));
    for (const part of name.slice(at + 1).split('/').filter(Boolean)) { const hit = id && store[id] && store[id].list && store[id].list.find((x) => x[3] === part); id = hit ? hit[2] : null; }
    return id;
  }
  const m = /^(.+)\^\{(tree|commit)\}$/.exec(name);
  if (m) { const id = gitName(st, m[1], store); return m[2] === 'tree' ? tree(id) : gitTagged(st, id); }
  if (st.tags[name] && st.tags[name].tag) return st.tags[name].tag;
  if (/^[0-9a-f]{4,40}$/.test(name) && !st.refs[name]) { const hit = Object.keys(store).filter((x) => x.startsWith(name)); if (hit.length) return hit.length === 1 ? hit[0] : null; }
  return gitFind(st, name);
}
const gitTagged = (st, id) => { const t = Object.values(st.tags).find((x) => x.tag === id); return t ? t.id : id; };
Object.assign(GIT_CMDS, {
  'cat-file'(st, args) {
    const how = args.find((a) => /^-[pts]$/.test(a)), name = args.find((a) => !a.startsWith('-'));
    if (!how || !name) return '(Say what you want to know: git cat-file -t <id> for the type, -s for the size, -p for the content.)\n';
    const store = gitStore(st), id = gitName(st, name, store), x = store[id];
    if (!x) return `fatal: ${/^\w+:./.test(name) ? `path '${name.split(':')[1]}' does not exist in '${name.split(':')[0]}'` : `Not a valid object name ${name}`}\n`;
    st.did.cat = { ...(st.did.cat || {}), [x.type]: true };
    return how === '-t' ? `${x.type}\n` : how === '-s' ? `${x.size === undefined ? gitBytes(x.text).length : x.size}\n` : x.text;
  },
  'hash-object'(st, args) {
    const names = args.filter((a) => !a.startsWith('-')), write = args.includes('-w');
    if (!names.length) return '(Name a file: git hash-object index.html)\n';
    st.did.hash = true;
    return names.map((n) => { const f = gitPath(n); if (!(f in st.work)) return `fatal: could not open '${n}' for reading: No such file or directory\n`; const id = gitSha('blob', st.work[f]); if (write) st.kept[id] = st.work[f]; return `${id}\n`; }).join('');
  },
  'ls-tree'(st, args) {
    const [name] = args.filter((a) => !a.startsWith('-')), deep = args.includes('-r'), store = gitStore(st);
    if (!name) return '(Name a commit: git ls-tree HEAD)\n';
    let id = gitName(st, name, store); const c = st.objs[gitTagged(st, id)]; if (c) id = gitTree(c.files).id;
    if (!store[id] || !store[id].list) return `fatal: ${id ? 'not a tree object' : `Not a valid object name ${name}`}\n`;
    st.did.cat = { ...(st.did.cat || {}), tree: true };
    const walk = (of, dir) => store[of].list.map(([mode, type, x, n]) => (deep && type === 'tree' ? walk(x, dir + n + '/') : `${mode} ${type} ${x}\t${dir}${n}\n`)).join('');
    return walk(id, '');
  },
  /* What no name leads to any more: not a branch, a tag, the staging area or the reflog */
  fsck(st) {
    const store = gitStore(st), seen = new Set(), walk = (id) => {
      const x = store[id]; if (!x || seen.has(id)) return; seen.add(id);
      if (x.type === 'tree') x.list.forEach((e) => walk(e[2]));
      if (x.type === 'commit' || x.type === 'tag') [...x.text.split('\n\n')[0].matchAll(/^(?:tree|parent|object) ([0-9a-f]{40})/gm)].forEach((m) => walk(m[1]));
    };
    [...gitNamed(st), gitHeadId(st), st.orig, ...st.reflog.map((x) => x.id), ...st.stash.map((x) => x.base), ...Object.values(st.tags).map((t) => t.tag), ...Object.values(st.index).map((t) => gitSha('blob', t))].filter(Boolean).forEach(walk);
    const lost = Object.keys(store).filter((id) => !seen.has(id)), under = new Set();
    lost.forEach((id) => [...(store[id].type === 'tree' ? store[id].list.map((e) => e[2]) : store[id].type === 'blob' ? [] : [...store[id].text.split('\n\n')[0].matchAll(/^(?:tree|parent|object) ([0-9a-f]{40})/gm)].map((m) => m[1]))].forEach((x) => under.add(x)));
    st.did.fsck = true;
    return lost.filter((id) => !under.has(id)).sort().map((id) => `dangling ${store[id].type} ${id}\n`).join('');
  },
  'rev-parse'(st, args) {
    const names = args.filter((a) => !a.startsWith('-')), short = args.includes('--short');
    if (!names.length) return '(Give it a name: git rev-parse HEAD)\n';
    return names.map((n) => { const id = gitName(st, n); return id ? `${short ? gitShort(id) : id}\n` : `fatal: ambiguous argument '${n}': unknown revision or path not in the working tree.\n`; }).join('');
  },
});

/* ---------- other copies: GitHub ---------- */
const gitNoRemote = (name) => gitStop(`fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`);
function gitServer(st, remote) {
  const url = st.remotes[remote];
  if (!url) gitNoRemote(remote);
  if (!st.net[url]) gitStop(`remote: Repository not found.\nfatal: repository '${url.replace(/\/?$/, '/')}' not found\n`);
  const s = st.net[url]; s.tags = s.tags || {};
  return { url, ...s };
}
const gitRow = (flag, what, from, to, note = '') => ` ${flag} ${what.padEnd(17)} ${from} -> ${to}${note}\n`;
/* Copies the commits that one side has and the other has not */
function gitCopy(from, id, to) {
  const todo = [id];
  while (todo.length) { const x = todo.pop(); if (!to[x]) { to[x] = from[x]; todo.push(...from[x].parents); } }
}
function gitFetch(st, remote, prune, only) {
  const far = gitServer(st, remote), rows = [];
  if (prune) for (const t of Object.keys(st.track).filter((x) => x.startsWith(remote + '/')).sort()) if (!far.refs[t.slice(remote.length + 1)]) { delete st.track[t]; rows.push(['-', '[deleted]', '(none)', t]); }
  const news = Object.keys(far.refs).sort().filter((b) => (!only || b === only) && st.track[`${remote}/${b}`] !== far.refs[b]), wide = Math.max(10, ...news.map((b) => b.length));
  const lines = [];
  for (const b of news) {
    const t = `${remote}/${b}`, old = st.track[t], id = far.refs[b];
    gitCopy(far.objs, id, st.objs); st.track[t] = id;
    if (!old) lines.push(['*', '[new branch]', b, t]);
    else if (gitIsIn(st, old, id)) lines.push([' ', `${gitShort(old)}..${gitShort(id)}`, b, t]);
    else lines.push(['+', `${gitShort(old)}...${gitShort(id)}`, b, t, '  (forced update)']);
  }
  for (const t of Object.keys(far.tags).sort()) if (!st.tags[t] && !only) { gitCopy(far.objs, far.tags[t].id, st.objs); st.tags[t] = far.tags[t]; lines.push(['*', '[new tag]', t, t]); }
  // Git lists the branches it knows already first
  lines.sort((a, b) => (a[0] === '*') - (b[0] === '*'));
  st.did.fetch = true;
  const all = [...rows, ...lines];
  return all.length ? `From ${far.url.replace(/\.git$/, '')}\n${all.map(([f, w, b, t, n]) => gitRow(f, w, b.padEnd(wide), t, n)).join('')}` : '';
}
function gitClone(st, args) {
  const o = gitArgs(args, 'clone'), [url, as] = o.names;
  if (!url) return 'fatal: You must specify a repository to clone.\n';
  if (st.repo) return '(You are inside a repository now. A clone makes a new folder, so go up first: cd ..)\n';
  const name = as || url.replace(/\/$/, '').split('/').pop().replace(/\.git$/, ''), dir = `${st.dir}/${name}`, say = `Cloning into '${name}'...\n`;
  if (st.folders[dir] || gitPick(Object.keys(st.work), name).length) return `fatal: destination path '${name}' already exists and is not an empty directory.\n`;
  const far = st.net[url] || st.net[url + '.git'];
  if (!far) return `${say}remote: Repository not found.\nfatal: repository '${url.replace(/\/?$/, '/')}' not found\n`;
  const f = { ...GIT_OWN(), dir, repo: true, remotes: { origin: url } }, id = far.refs.main;
  for (const b of Object.keys(far.refs)) { gitCopy(far.objs, far.refs[b], f.objs); f.track[`origin/${b}`] = far.refs[b]; }
  for (const t of Object.keys(far.tags || {})) { gitCopy(far.objs, far.tags[t].id, f.objs); f.tags[t] = far.tags[t]; }
  f.up.main = 'origin/main'; st.did.clone = true; st.folders[dir] = f;
  if (!id) return `${say}warning: You appear to have cloned an empty repository.\ndone.\n`;
  f.refs.main = id; f.farHead = 'origin/main'; f.work = { ...far.objs[id].files }; f.index = { ...f.work };
  f.reflog.unshift({ id, why: `clone: from ${url}` });
  return `${say}done.\n`;
}
const gitDefaultRemote = (st) => (st.up[st.head.branch] || '').split('/')[0] || (Object.keys(st.remotes).length === 1 ? Object.keys(st.remotes)[0] : 'origin');
Object.assign(GIT_CMDS, {
  remote(st, args) {
    const o = gitArgs(args, 'remote', { '-v': 0, '--verbose': 0 }), [what, name, url] = o.names, all = Object.keys(st.remotes).sort();
    if (!what) return all.map((n) => (o['-v'] || o['--verbose'] ? `${n}\t${st.remotes[n]} (fetch)\n${n}\t${st.remotes[n]} (push)\n` : n + '\n')).join('');
    if (what === 'add') {
      if (!name || !url) return 'usage: git remote add <name> <url>\n';
      if (st.remotes[name]) return `error: remote ${name} already exists.\n`;
      st.remotes[name] = url; return '';
    }
    if (!['remove', 'rm', 'set-url', 'get-url'].includes(what)) return '(In this practice Git: git remote, git remote -v, git remote add, git remote set-url, git remote remove.)\n';
    if (!st.remotes[name]) return `error: No such remote${what.endsWith('url') ? '' : ':'} '${name}'\n`;
    if (what === 'get-url') return st.remotes[name] + '\n';
    if (what === 'set-url') { if (url) st.remotes[name] = url; return url ? '' : 'usage: git remote set-url <name> <newurl>\n'; }
    delete st.remotes[name];
    for (const x of ['track', 'up']) for (const k of Object.keys(st[x])) if ((x === 'track' ? k : st.up[k]).startsWith(name + '/')) delete st[x][k];
    if (name === 'origin') st.farHead = null;
    return '';
  },

  fetch(st, args) {
    const o = gitArgs(args, 'fetch', { '--prune': 0, '-p': 0, '--all': 0 });
    if (!o.names.length && !Object.keys(st.remotes).length) return '';
    if (o.names.length > 1) return '(In this practice Git: git fetch, or git fetch and the name of the remote.)\n';
    return gitFetch(st, o.names[0] || gitDefaultRemote(st), o['--prune'] || o['-p']);
  },

  pull(st, args) {
    const o = gitArgs(args, 'pull', { '--rebase': 0, '--no-rebase': 0, '--ff-only': 0, '--ff': 0, '--no-edit': 0 }), here = st.head.branch;
    if (Object.keys(st.unmerged).length) return "error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n";
    if (st.op && st.op.kind === 'merge') return 'error: You have not concluded your merge (MERGE_HEAD exists).\nhint: Please, commit your changes before merging.\nfatal: Exiting because of unfinished merge.\n';
    const remote = o.names[0] || gitDefaultRemote(st), up = o.names[1] ? `${remote}/${o.names[1]}` : (st.up[here] || '').startsWith(remote + '/') ? st.up[here] : null;
    let say = o.names[0] || Object.keys(st.remotes).length ? gitFetch(st, remote, false, o.names[1]) : '';
    st.did.pull = true;
    if (!here && !up) return `${say}You are not currently on a branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\n`;
    if (!up) return `${say}There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${Object.keys(st.remotes).length === 1 ? remote : '<remote>'}/<branch> ${here}\n\n`;
    const branch = up.slice(remote.length + 1), far = gitServer(st, remote), theirs = far.refs[branch], ours = gitHeadId(st);
    if (!theirs) return o.names[1] ? `fatal: couldn't find remote ref ${branch}\n` : `${say}Your configuration specifies to merge with the ref 'refs/heads/${branch}'\nfrom the remote, but no such ref was fetched.\n`;
    if (o.names[1]) { const [head, ...rows] = say ? say.split('\n').slice(0, -1) : [`From ${far.url.replace(/\.git$/, '')}`]; say = [head, gitRow('*', 'branch', branch.padEnd(10), 'FETCH_HEAD').slice(0, -1), ...rows.filter((x) => x.includes(` ${branch} `))].join('\n') + '\n'; }
    if (!ours) { gitGuard(st, st.objs[theirs].files, 'merge', 'merge'); gitGo(st, st.objs[theirs].files); gitMove(st, theirs, 'initial pull'); return say; }
    const apart = !gitIsIn(st, theirs, ours) && !gitIsIn(st, ours, theirs), way = o['--rebase'] ? 'true' : o['--no-rebase'] ? 'false' : o['--ff-only'] ? 'only' : st.conf.pull;
    if (apart && way === undefined) return `${say}hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint:\nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint:\nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\nfatal: Need to specify how to reconcile divergent branches.\n`;
    if (way === 'true' && GIT_CMDS.rebase) return say + GIT_CMDS.rebase(st, [up]);
    try { return say + gitJoin(st, theirs, theirs, `branch '${branch}' of ${far.url.replace(/\.git$/, '')}`, way === 'only' ? { '--ff-only': true } : {}, 'pull'); } catch (e) { if (e.say) e.say = say + e.say; throw e; }
  },

  push(st, args) {
    const o = gitArgs(args, 'push', { '-u': 0, '--set-upstream': 0, '-f': 0, '--force': 0, '--force-with-lease': 0, '--delete': 0, '-d': 0, '--tags': 0 });
    const here = st.head.branch, remote = o.names[0] || gitDefaultRemote(st), force = o['-f'] || o['--force'];
    if (!o.names.length && !Object.keys(st.remotes).length) return 'fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n\n';
    if (!st.remotes[remote]) gitNoRemote(remote);
    let specs = o.names.slice(1);
    if (o['--tags']) specs.push(...Object.keys(st.tags).sort());
    if (!specs.length && o['--tags']) return 'Everything up-to-date\n';
    if (!specs.length) {
      if (o['--delete'] || o['-d']) return "fatal: --delete doesn't make sense without any refs\n";
      if (!here) return 'fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n\n'.replace('origin', remote);
      if (!st.up[here]) return `fatal: The current branch ${here} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remote} ${here}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n\n`;
      if (st.up[here] !== `${remote}/${here}`) { const b = st.up[here].slice(remote.length + 1); return `fatal: The upstream branch of your current branch does not match\nthe name of your current branch.  To push to the upstream branch\non the remote, use\n\n    git push ${remote} HEAD:${b}\n\nTo push to the branch of the same name on the remote, use\n\n    git push ${remote} HEAD\n\nTo choose either option permanently, see push.default in 'git help config'.\n\nTo avoid automatically configuring an upstream branch when its name\nwon't match the local branch, see option 'simple' of branch.autoSetupMerge\nin 'git help config'.\n`; }
      specs = [here];
    }
    const far = gitServer(st, remote), failed = `error: failed to push some refs to '${far.url}'\n`, rows = [], follow = [];
    let bad = '', hint = '';
    for (const x of specs) {
      if (o['--delete'] || o['-d'] || x.startsWith(':')) {
        const b = x.replace(/^:/, '');
        if (!far.refs[b]) return `error: unable to delete '${b}': remote ref does not exist\n${failed}`;
        if (b === 'main') { bad = failed; rows.push(['!', '[remote rejected]', 'main', '', ' (refusing to delete the current branch: refs/heads/main)']); continue; }
        delete far.refs[b]; delete st.track[`${remote}/${b}`]; rows.push(['-', '[deleted]', b]); st.did.gone = true; continue;
      }
      if (st.tags[x]) {
        const t = far.tags[x];
        if (t && (t.tag || t.id) !== (st.tags[x].tag || st.tags[x].id) && !force) { rows.push(['!', '[rejected]', x, x, ' (already exists)']); bad = failed; hint = 'hint: Updates were rejected because the tag already exists in the remote.\n'; continue; }
        if (!t || force) { gitCopy(st.objs, st.tags[x].id, far.objs); far.tags[x] = st.tags[x]; st.did.push = true; if (!t) rows.push(['*', '[new tag]', x, x]); }
        continue;
      }
      let [from, b] = x.split(':');
      const id = gitFind(st, from), shown = from;
      if (!b && from === 'HEAD' && !here) return `error: The destination you provided is not a full refname (i.e.,\nstarting with "refs/"). We tried to guess what you meant by:\n\n- Looking for a ref that matches 'HEAD' on the remote side.\n- Checking if the <src> being pushed ('HEAD')\n  is a ref in "refs/{heads,tags}/". If so we add a corresponding\n  refs/{heads,tags}/ prefix on the remote side.\n\nNeither worked, so we gave up. You must fully qualify the ref.\n${failed}`;
      if (!b && from === 'HEAD') b = here;
      b = b || from;
      if (!id || (!st.refs[from] && from !== 'HEAD' && !x.includes(':'))) return `error: src refspec ${from} does not match any\n${failed}`;
      const old = far.refs[b], t = `${remote}/${b}`;
      if (old !== id) {
        const known = !old || st.objs[old], ok = !old || (known && gitIsIn(st, old, id));
        if (o['--force-with-lease'] && !force && old !== st.track[t] && !ok) { rows.push(['!', '[rejected]', shown, b, ' (stale info)']); bad = failed; continue; }
        if (!ok && !force && !o['--force-with-lease']) {
          rows.push(['!', '[rejected]', shown, b, known ? ' (non-fast-forward)' : ' (fetch first)']); bad = failed; st.did.rejected = true;
          hint = !known ? 'hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: \'git pull\' before pushing again.\n' : b === here ? 'hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use \'git pull\' before pushing again.\n' : 'hint: Updates were rejected because a pushed branch tip is behind its remote\nhint: counterpart. If you want to integrate the remote changes, use \'git pull\'\nhint: before pushing again.\n';
          hint += "hint: See the 'Note about fast-forwards' in 'git push --help' for details.\n";
          continue;
        }
        gitCopy(st.objs, id, far.objs); far.refs[b] = id; st.did.push = true;
        rows.push(!old ? ['*', '[new branch]', shown, b] : ok ? [' ', `${gitShort(old)}..${gitShort(id)}`, shown, b] : ['+', `${gitShort(old)}...${gitShort(id)}`, shown, b, ' (forced update)']);
      }
      st.track[t] = id;
      if ((o['-u'] || o['--set-upstream']) && st.refs[from === 'HEAD' ? here : from]) follow.push([from === 'HEAD' ? here : from, t]);
    }
    const said = rows.length ? `To ${far.url}\n${rows.map(([f, w, a, b, n]) => (b ? gitRow(f, w, a, b, n) : ` ${f} ${w.padEnd(17)} ${a}${n || ''}\n`)).join('')}` : 'Everything up-to-date\n';
    return said + bad + hint + follow.map(([b, t]) => { st.up[b] = t; return `branch '${b}' set up to track '${t}'.\n`; }).join('');
  },
});

/* ---------- the terminal around it ---------- */
const GIT_REAL = ['blame', 'mv', 'clean', 'worktree', 'help', 'gc', 'cat-file', 'hash-object', 'grep', 'describe', 'submodule', 'am', 'apply'];
const gitKnows = () => ['init', 'clone', ...Object.keys(GIT_CMDS)].filter((c) => c !== 'config' && c !== 'checkout').join(', ');
const GIT_SHELL = {
  ls: (st, args) => {
    const all = args.some((a) => /^-\w*a/.test(a)), dir = args.find((a) => !a.startsWith('-'));
    if (st.repo && dir && /^(\.\/)?\.git(\/|$)/.test(dir)) {
      const at = gitPath(dir).replace(/\/?$/, '/'), list = [...new Set(Object.keys(gitInside(st)).filter((f) => f.startsWith(at)).map((f) => f.slice(at.length).split('/')[0]))].sort();
      return list.length ? list.join('  ') + '\n' : `ls: cannot access '${dir}': No such file or directory\n`;
    }
    const names = new Set(st.repo && all && !dir ? ['.git'] : []);
    for (const f of Object.keys(st.work)) { const rest = !dir || dir === '.' ? f : f.startsWith(dir.replace(/\/?$/, '/')) ? f.slice(dir.replace(/\/?$/, '/').length) : null; if (rest) names.add(rest.split('/')[0]); }
    if (!dir) Object.keys(st.folders).filter((d) => d.replace(/\/[^/]*$/, '') === st.dir).forEach((d) => names.add(d.split('/').pop()));
    const list = [...names].filter((n) => all || !n.startsWith('.')).sort();
    return list.length ? list.join('  ') + '\n' : dir ? `ls: cannot access '${dir}': No such file or directory\n` : '';
  },
  cat: (st, args) => (args.length ? args.map((f) => (gitPath(f) in st.work ? st.work[gitPath(f)] : st.repo && /^\.git\//.test(gitPath(f)) && gitInside(st)[gitPath(f)] !== undefined ? gitInside(st)[gitPath(f)] || (/index$/.test(f) ? '(This file is not a text. git ls-files shows what is in it.)\n' : '') || '(This file is compressed, so cat shows only signs that nobody can read. Use git cat-file -p.)\n' : `cat: ${f}: No such file or directory\n`)).join('') : '(Name a file: cat style.css)\n'),
  touch: (st, args) => { args.forEach((f) => { st.work[gitPath(f)] = st.work[gitPath(f)] ?? ''; }); return args.length ? '' : 'touch: missing file operand\n'; },
  rm: (st, args) => {
    const names = args.filter((a) => !a.startsWith('-')).map(gitPath), deep = args.some((a) => /^-\w*r/.test(a));
    if (!names.length) return 'rm: missing operand\n';
    return names.map((n) => {
      if (/^\.git\/?$/.test(n)) return '(That would delete the whole history. This practice terminal does not do it.)\n';
      const hit = gitPick(Object.keys(st.work), n === '.' ? '\0' : n);
      if (!hit.length) return `rm: cannot remove '${n}': No such file or directory\n`;
      if (!(n in st.work) && !deep) return `rm: cannot remove '${n}': Is a directory\n`;
      hit.forEach((f) => delete st.work[f]); return '';
    }).join('');
  },
  echo: (st, args, to) => {
    const text = args.join(' ') + '\n';
    if (!to) return text;
    const f = gitPath(to[1]);
    st.work[f] = (to[0] === '>>' ? st.work[f] || '' : '') + text;
    return '';
  },
  cd: (st, args) => {
    const to = (args[0] || '~').replace(/^~/, '/home/eleni'), path = [];
    for (const x of (to.startsWith('/') ? to : `${st.dir}/${to}`).split('/')) { if (x === '..') path.pop(); else if (x && x !== '.') path.push(x); }
    const dir = `/${path.join('/')}`;
    if (dir === st.dir) return '';
    if (!st.folders[dir]) return Object.keys(st.work).some((f) => `${st.dir}/${f}`.startsWith(dir + '/')) && dir.startsWith(st.dir) ? '(Stay in the main folder here. The commands work from there.)\n' : Object.keys(st.folders).some((d) => d.startsWith(dir + '/')) || st.dir.startsWith(dir + '/') ? '(There is nothing for us in that folder.)\n' : `cd: ${args[0]}: No such file or directory\n`;
    gitLeaveFolder(st); Object.assign(st, st.folders[dir]); delete st.folders[dir];
    return '';
  },
  find: (st, args) => {
    if (!st.repo || !/^(\.\/)?\.git/.test(args[0] || '')) return '(In this practice terminal, find looks only into .git: find .git/objects -type f)\n';
    const at = gitPath(args[0]).replace(/\/$/, '');
    return Object.keys(gitInside(st)).filter((f) => f === at || f.startsWith(at + '/')).sort().map((f) => f + '\n').join('');
  },
  clear: () => '\f',
  pwd: (st) => st.dir + '\n',
};
GIT_SHELL.dir = GIT_SHELL.ls;
/* What belongs to one folder. The rest of the state (the people, GitHub, the clock) is shared */
const GIT_OWN = () => ({ repo: false, work: {}, index: {}, objs: {}, refs: {}, head: { branch: 'main' }, before: null, op: null, unmerged: {}, reflog: [], remotes: {}, track: {}, up: {}, tags: {}, stash: [], orig: null, bisect: null, kept: {}, farHead: null });
function gitLeaveFolder(st) { st.folders[st.dir] = Object.fromEntries(['dir', ...Object.keys(GIT_OWN())].map((k) => [k, st[k]])); }

function gitRun(st, line) {
  let words = (line.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []), to = null;
  const cut = words.findIndex((w) => w === '#'); if (cut >= 0) words = words.slice(0, cut);
  const arrow = words.findIndex((w) => /^>>?$/.test(w));
  if (arrow >= 0 && words[arrow + 1]) { to = [words[arrow], words[arrow + 1].replace(/["']/g, '')]; words.splice(arrow, 2); }
  words = words.map((w) => w.replace(/"([^"]*)"|'([^']*)'/g, (m, a, b) => a ?? b));
  if (!words.length) return '';
  if (words[0] === '$') return '(The $ stands at the beginning of every line in the terminal. Type only what comes after it.)\n';
  if (Object.hasOwn(GIT_SHELL, words[0])) { if (st.repo && words.some((w) => /^(\.\/)?\.git(\/|$)/.test(w))) st.did.look = `${words[0]} ${gitPath(words.find((w) => /\.git/.test(w)))}`; return to && words[0] !== 'echo' ? '(In this practice terminal, only echo can write into a file.)\n' : GIT_SHELL[words[0]](st, words.slice(1), to); }
  if (words[0] !== 'git') return `${words[0]}: command not found\n(This practice terminal knows git, ls, cat, echo, touch, rm and cd. Every command of Git starts with the word git.)\n`;
  const [, cmd, ...args] = words;
  if (!cmd || cmd === 'help' || cmd === '--help') return `(This practice Git knows: ${gitKnows()}.)\n`;
  if (cmd === '--version') return 'git version 2.43.0\n(More or less: this is a practice Git.)\n';
  if (cmd === 'init') {
    const again = st.repo;
    if (args.length && !(args[0] === '-b' && args[1]) && !args[0].startsWith('--initial-branch=')) return '(Here, type only: git init)\n';
    if (!again && args.length) st.head = { branch: args[1] || args[0].split('=')[1] };
    st.repo = true;
    return `${again ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ${st.dir}/.git/\n`;
  }
  if (cmd === 'clone') { try { return gitClone(st, args); } catch (e) { if (e instanceof GitStop) return e.say; throw e; } }
  if (!Object.hasOwn(GIT_CMDS, cmd)) return `${GIT_REAL.includes(cmd) ? `(git ${cmd} is a real command, but it is not part of this practice.)\n` : `git: '${cmd}' is not a git command. See 'git --help'.\n`}(This practice Git knows: ${gitKnows()}.)\n`;
  if (!st.repo) return cmd === 'diff' ? 'warning: Not a git repository. Use --no-index to compare two paths outside a working tree\n(Start with git init.)\n' : 'fatal: not a git repository (or any of the parent directories): .git\n';
  try { return GIT_CMDS[cmd](st, args); } catch (e) { if (e instanceof GitStop) return e.say; throw e; } finally { for (const text of Object.values(st.index)) st.kept[gitSha('blob', text)] = text; }
}

/* Plays a list on a state: 'a command', ['style.css', 'a new text'], ['style.css', null] to delete the file,
   (st) => … for anything else,
   { hub: url } for a new, empty repository on GitHub,
   { accept: url, branch, n, title, by } for “Merge pull request” on GitHub (keep: true leaves the branch there),
   { as: { name, email }, run: [list] } for the work of somebody else in this folder,
   or { as, at: url, run: [list] } for somebody who clones the repository, works on another computer and pushes */
function gitPlay(st, list) {
  let out = '';
  for (const x of list || []) {
    if (typeof x === 'function') x(st);
    else if (typeof x === 'string') out += `$ ${x}\n${gitRun(st, x)}`;
    else if (Array.isArray(x)) { if (x[1] === null) delete st.work[x[0]]; else st.work[x[0]] = x[1]; } else if (x.hub) st.net[x.hub] = { refs: {}, objs: {} };
    else if (x.accept) {
      const s = st.net[x.accept], by = x.by || GIT_ELENI, base = gitBase({ ...s, objs: s.objs }, s.refs.main, s.refs[x.branch]), m = gitMergeFiles({}, s.objs[base].files, s.objs[s.refs.main].files, s.objs[s.refs[x.branch]].files, 'main', x.branch);
      const c = { message: `Merge pull request #${x.n} from ${x.accept.split('/')[3]}/${x.branch}\n\n${x.title}`, files: m.work, parents: [s.refs.main, s.refs[x.branch]], who: by, at: gitNow(st) };
      c.id = gitSha('commit', gitCommitText(c)); s.objs[c.id] = c; s.refs.main = c.id; if (!x.keep) delete s.refs[x.branch];
    } else if (x.at) {
      const far = { ...gitNew({}), dir: '/home/far', net: st.net, clock: st.clock, past: st.past, me: x.as, conf: { pull: 'false' } };
      gitRun(far, `git clone ${x.at} work`); gitRun(far, 'cd work');
      gitPlay(far, x.run); st.clock = far.clock;
    } else { const me = st.me; st.me = x.as; out += gitPlay(st, x.run); st.me = me; }
  }
  return out;
}
/* The state at the beginning of a lab or an exercise. Its commits were made on the days before today */
function gitStartOf(b) {
  const st = gitNew(b.files);
  if (b.dir) st.dir = b.dir;
  st.clock = Math.floor(Date.now() / 1000) - 86400 * 3;
  st.past = true;
  gitPlay(st, b.setup);
  st.past = false; st.did = {};
  return st;
}
