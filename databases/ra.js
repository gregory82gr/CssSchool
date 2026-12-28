/* Relational algebra that runs: an expression as text becomes a tree, a result for every node of the tree,
   and the same question in SQL. Used by the chapters about languages and about the optimizer in Level 7.

   The text (every sign also has a word, for keyboards):
     σ price < 40 and hours > 2 (routes)          select, sigma
     π from_port, depart (routes)                 project, pi
     ρ r (routes)    ρ id → route_id (routes)     rename, rho: the relation, or attributes (old → new)
     R × S                                        cross
     R ⨝ S           R ⨝ r.island_id = i.id S     join: natural, or with a condition
     R ⟕ S           R ⟕ … S                      leftjoin
     R ∪ S   R ∩ S   R − S   R ÷ S                union, intersect, minus, divide
     γ island_id; count(*) → n (routes)           group, gamma. Without a semicolon: one group
     cheap := σ price < 40 (routes)               a name for a part, used in the lines below
     -- a comment
   × ⨝ ⟕ ÷ bind more closely than ∩, and ∩ more closely than ∪ and −. Brackets help the reader.

   Blocks for the chapters:
     { type: 'ralab', title, db, setup, text, examples: [[name, text]] }
     { type: 'exercise', lang: 'ra', id, kind, title, db, setup, test, task, text, solution, hint, explain,
       need: [[RegExp, message]] }
   The answer counts as right when it gives the same relation as the solution, on the visible and on the
   hidden data. The order of rows and of attributes does not count. */

const RA_WORDS = { select: 'σ', sigma: 'σ', project: 'π', pi: 'π', rename: 'ρ', rho: 'ρ', group: 'γ', gamma: 'γ', cross: '×', join: '⨝', '⋈': '⨝', leftjoin: '⟕', union: '∪', intersect: '∩', minus: '−', except: '−', divide: '÷', '∧': 'and', '∨': 'or', '¬': 'not', '≤': '<=', '≥': '>=', '≠': '<>', '!=': '<>', '->': '→', '←': ':=' };
const RA_AGG = ['count', 'sum', 'avg', 'min', 'max'];
const raFail = (msg) => { throw Object.assign(new Error('ra'), { say: msg }); };

