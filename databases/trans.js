/* Transactions, to touch: schedules and their graph, locks, versions, and the log with recovery.
   Everything here is a simulation in JavaScript: SQLite lets only one transaction write at a time, so it
   cannot show most of this. Used by chapters 134 to 137 of Level 7.

   The texts:
     schedlab   r1(A) w2(A) c1 a2                       read, write, commit, abort
     locklab    the same; the order is the order in which the requests arrive
     mvcclab    x = 100, y = 50                         the rows at the beginning
                1 a = read x                            transaction 1 reads x into its variable a
                1 a = read x for update                 the same, and locks the row
                1 n = count                             the number of rows it can see
                1 write x a - 50                        a and b are its variables, x is the row itself
                1 write x 0 if a + b > 1
                1 commit   1 abort
     loglab     A = 100, B = 50
                1 write A 70   1 commit   1 abort
                flush A   checkpoint   crash

   Blocks for the chapters:
     { type: 'schedlab' | 'locklab' | 'mvcclab' | 'loglab', title, text, level, examples: [[name, text, level]] }
     { type: 'shadowlab', title }                       shadow paging in steps; the power can be cut at each one
     { type: 'exercise', lang: 'tx', mode: 'sched' | 'lock' | 'mvcc' | 'log', id, kind, title, task, text, solution,
       hint, explain, level, keep, must: [[(result) => boolean, message]] }
         keep: every transaction must still do the same things in the same order as in `text`
   level: for locklab a policy of LK_POLICY, for mvcclab a level of MV_LEVELS, for loglab 'wal' or 'nowal'. */

const txT = (t) => `T<sub>${t}</sub>`;
const txOp = (o) => `${o.k}${o.t}${o.x ? `(${o.x})` : ''}`;
const txNames = (list) => [...new Set(list)].sort((a, b) => a - b);