/* ---------- From text to a tree ---------- */
function raTokens(text) {
  const out = [], re = /\s+|--[^\n]*|('(?:[^']|'')*')|(\d+(?:\.\d+)?)|(:=|->|<=|>=|<>|!=|[σπργ×⨝⋈⟕∪∩−÷∧∨¬≤≥≠→←<>=+*/(),;.[\]-])|([\p{L}_][\p{L}\p{N}_]*)/guy;
  while (re.lastIndex < text.length) {
    const at = re.lastIndex, m = re.exec(text);
    if (!m) raFail(`I do not know the sign <code>${esc([...text.slice(at)][0])}</code>.`);
    if (m[1]) out.push({ k: 'str', v: m[1].slice(1, -1).replace(/''/g, "'") });
    else if (m[2]) out.push({ k: 'num', v: +m[2] });
    else if (m[3]) out.push({ k: 'op', v: RA_WORDS[m[3]] || m[3] });
    else if (m[4]) { const w = m[4].toLowerCase(), op = RA_WORDS[w] || (['and', 'or', 'not', 'is', 'null'].includes(w) ? w : ''); out.push(op ? { k: 'op', v: op, word: m[4] } : { k: 'id', v: m[4] }); }
  }
  return out;
}
function raParse(text) {
  const T = raTokens(text), names = {};
  let i = 0;
  const is = (v) => T[i] && T[i].k === 'op' && T[i].v === v, eat = (v) => is(v) && !!++i;
  const seen = () => (T[i] ? `<code>${esc(T[i].word || T[i].v)}</code>` : 'the end');
  const need = (v) => { if (!eat(v)) raFail(`I expect <code>${esc(v)}</code> here, and find ${seen()}.`); };
  const ident = (what) => { if (!T[i] || T[i].k !== 'id') raFail(`I expect ${what}, and find ${seen()}.`); return T[i++].v; };
  const attr = () => { const a = ident('the name of an attribute'); return eat('.') ? { q: a, n: ident('an attribute after the dot') } : { q: '', n: a }; };

  /* Conditions: or, and, not, comparison, + -, * /, value */
  const bin = (next, ops) => () => { let l = next(); while (T[i] && T[i].k === 'op' && ops.includes(T[i].v)) { const op = T[i++].v; l = { c: 'bin', op, l, r: next() }; } return l; };
  const value = () => {
    if (eat('(')) { const e = cond(); need(')'); return e; }
    if (eat('-')) return { c: 'bin', op: '-', l: { c: 'val', v: 0 }, r: value() };
    if (T[i] && (T[i].k === 'num' || T[i].k === 'str')) return { c: 'val', v: T[i++].v };
    if (eat('null')) return { c: 'val', v: null };
    return { c: 'attr', a: attr() };
  };
  const sum = bin(bin(value, ['*', '/']), ['+', '-', '−']);
  const comp = () => {
    const l = sum();
    if (eat('is')) { const no = eat('not'); need('null'); return { c: 'null', l, no }; }
    if (T[i] && T[i].k === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(T[i].v)) return { c: 'bin', op: T[i++].v, l, r: sum() };
    return l;
  };
  const not = () => (eat('not') ? { c: 'not', l: not() } : comp());
  const and = bin(not, ['and']), cond = bin(and, ['or']);
  const truth = (e) => e.c === 'not' || e.c === 'null' || (e.c === 'bin' && !['+', '-', '−', '*', '/'].includes(e.op));

  const args = (read) => { const box = eat('['), r = read(); if (box) need(']'); return r; };
  const inner = () => { need('('); const e = expr(); need(')'); return e; };
  const term = () => {
    if (eat('(')) { const e = expr(); need(')'); return e; }
    if (eat('σ')) { const c = args(cond); if (!truth(c)) raFail('σ needs a condition that is true or false, such as <code>price &lt; 40</code>.'); return { op: 'σ', cond: c, kids: [inner()] }; }
    if (eat('π')) { const list = args(() => { const l = [attr()]; while (eat(',')) l.push(attr()); return l; }); return { op: 'π', list, kids: [inner()] }; }
    if (eat('ρ')) return { op: 'ρ', ...args(() => { const a = attr(); if (!eat('→')) return { as: a.n }; const map = [[a, ident('the new name')]]; while (eat(',')) { const b = attr(); need('→'); map.push([b, ident('the new name')]); } return { map }; }), kids: [inner()] };
    if (eat('γ')) {
      return { op: 'γ', ...args(() => {
        const by = [], aggs = [];
        const agg = () => { const f = ident('a function such as count').toLowerCase(); if (!RA_AGG.includes(f)) raFail(`I know the functions ${RA_AGG.map((x) => `<code>${x}</code>`).join(', ')}.`); need('('); const a = is('*') ? (i++, null) : attr(); need(')'); if (!a && f !== 'count') raFail('The star works only with <code>count</code>.'); aggs.push({ f, a, as: eat('→') ? ident('a name') : a ? `${f}_${a.n}` : 'count' }); };
        const isAgg = () => T[i] && T[i].k === 'id' && RA_AGG.includes(T[i].v.toLowerCase()) && T[i + 1] && T[i + 1].v === '(' ;
        if (!isAgg()) { by.push(attr()); while (eat(',')) by.push(attr()); need(';'); }
        agg(); while (eat(',')) agg();
        return { by, aggs };
      }), kids: [inner()] };
    }
    if (T[i] && T[i].k === 'id') { const v = T[i++].v; return names[v.toLowerCase()] || { op: 'rel', name: v, kids: [] }; }
    raFail(T[i] ? `I expect a relation here, and find ${seen()}.` : 'Something is missing at the end: a relation, or a bracket.');
  };
  const join = (op, l) => {
    const at = i;
    if (eat('[')) { const c = cond(); need(']'); return { op, cond: c, kids: [l, term()] }; }
    try { const c = cond(); if (truth(c) && T[i]) return { op, cond: c, kids: [l, term()] }; } catch (e) { if (!e.say) throw e; }
    i = at;
    return { op, kids: [l, term()] };
  };
  const product = () => { let l = term(); for (;;) { if (is('⨝') || is('⟕')) l = join(T[i++].v, l); else if (is('×') || is('÷')) l = { op: T[i++].v, kids: [l, term()] }; else return l; } };
  const level = (next, ops) => () => { let l = next(); while (T[i] && T[i].k === 'op' && ops.includes(T[i].v)) { const v = T[i++].v; l = { op: v === '-' ? '−' : v, kids: [l, next()] }; } return l; };
  const expr = level(level(product, ['∩']), ['∪', '−', '-']);

  if (!T.length) raFail('There is no expression yet.');
  while (T[i] && T[i].k === 'id' && T[i + 1] && T[i + 1].k === 'op' && T[i + 1].v === ':=') { const n = T[i].v; i += 2; names[n.toLowerCase()] = { ...expr(), named: n }; if (!T[i]) return names[n.toLowerCase()]; }
  const e = expr();
  if (T[i]) raFail(`The expression could end before ${seen()}. Is an operator or a bracket missing?`);
  return e;
}

/* ---------- The label of a node, and its value ---------- */
const raAttr = (a) => (a.q ? a.q + '.' : '') + a.n;
const RA_RANK = { or: 1, and: 2, '=': 4, '<>': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '−': 5, '*': 6, '/': 6 };
function raCond(e, name = raAttr) {
  const sub = (x, rank, strict) => { const s = raCond(x, name), r = x.c === 'bin' ? RA_RANK[x.op] : x.c === 'null' ? 4 : 9; return r < rank || (strict && r === rank) ? `(${s})` : s; };
  if (e.c === 'val') return e.v === null ? 'NULL' : typeof e.v === 'number' ? String(e.v) : `'${e.v.replace(/'/g, "''")}'`;
  if (e.c === 'attr') return name(e.a);
  if (e.c === 'null') return `${sub(e.l, 5)} IS ${e.no ? 'NOT ' : ''}NULL`;
  if (e.c === 'not') return `NOT ${sub(e.l, 9)}`;
  const op = e.op === '−' ? '-' : e.op.toUpperCase(), r = RA_RANK[e.op];
  return `${sub(e.l, r)} ${op} ${sub(e.r, r, !['and', 'or', '+', '*'].includes(e.op))}`;
}
function raLabel(n) {
  const list = (l) => l.map(raAttr).join(', '), low = (c) => raCond(c).replace(/ (AND|OR|IS|NOT|NULL)\b/g, (m) => m.toLowerCase()).replace(/^NOT /, 'not ');
  if (n.op === 'rel') return n.name;
  if (n.op === 'σ') return `σ <sub>${esc(low(n.cond))}</sub>`;
  if (n.op === 'π') return `π <sub>${esc(list(n.list))}</sub>`;
  if (n.op === 'ρ') return `ρ <sub>${esc(n.as || n.map.map(([a, b]) => `${raAttr(a)} → ${b}`).join(', '))}</sub>`;
  if (n.op === 'γ') return `γ <sub>${esc([list(n.by), n.aggs.map((g) => `${g.f}(${g.a ? raAttr(g.a) : '*'}) → ${g.as}`).join(', ')].filter(Boolean).join('; '))}</sub>`;
  return n.cond ? `${n.op} <sub>${esc(low(n.cond))}</sub>` : n.op;
}
/* The place of an attribute in a relation; the rows are arrays */
function raFind(attrs, a, where) {
  const same = (x, y) => x.toLowerCase() === y.toLowerCase(), hit = attrs.map((x, i) => (same(x.n, a.n) && (!a.q || same(x.q, a.q)) ? i : -1)).filter((i) => i >= 0);
  if (!hit.length) raFail(`${where} finds no attribute <code>${esc(raAttr(a))}</code>. There are: ${attrs.map((x) => `<code>${esc(raAttr(x))}</code>`).join(', ')}.`);
  if (hit.length > 1) raFail(`${where} finds more than one <code>${esc(a.n)}</code>. Write which one: ${hit.map((i) => `<code>${esc(raAttr(attrs[i]))}</code>`).join(' or ')}.`);
  return hit[0];
}
function raTest(e, attrs, where) {
  if (e.c === 'val') return () => e.v;
  if (e.c === 'attr') { const i = raFind(attrs, e.a, where); return (t) => t[i]; }
  if (e.c === 'null') { const f = raTest(e.l, attrs, where); return (t) => (f(t) === null) !== !!e.no; }
  if (e.c === 'not') { const f = raTest(e.l, attrs, where); return (t) => { const v = f(t); return v === null ? null : !v; }; }
  const l = raTest(e.l, attrs, where), r = raTest(e.r, attrs, where);
  /* NULL: the comparison is neither true nor false, but unknown (null) */
  if (e.op === 'and') return (t) => { const a = l(t), b = r(t); return a === false || b === false ? false : a === null || b === null ? null : true; };
  if (e.op === 'or') return (t) => { const a = l(t), b = r(t); return a === true || b === true ? true : a === null || b === null ? null : false; };
  /* As in SQLite: every number is less than every text */
  const cmp = (a, b) => (typeof a !== typeof b ? (typeof a === 'number' ? -1 : 1) : a < b ? -1 : a > b ? 1 : 0);
  const f = { '=': (a, b) => cmp(a, b) === 0, '<>': (a, b) => cmp(a, b) !== 0, '<': (a, b) => cmp(a, b) < 0, '>': (a, b) => cmp(a, b) > 0, '<=': (a, b) => cmp(a, b) <= 0, '>=': (a, b) => cmp(a, b) >= 0, '+': (a, b) => a + b, '-': (a, b) => a - b, '−': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => (b === 0 ? null : Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b) }[e.op];
  return (t) => { const a = l(t), b = r(t); return a === null || b === null ? null : f(a, b); };
}
const raKey = (row) => JSON.stringify(row);
const raSet = (rows) => { const seen = new Set(); return rows.filter((r) => { const k = raKey(r); return !seen.has(k) && seen.add(k); }); };
const RA_MAX = 60000;
/* Fills in out = { attrs, rows } for every node */
function raRun(n, tables) {
  const kids = n.kids.map((k) => raRun(k, tables)), [L, R] = kids, room = (x) => { if (x > RA_MAX) raFail(`This would make ${x} rows. Select earlier, or join with a condition.`); };
  const done = (attrs, rows) => { n.out = { attrs, rows: raSet(rows) }; return n.out; };
  const both = () => {
    const attrs = [...L.attrs, ...R.attrs], twice = attrs.find((a, i) => attrs.some((b, k) => k < i && a.n.toLowerCase() === b.n.toLowerCase() && a.q.toLowerCase() === b.q.toLowerCase()));
    if (twice) raFail(`After ${n.op}, the name <code>${esc(raAttr(twice))}</code> would be there twice. Rename one side first, for example with <code>ρ a (…)</code>.`);
    return attrs;
  };
  if (n.op === 'rel') { const t = tables[n.name.toLowerCase()]; if (!t) raFail(`There is no relation <code>${esc(n.name)}</code>. There are: ${Object.values(tables).map((x) => `<code>${esc(x.name)}</code>`).join(', ')}.`); return done(t.columns.map((c) => ({ q: t.name, n: c })), t.rows); }
  if (n.op === 'σ') { const f = raTest(n.cond, L.attrs, 'σ'); return done(L.attrs, L.rows.filter((t) => f(t) === true)); }
  if (n.op === 'π') { const at = n.list.map((a) => raFind(L.attrs, a, 'π')); return done(at.map((i) => L.attrs[i]), L.rows.map((t) => at.map((i) => t[i]))); }
  if (n.op === 'ρ') {
    if (n.as) return done(L.attrs.map((a) => ({ q: n.as, n: a.n })), L.rows);
    const attrs = L.attrs.map((a) => ({ ...a }));
    n.map.forEach(([a, b]) => { attrs[raFind(L.attrs, a, 'ρ')].n = b; });
    return done(attrs, L.rows);
  }
  if (n.op === 'γ') {
    const by = n.by.map((a) => raFind(L.attrs, a, 'γ')), at = n.aggs.map((g) => (g.a ? raFind(L.attrs, g.a, 'γ') : -1)), groups = new Map();
    if (!by.length) groups.set('[]', []);
    for (const t of L.rows) { const k = raKey(by.map((i) => t[i])); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); }
    const calc = (f, v) => (f === 'count' ? v.length : !v.length ? null : f === 'min' ? v.reduce((a, b) => (b < a ? b : a)) : f === 'max' ? v.reduce((a, b) => (b > a ? b : a)) : v.reduce((a, b) => a + b, 0) / (f === 'avg' ? v.length : 1));
    return done([...by.map((i) => L.attrs[i]), ...n.aggs.map((g) => ({ q: '', n: g.as }))], [...groups].map(([k, ts]) => [...JSON.parse(k), ...n.aggs.map((g, i) => calc(g.f, at[i] < 0 ? ts : ts.map((t) => t[at[i]]).filter((v) => v !== null)))]));
  }
  if (n.op === '×') { room(L.rows.length * R.rows.length); return done(both(), L.rows.flatMap((a) => R.rows.map((b) => [...a, ...b]))); }
  if (n.op === '⨝' || n.op === '⟕') {
    room((L.rows.length * R.rows.length) / 4);
    let attrs, pair, fit, keep = R.attrs.map((_, i) => i);
    if (n.cond) { attrs = both(); const f = raTest(n.cond, attrs, n.op); fit = (a, b) => f([...a, ...b]) === true; } else {
      const same = L.attrs.map((a, i) => [i, R.attrs.findIndex((b) => b.n.toLowerCase() === a.n.toLowerCase())]).filter((x) => x[1] >= 0);
      n.same = same.map(([i]) => L.attrs[i].n);
      keep = keep.filter((i) => !same.some((x) => x[1] === i));
      attrs = [...L.attrs.map((a, i) => (same.some((x) => x[0] === i) ? { q: '', n: a.n } : a)), ...keep.map((i) => R.attrs[i])];
      fit = (a, b) => same.every(([i, k]) => a[i] !== null && a[i] === b[k]);
    }
    pair = (a, b) => [...a, ...keep.map((i) => (b ? b[i] : null))];
    return done(attrs, L.rows.flatMap((a) => { const hits = R.rows.filter((b) => fit(a, b)); return hits.length || n.op === '⨝' ? hits.map((b) => pair(a, b)) : [pair(a, null)]; }));
  }
  if (n.op === '÷') {
    const at = R.attrs.map((a) => raFind(L.attrs, { q: '', n: a.n }, '÷')), rest = L.attrs.map((_, i) => i).filter((i) => !at.includes(i)), have = new Set(L.rows.map((t) => raKey([rest.map((i) => t[i]), at.map((i) => t[i])])));
    if (!rest.length) raFail('For R ÷ S, R needs at least one attribute that S does not have. That is the answer.');
    return done(rest.map((i) => L.attrs[i]), L.rows.map((t) => rest.map((i) => t[i])).filter((t) => R.rows.every((s) => have.has(raKey([t, s])))));
  }
  if (L.attrs.length !== R.attrs.length) raFail(`${n.op} needs two relations with the same attributes. Here one has ${L.attrs.length}, and the other has ${R.attrs.length}.`);
  const inR = new Set(R.rows.map(raKey));
  return done(L.attrs, n.op === '∪' ? [...L.rows, ...R.rows] : L.rows.filter((t) => inR.has(raKey(t)) === (n.op === '∩')));
}