/* A cycle in a graph, as a list of nodes, or null. edges: [[from, to]] */
function txCycle(nodes, edges) {
  const seen = new Map();
  const go = (n, path) => {
    if (path.includes(n)) return path.slice(path.indexOf(n));
    if (seen.has(n)) return null;
    for (const [a, b] of edges) if (a === n) { const c = go(b, [...path, n]); if (c) return c; }
    seen.set(n, true);
    return null;
  };
  for (const n of nodes) { const c = go(n, []); if (c) return c; }
  return null;
}
function txOrder(nodes, edges) {
  const left = [...nodes], out = [];
  while (left.length) {
    const i = left.findIndex((n) => !edges.some(([a, b]) => b === n && left.includes(a)));
    if (i < 0) return null;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
function txPerms(list) { return list.length < 2 ? [list] : list.flatMap((x, i) => txPerms([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p])); }

/* ---------- Schedules ---------- */
function scParse(text) {
  const ops = [], ended = new Set();
  for (const w of text.replace(/--[^\n]*/g, '').replace(/\)\s*(?=\w)/g, ') ').split(/[\s,;]+/).filter(Boolean)) {
    const m = w.match(/^(?:([rw])(\d)\((\w+)\)|([ca])(\d))$/i);
    if (!m) raFail(`I cannot read ${fdCode(w)}. Write for example <code>r1(A) w2(A) c1 a2</code>.`);
    const o = m[1] ? { k: m[1].toLowerCase(), t: +m[2], x: m[3] } : { k: m[4].toLowerCase(), t: +m[5] };
    if (ended.has(o.t)) raFail(`T${o.t} has ended already, so ${fdCode(w)} cannot come after it.`);
    if (!o.x) ended.add(o.t);
    ops.push(o);
  }
  if (!ops.length) raFail('Write a schedule, for example <code>r1(A) w1(A) c1</code>.');
  if (ops.length > 40) raFail('At most 40 steps, please.');
  return ops;
}
/* From which write does each read get its value? Rolled back writes do not count after the abort. */
function scReads(ops) {
  const out = [];
  ops.forEach((o, i) => {
    if (o.k !== 'r') return;
    let from = null;
    for (let j = i - 1; j >= 0; j--) {
      const p = ops[j];
      if (p.k !== 'w' || p.x !== o.x) continue;
      if (ops.slice(j, i).some((q) => q.k === 'a' && q.t === p.t)) continue;
      from = p; break;
    }
    out.push({ at: i, o, from });
  });
  return out;
}
function scView(ops) {
  const r = scReads(ops).map(({ o, from }) => { const nth = (p) => ops.filter((q) => q.t === p.t && q.x === p.x && q.k === p.k).indexOf(p); return `${o.t}${o.x}${nth(o)}<${from ? `${from.t}.${nth(from)}` : 0}`; }).sort().join('|');
  const last = {}; ops.forEach((o) => { if (o.k === 'w') last[o.x] = o.t; });
  return `${r}#${Object.keys(last).sort().map((x) => x + last[x]).join()}`;
}
function scCheck(ops) {
  const all = txNames(ops.map((o) => o.t)), dead = all.filter((t) => ops.some((o) => o.k === 'a' && o.t === t)), live = all.filter((t) => !dead.includes(t));
  const S = ops.filter((o) => live.includes(o.t)), conflicts = [], edges = [];
  S.forEach((a, i) => S.slice(i + 1).forEach((b) => {
    if (a.t === b.t || !a.x || a.x !== b.x || (a.k === 'r' && b.k === 'r')) return;
    conflicts.push([a, b]);
    if (!edges.some((e) => e[0] === a.t && e[1] === b.t)) edges.push([a.t, b.t]);
  }));
  const cycle = txCycle(live, edges), order = cycle ? null : txOrder(live, edges);
  let view = order;
  if (cycle && live.length <= 5) { const v = scView(S); view = txPerms(live).find((p) => scView(p.flatMap((t) => S.filter((o) => o.t === t))) === v) || null; }
  const end = (t, k) => ops.findIndex((o) => o.t === t && (k ? o.k === k : 'ca'.includes(o.k)));
  const foreign = scReads(ops).filter((r) => r.from && r.from.t !== r.o.t);
  const bad = foreign.find(({ o, from }) => { const c = end(o.t, 'c'), d = end(from.t, 'c'); return c >= 0 && (d < 0 || d > c); });
  const dirty = foreign.find(({ at, from }) => { const d = end(from.t, 'c'); return d < 0 || d > at; });
  let loose = null;
  ops.forEach((a, i) => { if (a.k === 'w' && !loose) { const j = ops.findIndex((b, n) => n > i && b.x === a.x && b.t !== a.t), e = end(a.t); if (j >= 0 && (e < 0 || e > j)) loose = [a, ops[j]]; } });
  return { ops, all, dead, live, conflicts, edges, cycle, order, view, serial: ops.every((o, i) => !i || ops[i - 1].t === o.t || !ops.slice(i).some((p) => p.t === ops[i - 1].t)), serialisable: !cycle, recoverable: !bad, bad, cascadeless: !dirty, dirty, strict: !loose, loose };
}
const scGrid = (rows, all) => `<div class="table-scroll" tabindex="0" role="region" aria-label="The schedule, from top to bottom"><table class="fd-chase tx-grid"><thead><tr><th scope="col">time</th>${all.map((t) => `<th scope="col">${txT(t)}</th>`).join('')}</tr></thead><tbody>${rows.map((o, i) => `<tr><th scope="row">${i + 1}</th>${all.map((t) => `<td${o.t === t ? ` class="tx-${o.k}"` : ''}>${o.t === t ? { r: `read ${esc(o.x)}`, w: `write ${esc(o.x)}`, c: 'commit', a: 'abort' }[o.k] : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const txWay = (list) => list.map(txT).join(' → ');
function scOut(text) {
  const r = scCheck(scParse(text)), li = (ok, name, why) => `<li><span class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'}</span><span><b>${name}</b> ${why}</span></li>`, op = (o) => fdCode(txOp(o));
  return `${scGrid(r.ops, r.all)}
    <section class="fd-part"><h4>Precedence graph</h4>${r.edges.length ? `<ul class="fd-list">${r.edges.map(([a, b]) => { const c = r.conflicts.filter((x) => x[0].t === a && x[1].t === b); return `<li${r.cycle && r.cycle.some((n, i) => n === a && r.cycle[(i + 1) % r.cycle.length] === b) ? ' class="tx-cyc"' : ''}>${txT(a)} → ${txT(b)}, because of ${c.slice(0, 3).map((x) => `${op(x[0])} before ${op(x[1])}`).join(', ')}${c.length > 3 ? ' and others' : ''}</li>`; }).join('')}</ul>` : '<p>There is no conflict, so there is no arrow.</p>'}${r.dead.length ? `<p>${r.dead.map(txT).join(', ')} was rolled back, so it does not count here.</p>` : ''}</section>
    <ul class="results tx-res">${li(r.serialisable, 'Conflict serialisable.', r.cycle ? `No: there is a cycle ${txWay([...r.cycle, r.cycle[0]])}.${r.view ? ` But it is view serialisable: it does the same as ${txWay(r.view)}.` : ''}` : `It does the same as ${r.order.length ? txWay(r.order) : 'nothing'}, one after the other.`)}
      ${li(r.recoverable, 'Recoverable.', r.bad ? `No: ${txT(r.bad.o.t)} reads ${esc(r.bad.o.x)} from ${txT(r.bad.from.t)} and commits, although ${txT(r.bad.from.t)} has not committed before.` : 'Nobody commits before those from whom they have read.')}
      ${li(r.cascadeless, 'No cascading aborts.', r.dirty ? `No: ${txT(r.dirty.o.t)} reads ${esc(r.dirty.o.x)} while ${txT(r.dirty.from.t)} could still be rolled back.` : 'Everybody reads only what is committed.')}
      ${li(r.strict, 'Strict.', r.loose ? `No: ${op(r.loose[1])} comes after ${op(r.loose[0])}, and ${txT(r.loose[0].t)} is not finished yet.` : 'Nobody touches a value before its writer has finished.')}</ul>`;
}

/* ---------- The same time for everybody: one lane per transaction, from top to bottom ----------
   steps: [{ o, kind, held: [[object, transaction, 'S' or 'X']], waits: [transactions] }]
   say(step): [text, small text, 'commit' or 'rollback' if the transaction ends here] */
function txLanes(steps, legend, say) {
  const all = txNames(steps.map((s) => s.o.t)), says = steps.map(say);
  const from = (t) => steps.findIndex((s) => s.o.t === t), end = (t) => { const i = steps.findIndex((s, n) => s.o.t === t && says[n][2]); return i < 0 ? Infinity : i; };
  const things = (t) => [...new Set(steps.flatMap((s) => s.held.filter((h) => h[1] === t).map((h) => h[0])))].sort();
  const lane = (t) => {
    const a = from(t), z = end(t), mine = things(t), mode = (i, x) => { const h = steps[i] && i < z && steps[i].held.find((l) => l[0] === x && l[1] === t); return h ? h[2] : ''; };
    return steps.map((s, i) => {
      const live = i >= a && i <= z, wait = live && s.waits.includes(t), [text, small, last] = s.o.t === t ? says[i] : [];
      const rails = live ? mine.map((x) => { const m = mode(i, x), first = m && m !== mode(i - 1, x); return `<i class="${m ? `ln-${m}${first ? ' ln-first' : ''}${mode(i + 1, x) === m ? '' : ' ln-last'}` : ''}${x.length > 2 ? ' ln-long' : ''}">${first ? esc(x) : ''}</i>`; }).join('') : '';
      return `<div class="ln-c${live ? ' ln-live' : ''}${wait ? ' ln-wait' : ''}${i === a ? ' ln-from' : ''}${i === z ? ' ln-to' : ''}">${rails}<span>${text ? (last ? `<b class="ln-end ln-${last}">${text}</b>` : s.kind === 'skip' ? `<s>${esc(text)}</s>` : `<b>${esc(text)}</b>`) : ''}${small ? `<small>${esc(small)}</small>` : ''}</span></div>`;
    });
  };
  const lanes = all.map(lane), wide = Math.max(...all.map((t) => things(t).length));
  return `<div class="table-scroll ln-box" tabindex="0" role="region" aria-label="Time diagram, one lane for each transaction"><div class="ln" role="img" aria-label="Time diagram. The table under it says the same in words." style="grid-template-columns: 1.6rem repeat(${all.length}, minmax(${6.1 + wide * 1.1}rem, 1fr))">
      <div class="ln-h">time</div>${all.map((t) => `<div class="ln-h">${txT(t)}</div>`).join('')}${steps.map((s, i) => `<div class="ln-n">${i + 1}</div>${lanes.map((l) => l[i]).join('')}`).join('')}</div></div>
    <p class="ln-key">${legend.map(([c, text]) => `<span><i class="${c}"></i>${text}</span>`).join('')}</p>`;
}

/* ---------- Strict two-phase locking ---------- */
const LK_POLICY = {
  detect: ['Look for cycles', 'Whoever cannot get a lock waits. If the waiting makes a circle, the youngest transaction in it is rolled back.'],
  die: ['Wait-die', 'An older transaction may wait for a younger one. A younger one may not wait for an older one, and is rolled back at once.'],
  wound: ['Wound-wait', 'An older transaction does not wait for a younger one, but rolls it back. A younger one waits.'],
};
function lkRun(ops, policy = 'detect') {
  const age = txNames(ops.map((o) => o.t)).sort((a, b) => ops.findIndex((o) => o.t === a) - ops.findIndex((o) => o.t === b));
  const older = (a, b) => age.indexOf(a) < age.indexOf(b);
  const locks = new Map(), queue = [], pending = new Map(age.map((t) => [t, []])), dead = new Set(), done = [], steps = [], deadlocks = [];
  let waited = false;
  const held = () => [...locks].filter(([, h]) => h.size).map(([x, h]) => `${x}: ${[...h].map(([t, m]) => `${m}${t}`).join(' ')}`);
  const log = (o, kind, note, short) => steps.push({ o, kind, note, short, locks: held(), held: [...locks].flatMap(([x, h]) => [...h].map(([t, m]) => [x, t, m])), waits: queue.map((q) => q.t) });
  const mode = (o) => (o.k === 'w' ? 'X' : 'S');
  const blockers = (o, before = queue.length) => {
    const h = locks.get(o.x) || new Map(), up = h.has(o.t), out = [...h].filter(([t, m]) => t !== o.t && (m === 'X' || o.k === 'w')).map(([t]) => t);
    if (!up) queue.slice(0, before).forEach((q) => { if (q.t !== o.t && q.x === o.x && (q.k === 'w' || o.k === 'w')) out.push(q.t); });
    return [...new Set(out)];
  };
  const waitsFor = () => queue.flatMap((q, i) => blockers(q, i).map((t) => [q.t, t]));
  const free = (t) => { locks.forEach((h) => h.delete(t)); const i = queue.findIndex((q) => q.t === t); if (i >= 0) queue.splice(i, 1); };
  const kill = (t, why, short) => { dead.add(t); free(t); pending.set(t, []); done.push({ k: 'a', t }); log({ k: 'a', t }, 'bad', why, short); };
  const grant = (o, after) => {
    const had = locks.has(o.x) && locks.get(o.x).get(o.t);
    if (!locks.has(o.x)) locks.set(o.x, new Map());
    if (had !== 'X') locks.get(o.x).set(o.t, mode(o));
    done.push(o);
    log(o, 'ok', `${after ? 'The lock is free now. ' : ''}${had === 'X' || (had && o.k === 'r') ? `T${o.t} has the lock already.` : had ? `T${o.t} turns its shared lock on ${o.x} into an exclusive one.` : `T${o.t} gets ${o.k === 'w' ? 'an exclusive' : 'a shared'} lock on ${o.x}.`}`);
  };
  const wake = () => {
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      if (blockers(q, i).length) continue;
      queue.splice(i, 1); grant(q, true);
      const rest = pending.get(q.t); pending.set(q.t, []);
      while (rest.length) { const o = rest.shift(); step(o); if (dead.has(o.t)) break; if (queue.some((x) => x.t === o.t)) { pending.set(o.t, rest); break; } }
      i = -1;
    }
  };
  function step(o) {
    if (dead.has(o.t)) { if (o.k !== 'a') log(o, 'skip', `T${o.t} was rolled back. It would have to begin again.`); return; }
    if (queue.some((q) => q.t === o.t)) { pending.get(o.t).push(o); log(o, 'skip', `T${o.t} is still waiting, so this has to wait, too.`); return; }
    if (!o.x) { done.push(o); free(o.t); log(o, 'ok', `T${o.t} ${o.k === 'c' ? 'commits' : 'is rolled back'} and gives all its locks back.`); wake(); return; }
    let by = blockers(o);
    if (policy === 'wound') { const young = by.filter((t) => older(o.t, t)); if (young.length) { young.forEach((t) => kill(t, `T${o.t} is older and wants ${o.x}. So T${t} is rolled back.`, `T${o.t} is older`)); wake(); by = blockers(o); } }
    if (!by.length) { grant(o); return; }
    if (policy === 'die' && by.some((t) => older(t, o.t))) { kill(o.t, `T${o.t} wants ${o.x}, but T${by.find((t) => older(t, o.t))} is older. So T${o.t} is rolled back.`, `T${by.find((t) => older(t, o.t))} is older`); wake(); return; }
    queue.push(o); waited = true; log(o, 'wait', `T${o.t} must wait for ${by.map((t) => `T${t}`).join(' and ')}.`, `waits for ${by.map((t) => `T${t}`).join(', ')}`);
  }
  /* Until nobody waits in vain: when locks change hands, a new circle or a forbidden wait can appear */
  function settle() {
    for (;;) {
      let v = null, why, short = 'deadlock';
      if (policy === 'detect') {
        const c = txCycle(age, waitsFor());
        if (c) { deadlocks.push(c); v = [...c].sort((a, b) => (older(a, b) ? 1 : -1))[0]; why = `Deadlock: ${[...c, c[0]].map((t) => `T${t}`).join(' waits for ')}. T${v} is the youngest and is rolled back.`; }
      } else {
        const e = waitsFor().find(([a, b]) => (policy === 'wound' ? older(a, b) : older(b, a)));
        if (e) { v = policy === 'wound' ? e[1] : e[0]; why = `T${e[0]} would now wait for T${e[1]}, and T${policy === 'wound' ? e[0] : e[1]} is older. So T${v} is rolled back.`; short = `T${policy === 'wound' ? e[0] : e[1]} is older`; }
      }
      if (!v) return;
      kill(v, why, short); wake();
    }
  }
  ops.forEach((o) => { step(o); settle(); });
  return { ops, done, steps, deadlocks, dead: [...dead], waited, stuck: queue.map((q) => q.t), policy };
}
function lkOut(text, policy) {
  const r = lkRun(scParse(text), policy), all = txNames(r.ops.map((o) => o.t)), open = all.filter((t) => !r.done.some((o) => o.t === t && !o.x));
  const say = ({ o, kind, short }) => (o.x ? [`${o.k === 'r' ? 'read' : 'write'} ${o.x}`, kind === 'skip' && !r.dead.includes(o.t) ? 'later' : short] : kind === 'skip' ? [o.k === 'c' ? 'commit' : 'rollback', r.dead.includes(o.t) ? '' : 'later'] : [o.k === 'c' ? 'COMMIT' : 'ROLLBACK', short, o.k === 'c' ? 'commit' : 'rollback']);
  return `<p>${LK_POLICY[policy][1]}</p>${txLanes(r.steps, [['ln-S', 'has a shared lock (S)'], ['ln-X', 'has an exclusive lock (X)'], ['ln-wait', 'waits']], say)}
    <h4>Step by step</h4><div class="table-scroll" tabindex="0" role="region" aria-label="What happens with each request"><table class="tx-log"><thead><tr><th scope="col">Time</th><th scope="col">Request</th><th scope="col">What happens</th><th scope="col">Locks</th></tr></thead><tbody>${r.steps.map((s, i) => `<tr class="tx-${s.kind}"><th scope="row">${i + 1}</th><td><code>${esc(txOp(s.o))}</code></td><td>${esc(s.note)}</td><td>${s.locks.map(fdCode).join('<br>') || '∅'}</td></tr>`).join('')}</tbody></table></div>
    <p>S1 is a shared lock of ${txT(1)}, X1 an exclusive one.</p>
    ${open.length ? `<p>${open.map(txT).join(', ')} never ${open.length > 1 ? 'end' : 'ends'}, so the locks stay. Add for example ${fdCode(`c${open[0]}`)}.</p>` : ''}
    <section class="fd-part"><h4>What was really done</h4><p class="tx-done">${r.done.map((o) => fdCode(txOp(o))).join(' ')}</p>${(() => { const c = r.done.length ? scCheck(r.done) : null; return c ? `<p>Conflict serialisable: <b>${c.serialisable ? 'yes' : 'no'}</b>${c.order && c.order.length ? `, like ${txWay(c.order)}` : ''}. Strict: <b>${c.strict ? 'yes' : 'no'}</b>.</p>` : ''; })()}</section>`;
}

/* ---------- Versions and isolation levels (close to PostgreSQL) ---------- */
const MV_LEVELS = {
  ru: ['Read uncommitted', 'Everybody sees everything, also what is not committed. (PostgreSQL does not offer this: there it is the same as read committed.)'],
  rc: ['Read committed', 'Each command sees what was committed when the command began.'],
  si: ['Repeatable read (snapshot)', 'Each transaction sees what was committed when its first command began. If somebody has changed a row since then, it may not change it, too.'],
  ser: ['Serializable', 'Like a snapshot. In addition, a transaction may not commit if the result would fit into no order.'],
};
/* A small calculator: numbers, names, + - *, comparisons, and, or */
function mvExpr(text) {
  const tok = text.match(/\d+(?:\.\d+)?|[a-z_]\w*|<=|>=|<>|[-+*()<>=]/gi) || [];
  if (tok.join('') !== text.replace(/\s+/g, '')) raFail(`I cannot calculate ${fdCode(text)}.`);
  let i = 0;
  const atom = () => { const t = tok[i++]; if (t === '(') { const e = or(); if (tok[i++] !== ')') raFail('A bracket is not closed.'); return e; } if (t === '-') { const e = atom(); return (g) => -e(g); } if (/^\d/.test(t || '')) return () => +t; if (/^[a-z_]/i.test(t || '')) return (g) => g(t); return raFail(`I cannot calculate ${fdCode(text)}.`); };
  const chain = (next, table) => () => { let l = next(); while (Object.hasOwn(table, (tok[i] || '').toLowerCase())) { const f = table[tok[i++].toLowerCase()], a = l, b = next(); l = (g) => f(a(g), b(g)); } return l; };
  const mul = chain(atom, { '*': (a, b) => a * b }), add = chain(mul, { '+': (a, b) => a + b, '-': (a, b) => a - b });
  const cmp = chain(add, { '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '=': (a, b) => a === b, '<>': (a, b) => a !== b });
  const and = chain(cmp, { and: (a, b) => a && b }), or = chain(and, { or: (a, b) => a || b });
  const e = or();
  if (i < tok.length) raFail(`I cannot calculate ${fdCode(text)}.`);
  return e;
}
function mvParse(text) {
  const start = {}, ops = [], ended = new Set();
  for (const raw of text.replace(/--[^\n]*/g, '').split('\n')) {
    const s = raw.trim().replace(/\s+/g, ' ');
    if (!s) continue;
    let m = s.match(/^(\d) (.+)$/);
    if (!m) {
      for (const p of s.split(',')) { const k = p.trim().match(/^([a-z_]\w*) = (-?\d+)$/i); if (!k || ops.length) raFail(`I cannot read ${fdCode(s)}. Every line begins with the number of a transaction. Only the first lines give the rows, such as <code>x = 100, y = 50</code>.`); start[k[1]] = +k[2]; }
      continue;
    }
    const t = +m[1], c = m[2], o = { t, text: c };
    if (ended.has(t)) raFail(`T${t} has ended already: ${fdCode(s)}.`);
    if ((m = c.match(/^([a-z_]\w*) = read ([a-z_]\w*)( for update)?$/i))) Object.assign(o, { k: 'read', v: m[1], x: m[2], lock: !!m[3] });
    else if ((m = c.match(/^([a-z_]\w*) = count$/i))) Object.assign(o, { k: 'count', v: m[1] });
    else if ((m = c.match(/^write ([a-z_]\w*) (.+?)(?: if (.+))?$/i))) Object.assign(o, { k: 'write', x: m[1], e: mvExpr(m[2]), when: m[3] ? mvExpr(m[3]) : null });
    else if (/^(commit|abort)$/i.test(c)) { o.k = c.toLowerCase(); ended.add(t); }
    else raFail(`I cannot read ${fdCode(c)}. Write <code>a = read x</code>, <code>n = count</code>, <code>write x a - 50</code>, <code>commit</code> or <code>abort</code>.`);
    ops.push(o);
  }
  if (!ops.length) raFail('Write some lines, for example <code>1 a = read x</code>.');
  if (ops.length > 40) raFail('At most 40 lines, please.');
  return { start, ops };
}
function mvRun({ start, ops }, level = 'rc') {
  let clock = 0;
  const versions = Object.entries(start).map(([x, val]) => ({ x, val, by: 0, at: 0 })), T = new Map(), locks = new Map(), queue = [], steps = [];
  const snap = level === 'si' || level === 'ser';
  const tx = (t) => { if (!T.has(t)) T.set(t, { t, vars: {}, state: 'open', snap: null, end: null, reads: [], counts: [], pending: [] }); return T.get(t); };
  const mine = (v, t) => v.by === t.t && v.at === null;
  const newest = (x) => versions.filter((v) => v.x === x && v.at !== null).at(-1);
  const see = (x, t) => { const c = versions.filter((v) => v.x === x && (mine(v, t) || (level === 'ru' && v.at === null) || (v.at !== null && (!snap || v.at <= t.snap)))); return c.find((v) => mine(v, t)) || (level === 'ru' ? c.filter((v) => v.at === null).at(-1) : null) || c.at(-1); };
  const log = (o, kind, out) => steps.push({ o, kind, out, held: [...locks].map(([x, t]) => [x, t, 'X']), waits: queue.map((q) => q.t) });
  const rows = () => [...new Set(versions.map((v) => v.x))];
  const finish = (t, ok) => {
    const cl = ok ? ++clock : null;
    if (ok) versions.forEach((v) => { if (mine(v, t)) v.at = cl; }); else for (let i = versions.length - 1; i >= 0; i--) if (mine(versions[i], t)) versions.splice(i, 1);
    t.state = ok ? 'committed' : 'rolled back'; t.end = cl;
    /* Committed versions stand in the order of their commits */
    versions.sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity));
    [...locks].forEach(([x, h]) => { if (h === t.t) locks.delete(x); });
    const q = queue.findIndex((o) => o.t === t.t); if (q >= 0) queue.splice(q, 1);
    t.pending = [];
  };
  const wake = () => { for (let i = 0; i < queue.length; i++) { const o = queue[i]; if (locks.has(o.x)) continue; queue.splice(i, 1); const t = tx(o.t), rest = t.pending; t.pending = []; act(o, true); while (rest.length && t.state === 'open') { if (queue.some((q) => q.t === o.t)) { t.pending = rest; break; } act(rest.shift()); } i = -1; } };
  const fail = (o, t, why) => { finish(t, false); t.error = why; log(o, 'bad', `ERROR: ${why}. T${t.t} is rolled back.`); wake(); };
  /* Would t close a cycle among the committed transactions? */
  const cycle = (t) => {
    const C = [...T.values()].filter((u) => u.state === 'committed' || u === t), E = [], has = (u) => C.find((c) => c.t === u);
    const add = (a, b) => { if (a !== b && has(a) && has(b)) E.push([a, b]); };
    const when = (v) => (v.at === null ? Infinity : v.at), writes = versions.filter((v) => v.by && (v.at !== null || v.by === t.t));
    for (const v of writes) for (const w of writes) if (v.x === w.x && when(v) < when(w)) add(v.by, w.by);
    for (const u of C) {
      for (const { x, v } of u.reads) { if (v && v.by) add(v.by, u.t); for (const w of writes) if (w.x === x && w.by !== u.t && (!v || when(w) > when(v))) add(u.t, w.by); }
      for (const seen of u.counts) { for (const w of writes) if (w.first) add(...(seen.includes(w.x) ? [w.by, u.t] : [u.t, w.by])); }
    }
    const c = txCycle([t.t], E); return c && c.includes(t.t) ? c : null;
  };
  function lock(o, t, again) {
    const h = locks.get(o.x);
    if (h !== undefined && h !== t.t) {
      queue.push(o); log(o, 'wait', `waits, because T${h} has changed or locked ${o.x} and is not finished`);
      const c = txCycle([...T.keys()], queue.map((q) => [q.t, locks.get(q.x)]));
      if (c) fail(o, t, 'deadlock detected');
      return false;
    }
    const n = newest(o.x);
    if (snap && n && n.at > t.snap && n.by !== t.t) { fail(o, t, 'could not serialize access due to concurrent update'); return false; }
    locks.set(o.x, t.t);
    return true;
  }
  function act(o, again) {
    const t = tx(o.t);
    if (t.state !== 'open') { log(o, 'skip', `nothing: T${o.t} was rolled back`); return; }
    if (queue.some((q) => q.t === o.t)) { t.pending.push(o); log(o, 'skip', `T${o.t} is still waiting`); return; }
    if (t.snap === null) t.snap = clock;
    if (o.k === 'commit' || o.k === 'abort') {
      const c = o.k === 'commit' && level === 'ser' && cycle(t);
      if (c) return fail(o, t, 'could not serialize access due to read/write dependencies among transactions');
      finish(t, o.k === 'commit'); log(o, 'ok', o.k === 'commit' ? 'committed' : 'rolled back'); return wake();
    }
    if (o.k === 'count') { const s = rows().filter((x) => see(x, t)); t.vars[o.v] = s.length; t.counts.push(s); return log(o, 'ok', `${o.v} = ${s.length}`); }
    if (o.k === 'read') {
      if (o.lock && !lock(o, t, again)) return;
      const v = o.lock ? versions.find((w) => w.x === o.x && mine(w, t)) || newest(o.x) : see(o.x, t);
      if (!v) raFail(`T${o.t} reads ${fdCode(o.x)}, but there is no such row that it can see.`);
      t.vars[o.v] = v.val; if (!mine(v, t)) t.reads.push({ x: o.x, v });
      return log(o, 'ok', `${o.v} = ${v.val}${o.lock ? `, and ${o.x} is locked` : ''}${v.by && v.at === null && v.by !== t.t ? ` (not committed yet: a dirty read)` : ''}`);
    }
    const get = (n) => { if (Object.hasOwn(t.vars, n)) return t.vars[n]; const v = n === o.x ? versions.find((w) => w.x === n && mine(w, t)) || newest(n) : see(n, t); if (!v) raFail(`T${o.t} uses ${fdCode(n)}, but it has not read it into a variable, and there is no such row.`); if (!mine(v, t)) t.reads.push({ x: n, v }); return v.val; };
    if (o.when && !o.when(get)) return log(o, 'ok', 'the condition is false: nothing is written');
    if (!lock(o, t, again)) return;
    const val = o.e(get), old = versions.find((v) => v.x === o.x && mine(v, t));
    if (old) old.val = val; else versions.push({ x: o.x, val, by: t.t, at: null, first: !newest(o.x) });
    log(o, 'ok', `${again ? `goes on: ${o.x}` : o.x} = ${val}`);
  }
  ops.forEach((o) => act(o));
  const final = {}; rows().sort().forEach((x) => { const n = newest(x); if (n) final[x] = n.val; });
  return { steps, versions, T, final, level, waiting: queue.map((q) => q.t), state: (n) => (T.has(n) ? T.get(n).state : null), vars: (n) => (T.has(n) ? T.get(n).vars : {}) };
}
/* Is there an order, one transaction after the other, with the same variables and the same rows at the end? */
function mvSerial(p, r) {
  const good = [...r.T.values()].filter((t) => t.state === 'committed').map((t) => t.t), key = (q) => JSON.stringify([q.final, good.map((t) => Object.entries(q.vars(t)).sort())]);
  if (good.length > 5) return null;
  return txPerms(good).find((order) => { try { return key(mvRun({ start: p.start, ops: order.flatMap((t) => p.ops.filter((o) => o.t === t)) }, 'rc')) === key(r); } catch (e) { return false; } }) || null;
}
function mvOut(text, level) {
  const p = mvParse(text), r = mvRun(p, level), order = mvSerial(p, r), good = [...r.T.values()].filter((t) => t.state === 'committed'), open = [...r.T.values()].filter((t) => t.state === 'open');
  const names = [...new Set(r.versions.map((v) => v.x))].sort();
  const snap = level === 'si' || level === 'ser', first = (s) => r.steps.find((x) => x.o.t === s.o.t) === s;
  const say = (s) => {
    const { o, kind, out } = s, name = { read: `read ${o.x}`, count: 'count', write: `write ${o.x}` }[o.k] || o.k;
    if (kind === 'skip') return [name, r.T.get(o.t).error ? '' : 'later'];
    if (kind === 'bad') return ['ROLLBACK', out.includes('deadlock') ? 'deadlock' : `${name}: error`, 'rollback'];
    if (kind === 'wait') return [name, out.match(/^waits, because (T\d)/) ? `waits for ${out.match(/T\d/)[0]}` : 'waits'];
    if (o.k === 'commit' || o.k === 'abort') return o.k === 'commit' ? ['COMMIT', '', 'commit'] : ['ROLLBACK', '', 'rollback'];
    const note = o.k === 'write' ? (out.startsWith('the condition') ? 'not written' : 'new version') : out.includes('dirty read') ? `${name}: dirty!` : name;
    return [o.k === 'write' ? (note === 'not written' ? name : out.replace('goes on: ', '')) : out.split(/,| \(/)[0], `${note}${snap && first(s) ? ' 📷' : ''}`];
  };
  return `<p>${MV_LEVELS[level][1]}</p>${txLanes(r.steps, [['ln-X', 'has changed or locked this row'], ['ln-wait', 'waits'], ...(snap ? [['ln-cam', 'takes its snapshot']] : [])], say)}
    <h4>Step by step</h4><div class="table-scroll" tabindex="0" role="region" aria-label="What each command does"><table class="tx-log"><thead><tr><th scope="col">Time</th><th scope="col"></th><th scope="col">Command</th><th scope="col">Result</th></tr></thead><tbody>${r.steps.map((s, i) => `<tr class="tx-${s.kind} tx-of${s.o.t}"><th scope="row">${i + 1}</th><td>${txT(s.o.t)}</td><td><code>${esc(s.o.text)}</code></td><td>${esc(s.out)}</td></tr>`).join('')}</tbody></table></div>
    <section class="fd-part"><h4>Versions of the rows</h4><ul class="fd-list">${names.map((x) => `<li><code>${esc(x)}</code>: ${r.versions.filter((v) => v.x === x).map((v) => `<b>${v.val}</b> (${v.by ? `${txT(v.by)}${v.at === null ? ', not committed' : ''}` : 'at the beginning'})`).join(' → ')}</li>`).join('')}</ul></section>
    ${open.length ? `<p>${open.map((t) => txT(t.t)).join(', ')} never ${open.length > 1 ? 'commit' : 'commits'}.</p>` : good.length ? `<ul class="results tx-res"><li><span class="${order ? 'ok' : 'bad'}">${order ? '✓' : '✗'}</span><span>${order ? `The same as ${txWay(order)}, one after the other.` : '<b>An anomaly.</b> There is no order of these transactions, one after the other, that gives these results.'}</span></li></ul>` : ''}`;
}

/* ---------- The log, a crash, and recovery (a small ARIES) ---------- */
const LOG_MODES = {
  wal: ['Log first', 'Before a page goes to the disk, its log records go there. That is the rule of the write-ahead log.'],
  nowal: ['Pages without the log', 'Wrong on purpose: pages go to the disk, and nobody takes care that their log records are there first.'],
};
function rcParse(text) {
  const start = {}, ops = [];
  for (const raw of text.replace(/--[^\n]*/g, '').split('\n')) {
    const s = raw.trim().replace(/\s+/g, ' ');
    if (!s) continue;
    let m;
    if ((m = s.match(/^(\d) write (\w+) (-?\d+)$/i))) ops.push({ k: 'write', t: +m[1], x: m[2], v: +m[3], text: s });
    else if ((m = s.match(/^(\d) (commit|abort)$/i))) ops.push({ k: m[2].toLowerCase(), t: +m[1], text: s });
    else if ((m = s.match(/^flush (\w+)$/i))) ops.push({ k: 'flush', x: m[1], text: s });
    else if (/^(checkpoint|crash)$/i.test(s)) ops.push({ k: s.toLowerCase(), text: s });
    else for (const p of s.split(',')) { const k = p.trim().match(/^([a-z]\w*) = (-?\d+)$/i); if (!k || ops.length) raFail(`I cannot read ${fdCode(s)}. I know <code>1 write A 70</code>, <code>1 commit</code>, <code>1 abort</code>, <code>flush A</code>, <code>checkpoint</code> and <code>crash</code>.`); start[k[1]] = +k[2]; }
    if (ops.length && ops.at(-1).k === 'crash') break;
  }
  if (!ops.length) raFail('Write what happens, for example <code>1 write A 70</code>.');
  return { start, ops };
}
function rcRun({ start, ops }, wal = true) {
  const disk = Object.fromEntries(Object.entries(start).map(([x, v]) => [x, { v, lsn: 0 }])), mem = {}, log = [], busy = {}, ended = new Set();
  let safe = 0;
  const page = (x) => { if (!disk[x]) raFail(`There is no page ${fdCode(x)}. Give it a value in the first line.`); return mem[x] || (mem[x] = { ...disk[x], rec: null }); };
  const last = {}, put = (r) => { r.lsn = log.length + 1; if (r.t) { r.prev = last[r.t] || 0; last[r.t] = r.lsn; } log.push(r); return r; };
  const write = (r) => { const p = page(r.x); put(r); p.v = r.to; p.lsn = r.lsn; if (p.rec === null) p.rec = r.lsn; };
  const active = () => Object.keys(last).map(Number).filter((t) => !ended.has(t));
  for (const o of ops) {
    if (o.t && ended.has(o.t)) raFail(`T${o.t} has ended already: ${fdCode(o.text)}.`);
    if (o.k === 'write') { if (busy[o.x] && busy[o.x] !== o.t) raFail(`T${o.t} cannot write ${fdCode(o.x)}: T${busy[o.x]} has an exclusive lock on it until it ends.`); busy[o.x] = o.t; write({ k: 'update', t: o.t, x: o.x, from: page(o.x).v, to: o.v }); }
    else if (o.k === 'commit') { put({ k: 'commit', t: o.t }); safe = log.length; ended.add(o.t); }
    else if (o.k === 'abort') { for (const r of log.filter((l) => l.t === o.t && l.k === 'update').reverse()) write({ k: 'clr', t: o.t, x: r.x, from: r.to, to: r.from, of: r.lsn, next: r.prev }); put({ k: 'end', t: o.t }); ended.add(o.t); }
    else if (o.k === 'flush') { const p = page(o.x); if (wal) safe = Math.max(safe, p.lsn); disk[o.x] = { v: p.v, lsn: p.lsn }; p.rec = null; }
    else if (o.k === 'checkpoint') { put({ k: 'checkpoint', att: active().map((t) => [t, last[t]]), dpt: Object.entries(mem).filter(([, p]) => p.rec !== null).map(([x, p]) => [x, p.rec]) }); safe = log.length; }
    if (o.t && ended.has(o.t)) Object.keys(busy).forEach((x) => { if (busy[x] === o.t) delete busy[x]; });
  }
  /* The crash: memory and the end of the log are gone */
  const kept = log.filter((r) => r.lsn <= safe), before = Object.fromEntries(Object.entries(disk).map(([x, p]) => [x, { ...p }])), notes = { analysis: [], redo: [], undo: [] };
  const cp = kept.filter((r) => r.k === 'checkpoint').at(-1), att = new Map(cp ? cp.att : []), dpt = new Map(cp ? cp.dpt : []);
  for (const r of kept.filter((l) => l.lsn > (cp ? cp.lsn : 0))) {
    if (r.t) { if (r.k === 'commit' || r.k === 'end') att.delete(r.t); else att.set(r.t, r.lsn); }
    if (r.x && !dpt.has(r.x)) dpt.set(r.x, r.lsn);
  }
  const losers = [...att.keys()].sort((a, b) => a - b), winners = txNames(kept.filter((r) => r.k === 'commit').map((r) => r.t));
  notes.analysis.push(cp ? `The last checkpoint is LSN ${cp.lsn}. Read the log from there.` : 'There is no checkpoint. Read the log from the beginning.', losers.length ? `Not finished at the crash: ${losers.map((t) => `T${t}`).join(', ')}.` : 'Every transaction in the log is finished.', dpt.size ? `Pages that may be old on the disk: ${[...dpt].map(([x, l]) => `${x} (since LSN ${l})`).join(', ')}.` : 'All pages on the disk are up to date.');
  const from = dpt.size ? Math.min(...dpt.values()) : Infinity;
  for (const r of kept.filter((l) => l.x && l.lsn >= from)) {
    if (!dpt.has(r.x) || r.lsn < dpt.get(r.x)) notes.redo.push(`LSN ${r.lsn}: page ${r.x} was written after this. Skip.`);
    else if (disk[r.x].lsn >= r.lsn) notes.redo.push(`LSN ${r.lsn}: page ${r.x} on the disk has LSN ${disk[r.x].lsn}, so it knows this already. Skip.`);
    else { disk[r.x] = { v: r.to, lsn: r.lsn }; notes.redo.push(`LSN ${r.lsn}: do it again, ${r.x} = ${r.to}.`); }
  }
  if (!notes.redo.length) notes.redo.push('Nothing to do again.');
  const todo = new Map(att), out = [...kept]; let n = log.length;
  while (todo.size) {
    const [t, l] = [...todo].sort((a, b) => b[1] - a[1])[0], r = kept[l - 1];
    if (r.k === 'update') { disk[r.x] = { v: r.from, lsn: ++n }; out.push({ k: 'clr', t, x: r.x, from: r.to, to: r.from, of: r.lsn, next: r.prev, lsn: n }); notes.undo.push(`LSN ${r.lsn} of T${t}: take it back, ${r.x} = ${r.from}. Write this into the log, too.`); }
    else if (r.k === 'clr') notes.undo.push(`LSN ${r.lsn} of T${t} took back LSN ${r.of} already. Go on with LSN ${r.next || 'nothing'}.`);
    const next = r.k === 'clr' ? r.next : r.prev;
    if (next) todo.set(t, next); else { todo.delete(t); out.push({ k: 'end', t, lsn: ++n }); notes.undo.push(`T${t} is gone completely.`); }
  }
  if (!notes.undo.length) notes.undo.push('Nothing to take back.');
  const should = { ...start }; for (const r of log) if (r.k === 'update' && log.some((c) => c.k === 'commit' && c.t === r.t)) should[r.x] = r.to;
  const now = Object.fromEntries(Object.entries(disk).map(([x, p]) => [x, p.v]));
  return { log, kept, lost: log.length - kept.length, before, notes, winners, losers, now, should, right: Object.keys(should).every((x) => should[x] === now[x]), after: out };
}
const rcRec = (r) => ({ update: () => `T${r.t} changes ${r.x}: ${r.from} → ${r.to}`, clr: () => `T${r.t} takes back LSN ${r.of}: ${r.x} = ${r.to}`, commit: () => `T${r.t} commits`, end: () => `T${r.t} is rolled back completely`, checkpoint: () => `checkpoint. Active: ${r.att.map(([t]) => `T${t}`).join(', ') || 'nobody'}. Dirty: ${r.dpt.map(([x, l]) => `${x} since ${l}`).join(', ') || 'nothing'}` })[r.k]();
function rcOut(text, mode) {
  const r = rcRun(rcParse(text), mode !== 'nowal'), list = (a) => `<ul class="fd-list">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<p>${LOG_MODES[mode][1]}</p><section class="fd-part"><h4>The moment of the crash</h4>
    <div class="table-scroll" tabindex="0" role="region" aria-label="The log"><table class="tx-log"><thead><tr><th scope="col">LSN</th><th scope="col">Log record</th><th scope="col">On the disk?</th></tr></thead><tbody>${r.log.map((l) => { const ok = l.lsn <= r.kept.length; return `<tr class="tx-${ok ? 'ok' : 'skip'}"><th scope="row">${l.lsn}</th><td>${esc(rcRec(l))}</td><td>${ok ? 'yes' : 'lost'}</td></tr>`; }).join('')}</tbody></table></div>
    <p>Pages on the disk: ${Object.entries(r.before).map(([x, p]) => `<code>${esc(x)} = ${p.v}</code> (LSN ${p.lsn})`).join(', ')}. Memory is empty.</p></section>
    <section class="fd-part"><h4>1 · Analysis</h4>${list(r.notes.analysis)}</section><section class="fd-part"><h4>2 · Redo</h4>${list(r.notes.redo)}</section><section class="fd-part"><h4>3 · Undo</h4>${list(r.notes.undo)}</section>
    <ul class="results tx-res">${Object.keys(r.should).map((x) => { const ok = r.now[x] === r.should[x]; return `<li><span class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'}</span><span><code>${esc(x)} = ${r.now[x]}</code>${ok ? '' : ` It should be <b>${r.should[x]}</b>.`}</span></li>`; }).join('')}</ul>${r.right ? '<p>Exactly the committed transactions are there.</p>' : '<p><b>The database is damaged.</b> A page reached the disk before its log records, so recovery knows nothing about it.</p>'}`;
}

/* ---------- Blocks ---------- */
const TX = {
  sched: { icon: '🔀', label: 'Schedule', go: 'Check the schedule', parse: scParse, run: (t) => scCheck(scParse(t)), out: scOut },
  lock: { icon: '🔒', label: 'Requests, in this order', go: 'Give out the locks', parse: scParse, levels: LK_POLICY, first: 'detect', run: (t, l) => lkRun(scParse(t), l), out: lkOut },
  mvcc: { icon: '🕰️', label: 'Commands, in this order', go: 'Run', parse: (t) => mvParse(t).ops, levels: MV_LEVELS, first: 'rc', run: (t, l) => { const p = mvParse(t), r = mvRun(p, l); r.serial = mvSerial(p, r); return r; }, out: mvOut },
  log: { icon: '💥', label: 'What happens', go: 'Crash and recover', parse: (t) => rcParse(t).ops, levels: LOG_MODES, first: 'wal', run: (t, l) => rcRun(rcParse(t), l !== 'nowal'), out: rcOut },
};
const txFail = (e) => { if (!e.say) console.warn(e); return `<div class="sq-err"><b>This does not work yet</b><span>${e.say || esc(e.message)}</span></div>`; };
function mountTxLab(el, b) {
  const X = TX[b.type.replace('lab', '')];
  let level = b.level || X.first;
  el.innerHTML = `<div class="cw-head"><span class="hd-title">${X.icon} ${esc(b.title)} <small>(simulation)</small></span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="sq-in fd-in"></div>${X.levels ? `<div class="fd-chips tx-levels" role="group" aria-label="How it is done">${Object.entries(X.levels).map(([k, v]) => `<button type="button" class="small-btn" data-l="${k}">${v[0]}</button>`).join('')}</div>` : ''}
    <div class="cw-bar"><button type="button" class="btn tx-run">${X.go}</button></div><div class="ra-out fd-out" aria-live="polite"></div>`;
  const out = $('.fd-out', el), chips = [...el.querySelectorAll('[data-l]')];
  const paint = () => chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.l === level)));
  const run = () => { try { out.innerHTML = X.out(ed.get(), level); } catch (e) { out.innerHTML = txFail(e); } };
  const ed = sqlEditor($('.fd-in', el), X.label, run);
  $('textarea', el).classList.add('ra-edit');
  ed.set(b.text); paint();
  chips.forEach((c) => c.addEventListener('click', () => { level = c.dataset.l; paint(); run(); }));
  $('.tx-run', el).addEventListener('click', run);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { const [, text, l] = b.examples[+x.dataset.ex]; ed.set(text); if (l) { level = l; paint(); } run(); }));
}
function checkTx(b, text) {
  const X = TX[b.mode], say = (o) => (o.text || txOp(o)).toLowerCase();
  let r, ops;
  try { ops = X.parse(text); r = X.run(text, b.level || X.first); } catch (e) { if (!e.say) throw e; return [{ ok: false, msg: `I can read it. Now: ${e.say}` }]; }
  const list = [];
  if (b.keep) { const was = X.parse(b.text), per = (l) => txNames(l.map((o) => o.t || 0)).map((t) => l.filter((o) => (o.t || 0) === t).map(say).join(' ')).join('|'); list.push({ ok: per(was) === per(ops), msg: 'Each transaction still does the same things in the same order.' }); }
  return [...list, ...b.must.map(([f, msg]) => ({ ok: !!f(r), msg }))];
}
function mountTxExercise(el, b) {
  mountFdExercise(el, { ...b, ask: 'design', label: TX[b.mode].label, check: checkTx, show: (t) => { try { return `<details class="fd-more tx-show"><summary>What happens in your answer</summary><div class="fd-out">${TX[b.mode].out(t, b.level || TX[b.mode].first)}</div></details>`; } catch (e) { return ''; } } });
}