/* ---------- The same question in SQL ---------- */
function raSql(tree) {
  let count = 0;
  const pad = (s) => s.replace(/^/gm, '  ');
  const ref = (b, a) => (b.src.length > 1 || b.outer ? `${a.t}.${a.c}` : a.c);
  const find = (b, a) => b.attrs[raFind(b.attrs, a, 'SQL')];
  const expr = (b, a) => a.e || ref(b, a);
  const show = (b) => {
    if (b.text) return b.text;
    const cols = b.attrs.map((a) => { const e = expr(b, a); return a.e || a.c !== a.n ? `${e} AS ${a.n}` : e; }), all = b.open && b.attrs.length === b.width && b.attrs.every((a) => a.c === a.n && !a.e);
    const lines = [`SELECT ${b.distinct ? 'DISTINCT ' : ''}${all ? '*' : cols.join(', ')}`];
    b.src.forEach((s, i) => lines.push(`${i ? s.how || 'CROSS JOIN' : 'FROM'} ${s.text}${s.on ? ` ON ${s.on.map((f) => f(b)).join(' AND ')}` : ''}`));
    if (b.where.length) lines.push(`WHERE ${b.where.map((f) => f(b)).join('\n  AND ')}`);
    if (b.by) lines.push(...(b.by.length ? [`GROUP BY ${b.by.map((a) => ref(b, a)).join(', ')}`] : []));
    if (b.having.length) lines.push(`HAVING ${b.having.map((f) => f(b)).join(' AND ')}`);
    return lines.join('\n');
  };
  const wrap = (b) => {
    /* Inside a subquery, every column needs a name of its own */
    const t = `t${++count}`, names = b.attrs.map((a) => (b.attrs.filter((x) => x.n.toLowerCase() === a.n.toLowerCase()).length > 1 && a.q ? `${a.q}_${a.n}` : a.n)), inside = b.text ? b : { ...b, attrs: b.attrs.map((a, i) => (names[i] === a.n ? a : { ...a, n: names[i] })) };
    return { src: [{ alias: t, text: `(\n${pad(show(inside))}\n) AS ${t}` }], attrs: b.attrs.map((a, i) => ({ q: a.q, n: a.n, t, c: b.text ? a.n : names[i] })), width: b.attrs.length, where: [], having: [], open: true };
  };
  /* A condition keeps the places of its attributes, so it stays right when the block grows */
  const bound = (c, attrs) => (b) => { const s = raCond(c, (a) => expr(b, attrs[raFind(attrs, a, 'SQL')])); return c.c === 'bin' && c.op === 'or' ? `(${s})` : s; };
  const plain = (b) => (b.text || b.by ? wrap(b) : b);
  const merge = (l, r) => {
    l = plain(l); r = plain(r);
    if (r.src.some((s) => l.src.some((x) => x.alias === s.alias))) r = wrap(r);
    return [l, r, { src: [...l.src, ...r.src], where: [...l.where, ...r.where], having: [], attrs: [...l.attrs, ...r.attrs], width: l.width + r.width, open: l.open && r.open, distinct: l.distinct || r.distinct, outer: l.outer || r.outer }];
  };
  const go = (n) => {
    if (n.op === 'rel') { const name = n.out.attrs[0].q; return { src: [{ alias: name, text: name }], attrs: n.out.attrs.map((a) => ({ q: a.q, n: a.n, t: name, c: a.n })), width: n.out.attrs.length, where: [], having: [], open: true }; }
    if (['∪', '∩', '−'].includes(n.op)) {
      const [l, r] = n.kids.map(go), word = { '∪': 'UNION', '∩': 'INTERSECT', '−': 'EXCEPT' }[n.op];
      const side = (b, first) => (b.text && !(first && b.flat && n.op !== '∩') ? show(wrap(b)) : show(b));
      return { text: `${side(l, true)}\n${word}\n${side(r)}`, flat: n.op !== '∩', attrs: l.attrs };
    }
    if (n.op === '÷') {
      const [l, r] = n.kids.map(go), key = n.out.attrs.map((a) => a.n), by = r.attrs.map((a) => a.n);
      return { text: `WITH dividend AS (\n${pad(show(l))}\n), divisor AS (\n${pad(show(r))}\n)\nSELECT DISTINCT ${key.map((k) => 'a.' + k).join(', ')}\nFROM dividend AS a\nWHERE NOT EXISTS (\n  SELECT * FROM divisor AS b\n  WHERE NOT EXISTS (\n    SELECT * FROM dividend AS c\n    WHERE ${[...key.map((k) => `c.${k} = a.${k}`), ...by.map((k) => `c.${k} = b.${k}`)].join(' AND ')}\n  )\n)`, attrs: n.out.attrs };
    }
    if (n.op === '×' || n.op === '⨝' || n.op === '⟕') {
      let [l, r] = n.kids.map(go);
      if (n.op === '⟕') { r = plain(r); if (r.src.length > 1 || r.where.length || r.distinct || r.outer) r = wrap(r); }
      let b; [l, r, b] = merge(l, r);
      const on = n.cond ? [bound(n.cond, b.attrs)] : (n.same || []).map((s) => { const x = l.attrs.find((a) => a.n.toLowerCase() === s.toLowerCase()), y = r.attrs.find((a) => a.n.toLowerCase() === s.toLowerCase()); return (z) => `${expr(z, x)} = ${expr(z, y)}`; });
      const at = l.src.length, first = b.src[at];
      if (on.length) {
        /* The condition belongs to the first table of the right side; if it needs a later one, to the last */
        const last = b.src.length - 1;
        if (last === at) b.src[at] = { ...first, how: n.op === '⟕' ? 'LEFT JOIN' : 'JOIN', on };
        else b.where.push(...on);
      }
      if (n.op === '⟕') b.outer = true;
      if (!n.cond && n.op !== '×') { const same = (n.same || []).map((s) => s.toLowerCase()); b.attrs = [...l.attrs.map((a) => (same.includes(a.n.toLowerCase()) ? { ...a, q: '' } : a)), ...r.attrs.filter((a) => !same.includes(a.n.toLowerCase()))]; if (same.length) b.open = false; }
      return b;
    }
    let b = go(n.kids[0]);
    if (n.op === 'σ') {
      if (b.text) b = wrap(b);
      const f = bound(n.cond, b.attrs);
      return b.by ? { ...b, having: [...b.having, f] } : { ...b, where: [...b.where, f] };
    }
    if (n.op === 'π') { if (b.text) b = wrap(b); return { ...b, attrs: n.list.map((a) => find(b, a)), open: false, distinct: true }; }
    if (n.op === 'ρ') {
      if (n.as && b.src && b.src.length === 1 && b.open && !b.where.length && /^\w+$/.test(b.src[0].text)) return { ...b, src: [{ alias: n.as, text: `${b.src[0].text} AS ${n.as}` }], attrs: b.attrs.map((a) => ({ ...a, q: n.as, t: n.as })) };
      if (b.text) b = wrap(b);
      return { ...b, attrs: b.attrs.map((a, i) => ({ ...a, ...n.out.attrs[i] })) };
    }
    /* γ counts rows, so equal rows must be gone before */
    if (b.text || b.by || b.distinct) b = wrap(b);
    const by = n.by.map((a) => find(b, a));
    return { ...b, open: false, by, attrs: [...by, ...n.aggs.map((g) => { const x = g.a && find(b, g.a), base = b; return { q: '', n: g.as, get e() { return `${g.f.toUpperCase()}(${x ? expr(base, x) : '*'})`; } }; })] };
  };
  return show(go(tree)) + ';';
}

/* ---------- The data: all tables of a database ---------- */
async function raTables(b, hidden) {
  const box = new SqlBox();
  try {
    const { schema } = await box.open(dbStart(b, hidden)), out = {};
    for (const t of schema) { const { results: [r] } = await box.run(`SELECT * FROM "${t.name}"`); out[t.name.toLowerCase()] = { name: t.name, columns: r.columns, rows: r.rows }; }
    return { tables: out, schema };
  } finally { box.close(); }
}
const raTable = ({ attrs, rows }, label) => {
  const twice = (a) => attrs.filter((b) => b.n.toLowerCase() === a.n.toLowerCase()).length > 1;
  return sqlTable({ columns: attrs.map((a) => (twice(a) ? raAttr(a) : a.n)), rows: rows.slice(0, 100), more: rows.length > 100 ? rows.length : 0, changes: 0 }, label);
};

/* ---------- The editor with the tree, the result of each node, and SQL ---------- */
const RA_SIGNS = [['σ', 'select rows'], ['π', 'project: choose attributes'], ['ρ', 'rename'], ['×', 'product'], ['⨝', 'join'], ['⟕', 'left outer join'], ['∪', 'union'], ['∩', 'intersection'], ['−', 'difference'], ['÷', 'division'], ['γ', 'group'], ['→', 'new name']];
function raEditor(el, start, load) {
  el.innerHTML = `<div class="ra-signs" role="group" aria-label="Put a sign into the text">${RA_SIGNS.map(([s, name]) => `<button type="button" class="small-btn" title="${name}" aria-label="${s}, ${name}">${s}</button>`).join('')}</div>
    <div class="sq-io"><div class="sq-in"></div><details class="sq-schema"><summary>Relations</summary><ul></ul></details></div>
    <div class="cw-bar"><button type="button" class="btn ra-run">Run</button></div><div class="ra-out" aria-live="polite"></div>`;
  const out = $('.ra-out', el), list = $('.sq-schema ul', el);
  let data = null;
  const ready = () => data || (data = load().then((d) => { list.innerHTML = sqlSchema(d.schema); return d; }).catch((e) => { data = null; throw e; }));
  const run = async () => {
    try {
      const { tables } = await ready(), tree = raParse(ed.get());
      raRun(tree, tables);
      const nodes = [], draw = (n) => { const i = nodes.push(n) - 1; return `<li><button type="button" class="ra-node" data-i="${i}" aria-pressed="${!i}"><span>${raLabel(n)}</span><small>${n.out.rows.length} ${n.out.rows.length === 1 ? 'row' : 'rows'}</small></button>${n.kids.length ? `<ul>${n.kids.map(draw).join('')}</ul>` : ''}</li>`; };
      out.innerHTML = `<p class="ra-say">Read the tree from the bottom to the top. Tap a node to see its relation.</p><div class="ra-tree"><ul>${draw(tree)}</ul></div><div class="ra-rel"></div><details class="ra-sql"><summary>The same question in SQL</summary><pre class="code" tabindex="0"><code>${highlightSQL(raSql(tree))}</code></pre></details>`;
      const box = $('.ra-rel', out), show = (i) => { box.innerHTML = `<p class="sq-said"><b>${raLabel(nodes[i])}</b></p>${raTable(nodes[i].out, 'The relation of this node')}`; };
      out.querySelectorAll('.ra-node').forEach((x) => x.addEventListener('click', () => { out.querySelectorAll('.ra-node').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); show(+x.dataset.i); }));
      show(0);
      const wide = $('.ra-tree', out); wide.scrollLeft = (wide.scrollWidth - wide.clientWidth) / 2;
    } catch (e) { out.innerHTML = `<div class="sq-err"><b>This does not work yet</b><span>${e.say || esc(e.message)}</span></div>`; if (!e.say && e.message !== 'closed') console.warn(e); }
  };
  const ed = sqlEditor($('.sq-in', el), 'Relational algebra', run), area = $('textarea', el);
  area.classList.add('ra-edit');
  el.querySelectorAll('.ra-signs button').forEach((x) => x.addEventListener('click', () => { area.focus(); area.setRangeText(x.textContent + ' ', area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); }));
  $('.ra-run', el).addEventListener('click', run);
  ed.set(start);
  const near = new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) { near.disconnect(); ready().catch(() => {}); } }, { rootMargin: '200px' });
  near.observe(el);
  CLEANUP.push(() => near.disconnect());
  return { get: ed.get, set: (v) => { ed.set(v); out.innerHTML = ''; }, run, ready };
}