/* ---------- Shadow paging: the changes go to free places, and one pointer decides ----------
   d: the places on the disk [page, value]; t: the two page tables (page -> place); p: the table that counts */
const SH_START = () => ({ d: [['A', 100], ['B', 50], ['C', 10], null, null, null], t: [{ A: 1, B: 2, C: 3 }, null], p: 0 });
const SH_COPY_A = ['The new A goes to a free place, number 4. The old A is not touched.', (s) => { s.d[3] = ['A', 70]; }];
const SH_COPY_B = ['The new B goes to place 5.', (s) => { s.d[4] = ['B', 80]; }];
const SH_TABLE = ['A new page table is written, next to the old one. C has not changed, so both tables use the same place for it.', (s) => { s.t[1] = { A: 4, B: 5, C: 3 }; }];
const SH_POINT = ['The pointer changes, in one single write. This moment is the commit.', (s) => { s.p = 1; }];
const SH = {
  right: ['Pointer last', [SH_COPY_A, SH_COPY_B, SH_TABLE, SH_POINT, ['Nobody needs the old pages and the old table any more. Their places are free again.', (s) => { s.d[0] = s.d[1] = null; s.t[0] = null; }]]],
  wrong: ['Pointer too early', [SH_TABLE, ['The pointer changes. But places 4 and 5 are still empty!', SH_POINT[1]], SH_COPY_A, SH_COPY_B]],
};
/* What the database finds after a crash: it only follows the pointer */
function shRead(s) { return Object.entries(s.t[s.p]).map(([x, at]) => [x, s.d[at - 1] ? s.d[at - 1][1] : null]); }
function mountShadowLab(el, b) {
  let how = 'right', n = 0, off = false;
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🌓 ${esc(b.title)} <small>(simulation)</small></span></div>
    <div class="fd-chips in-row" role="group" aria-label="The order of the writes">${Object.entries(SH).map(([k, v]) => `<button type="button" class="small-btn" data-k="${k}">${v[0]}</button>`).join('')}</div>
    <div class="in-body"><div class="sh"></div><div class="in-says" aria-live="polite"></div></div>
    <div class="cw-bar"><button type="button" class="btn sh-next">Next step</button><button type="button" class="btn ghost sh-off">⚡ Cut the power</button><button type="button" class="small-btn sh-new">Start again</button></div>`;
  const draw = () => {
    const s = SH_START(), steps = SH[how][1];
    steps.slice(0, n).forEach((x) => x[1](s));
    const used = Object.values(s.t[s.p]), found = shRead(s), lost = found.some((x) => x[1] === null), done = s.p === 1;
    $('.sh', el).innerHTML = `<p class="sh-ptr">Pointer <b>→ table ${s.p + 1}</b></p>
      <div class="sh-tabs">${s.t.map((t, i) => `<div class="sh-tab${i === s.p ? ' sh-on' : ''}"><b>Table ${i + 1}</b>${t ? Object.entries(t).map(([x, at]) => `<span>${x} → ${at}</span>`).join('') : '<span>free</span>'}</div>`).join('')}</div>
      <ol class="sh-disk" aria-label="Places on the disk">${s.d.map((d, i) => `<li class="${used.includes(i + 1) ? 'sh-on' : ''}"><small>${i + 1}</small><b>${d ? `${d[0]} = ${d[1]}` : '–'}</b><small>${used.includes(i + 1) ? (d ? 'in use' : 'empty!') : d ? 'not in use' : 'free'}</small></li>`).join('')}</ol>`;
    const read = found.map(([x, v]) => `${x}&nbsp;=&nbsp;${v === null ? '?' : v}`).join(', ');
    $('.in-says', el).innerHTML = off
      ? `<p><b>⚡ The power fails, and comes back.</b> The database follows the pointer to table ${s.p + 1} and reads: <b>${read}</b>.</p><p>${lost
        ? '✗ The table leads to a place where nothing was written yet. The new state is not complete, and the pointer no longer leads to the old one.'
        : done ? '✓ The transaction is there, completely. Nothing must be done again.'
          : '✓ It is as if the transaction had never begun. Nothing must be taken back.'}${!lost && s.d.filter(Boolean).length > 3 ? ' The places that are not in use can be filled again.' : ''}</p>`
      : `<p>${n ? `<b>Step ${n} of ${steps.length}.</b> ${steps[n - 1][0]}` : 'A transaction wants to move 30 € from A to B. The pointer leads to table 1, and table 1 says where each page lies.'}</p>`;
    el.querySelectorAll('[data-k]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.k === how)));
    $('.sh-next', el).disabled = off || n === steps.length;
    $('.sh-off', el).disabled = off;
  };
  const go = (f) => () => { f(); draw(); };
  el.querySelectorAll('[data-k]').forEach((x) => x.addEventListener('click', go(() => { how = x.dataset.k; n = 0; off = false; })));
  $('.sh-next', el).addEventListener('click', go(() => { n++; }));
  $('.sh-off', el).addEventListener('click', go(() => { off = true; }));
  $('.sh-new', el).addEventListener('click', go(() => { n = 0; off = false; }));
  draw();
}