/* ---------- Block: a free place to calculate ---------- */
function mountRaLab(el, b) {
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🧮 ${esc(b.title)}</span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}<div class="ra-box"></div>`;
  const ed = raEditor($('.ra-box', el), b.text, () => raTables(b));
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { ed.set(b.examples[+x.dataset.ex][1]); ed.run(); }));
}

/* ---------- Block: an exercise ---------- */
function raSame(a, b) {
  const names = (r) => r.attrs.map((x) => x.n.toLowerCase()), A = names(a), B = names(b);
  if (A.length !== B.length || [...A].sort().join() !== [...B].sort().join()) return { names: false, rows: false };
  /* The order of attributes does not count. With equal names (r.id, i.id), it does. */
  const at = new Set(B).size === B.length ? B.map((n) => A.indexOf(n)) : B.map((_, i) => i), key = (r, m) => new Set(r.rows.map((t) => sqlKey(m.map((i) => t[i])))), x = key(a, at), y = key(b, B.map((_, i) => i));
  return { names: true, rows: x.size === y.size && [...x].every((k) => y.has(k)) };
}
async function checkRa(b, text) {
  const res = [], say = (ok, msg) => { res.push({ ok, msg }); return ok; };
  let mine;
  const { tables } = await raTables(b), good = raRun(raParse(b.solution), tables);
  try { mine = raRun(raParse(text), tables); say(true, 'Your expression can be calculated.'); } catch (e) { if (!e.say) throw e; say(false, `Your expression can be calculated. Now: ${e.say}`); return res; }
  const same = raSame(mine, good);
  say(same.names, `The result has the ${good.attrs.length === 1 ? 'attribute' : 'attributes'} ${good.attrs.map((a) => `<code>${esc(a.n)}</code>`).join(', ')}.`);
  say(same.rows, `The result has the right ${good.rows.length === 1 ? 'row' : `${good.rows.length} rows`}.`);
  for (const [re, msg] of b.need || []) { const ops = []; const walk = (n) => { ops.push(n.op); n.kids.forEach(walk); }; walk(raParse(text)); say(re.test(ops.join(' ')), msg); }
  if (res.every((r) => r.ok)) {
    const { tables: other } = await raTables(b, true);
    let ok = false;
    try { ok = raSame(raRun(raParse(text), other), raRun(raParse(b.solution), other)).rows; } catch (e) { if (!e.say) throw e; }
    say(ok, 'It is still right when the data is different.');
  }
  return res;
}
function mountRaExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.classList.add('sq-exercise');
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}</div><div class="ra-box"></div>
    <div class="ex-actions">
      <button type="button" class="btn check">Check my answer</button>
      ${b.hint ? '<button type="button" class="small-btn hint-btn" aria-expanded="false">Hint</button>' : ''}
      <button type="button" class="small-btn sol-btn">Show the solution</button>
      <button type="button" class="small-btn reset">Start again</button>
    </div>
    <div class="hint-box" hidden></div><div class="report" aria-live="polite"></div>`;
  const report = $('.report', el), slot = $('.solved-slot', el);
  const paintSolved = () => { slot.innerHTML = state.ex && state.ex[b.id] ? '<span class="pill good">✓ Solved</span>' : ''; };
  paintSolved();
  const ed = raEditor($('.ra-box', el), b.text, () => raTables(b));
  $('.ra-run', el).classList.replace('btn', 'small-btn');
  $('.check', el).addEventListener('click', async () => {
    report.innerHTML = '<p class="results-summary">Checking…</p>';
    let res;
    try { res = await checkRa(b, ed.get()); } catch (e) { report.innerHTML = `<p class="results-summary bad">${esc(e.message)}</p>`; return; }
    const allOk = res.every((r) => r.ok);
    report.innerHTML = `<p class="results-summary ${allOk ? 'ok' : 'bad'}">${allOk ? '🎉 Well done! Everything is right.' : `${res.filter((r) => r.ok).length} of ${res.length} checks pass. Fix the ones marked ✗ and check again.`}</p>
      <ul class="results">${res.map((r) => `<li><span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</span><span>${r.msg}</span></li>`).join('')}</ul>`;
    if (allOk) { state.ex = state.ex || {}; state.ex[b.id] = Date.now(); save(); paintSolved(); }
  });
  if (b.hint) $('.hint-btn', el).addEventListener('click', (e) => {
    const box = $('.hint-box', el), open = box.hidden;
    box.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open));
    box.innerHTML = open ? `<div class="callout tip ex-hint" role="note"><span class="callout-title">💡 Hint</span><p>${b.hint}</p></div>` : '';
  });
  $('.sol-btn', el).addEventListener('click', () => {
    report.innerHTML = `<div class="callout tip ex-hint" role="note"><span class="callout-title">One possible solution</span>
      <pre class="code" tabindex="0"><code>${esc(b.solution)}</code></pre>${b.explain ? `<p>${b.explain}</p>` : ''}
      <p><button type="button" class="small-btn use-sol">Put it in the editor</button></p></div>`;
    $('.use-sol', report).addEventListener('click', () => ed.set(b.solution));
  });
  $('.reset', el).addEventListener('click', () => { ed.set(b.text); report.innerHTML = ''; });
}
