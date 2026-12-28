/* Functional dependencies and normal forms that are really calculated: closures, keys, minimal covers,
   normal forms, decompositions. Used by chapters 125 to 129 of Level 7.

   The text:
     bookings(id, day, customer, email)     the relation with its attributes
     id -> day, customer                    a functional dependency. With names of one letter, AB -> C is fine, too
     customer ->> hobby                     a multivalued dependency (chapter 128)
     b1(id, day, customer)                  every further relation is a part of a decomposition
     -- a comment

   Blocks for the chapters:
     { type: 'fdlab', title, text, show, examples: [[name, text]] }
         show: which parts to calculate, in this order: 'closure', 'keys', 'cover', 'nf', 'bcnf', 'synthesis', 'parts'
     { type: 'exercise', lang: 'fd', id, kind, title, task, given, ask, text, solution, hint, explain }
         given: the relation with its dependencies, shown above the answer (not with ask 'deps')
         ask:   'closure' (with of: 'A, B')   the attributes of the closure
                'keys'                        all candidate keys, one per line
                'cover'                       a minimal cover, any one
                'deps' (with attrs)           dependencies that say the same as the solution
                'design' (with nf: '3NF' | 'BCNF' | '4NF', keep: true | false)
                                              a decomposition: complete, lossless, in the normal form,
                                              and with keep: every dependency can be checked in one part
   The answer is calculated, not compared with the solution, so every correct one counts. */

const FD_NF = ['1NF', '2NF', '3NF', 'BCNF', '4NF'];
const fdHas = (X, Y) => Y.every((a) => X.includes(a));
const fdEq = (X, Y) => X.length === Y.length && fdHas(X, Y);
const fdMinus = (X, Y) => X.filter((a) => !Y.includes(a));
const fdAnd = (X, Y) => X.filter((a) => Y.includes(a));
const fdOr = (...L) => [...new Set(L.flat())];
const fdSet = (X) => (X.length ? `{${X.join(', ')}}` : '∅');
const fdShow = (f) => `${f.x.join(', ') || '∅'} ${f.m ? '↠' : '→'} ${f.y.join(', ')}`;
const fdCode = (s) => `<code>${esc(s)}</code>`;

/* ---------- From text to relations and dependencies ---------- */
function fdParse(text, given) {
  const rels = [], deps = [], lines = text.split('\n').map((l) => l.replace(/--.*/, '').trim()).filter(Boolean);
  const names = (s, all) => {
    const list = s.replace(/[{}]/g, ' ').split(/[\s,]+/).filter(Boolean).flatMap((n) => (all && !all.includes(n) && all.every((a) => a.length === 1) && [...n].every((c) => all.includes(c)) ? [...n] : [n]));
    for (const n of list) {
      if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(n)) raFail(`${fdCode(n)} is not a name of an attribute.`);
      if (all && !all.includes(n)) raFail(`There is no attribute ${fdCode(n)}. There are: ${all.map(fdCode).join(', ')}.`);
    }
    return [...new Set(list)];
  };
  for (const l of lines) {
    const all = given || (rels[0] && rels[0].attrs), arrow = l.match(/^(.*?)(->>|→→|↠|->|→)(.*)$/);
    if (arrow) {
      if (!all) raFail('The first line must be the relation, for example <code>R(A, B, C)</code>.');
      const x = names(arrow[1], all), y = names(arrow[3], all);
      if (!y.length) raFail(`Nothing stands behind the arrow in ${fdCode(l)}.`);
      deps.push({ x, y, ...(/^(->>|→→|↠)$/.test(arrow[2]) && { m: true }) });
      continue;
    }
    const rel = l.match(/^([\p{L}_][\p{L}\p{N}_]*)\s*\(([^()]*)\)$/u);
    if (!rel) raFail(`I cannot read ${fdCode(l)}. A line is a relation, <code>R(A, B)</code>, or a dependency, <code>A -> B</code>.`);
    const attrs = names(rel[2], all);
    if (!attrs.length) raFail(`The relation ${fdCode(rel[1])} has no attributes.`);
    if (rels.some((r) => r.name.toLowerCase() === rel[1].toLowerCase())) raFail(`There are two relations with the name ${fdCode(rel[1])}.`);
    if (attrs.length > 12) raFail('This page calculates with at most 12 attributes.');
    rels.push({ name: rel[1], attrs });
  }
  return { rels, deps, attrs: given || (rels[0] ? rels[0].attrs : []) };
}

/* ---------- The calculations. U: all attributes, D: all dependencies ---------- */
/* The closure of X, with the steps. Only functional dependencies */
function fdClosure(X, D) {
  let set = [...X], more = true; const steps = [];
  while (more) {
    more = false;
    for (const f of D) if (!f.m && fdHas(set, f.x) && !fdHas(set, f.y)) { const add = fdMinus(f.y, set); set = [...set, ...add]; steps.push({ f, add, set }); more = true; }
  }
  return { set, steps };
}
/* The dependency basis of X (Beeri 1980): R − X in blocks; X ↠ Y holds exactly if Y − X is a union of blocks */
function fdBasis(X, U, D) {
  let blocks = [fdMinus(U, X)].filter((b) => b.length), more = true;
  const M = D.flatMap((f) => (f.m ? [f] : f.y.map((a) => ({ x: f.x, y: [a] }))));
  while (more) {
    more = false;
    for (const { x, y } of M) for (const b of blocks) {
      const inside = fdAnd(b, y), rest = fdMinus(b, y);
      if (fdAnd(b, x).length || !inside.length || !rest.length) continue;
      blocks = [...blocks.filter((c) => c !== b), inside, rest]; more = true; break;
    }
  }
  return blocks;
}
/* All attributes that X determines, also with multivalued dependencies */
function fdAll(X, U, D) {
  if (!D.some((f) => f.m)) return fdClosure(X, D).set;
  const single = fdBasis(X, U, D).filter((b) => b.length === 1).map((b) => b[0]);
  return [...X, ...single.filter((a) => D.some((f) => !f.m && f.y.includes(a) && !f.x.includes(a)))];
}
const fdImplies = (D, f) => fdHas(fdClosure(f.x, D).set, f.y);
const fdSame = (D, E) => D.every((f) => fdImplies(E, f)) && E.every((f) => fdImplies(D, f));
/* All subsets, small ones first */
function fdSubsets(X) {
  const out = [];
  for (let m = 0; m < 2 ** X.length; m++) out.push(X.filter((_, i) => (m >> i) & 1));
  return out.sort((a, b) => a.length - b.length);
}
/* The candidate keys of a part R of U */
function fdKeys(R, U, D) {
  const keys = [];
  for (const X of fdSubsets(R)) if (!keys.some((k) => fdHas(X, k)) && fdHas(fdAll(X, U, D), R)) keys.push(X);
  return keys;
}
/* All dependencies X → A inside R with a left side that cannot be smaller: the projection of D on R */
function fdInside(R, U, D) {
  const out = [];
  for (const X of fdSubsets(R)) for (const a of fdMinus(fdAnd(R, fdAll(X, U, D)), X)) if (!out.some((f) => f.y[0] === a && fdHas(X, f.x))) out.push({ x: X, y: [a] });
  return out;
}
/* A minimal cover, with the steps in words */
function fdCover(D) {
  const steps = [], F = D.filter((f) => !f.m), put = (l) => l.map((f) => fdShow(f));
  let G = [];
  for (const f of F) for (const a of f.y) if (!f.x.includes(a) && !G.some((g) => g.y[0] === a && fdEq(g.x, f.x))) G.push({ x: [...f.x], y: [a] });
  steps.push({ title: 'One attribute on every right side', say: [], list: put(G) });
  let say = [];
  for (const g of G) for (const a of [...g.x]) {
    const less = fdMinus(g.x, [a]);
    if (fdHas(fdClosure(less, G).set, g.y)) { say.push(`In ${fdCode(fdShow(g))}, ${fdCode(a)} is not needed: the closure of ${fdCode(fdSet(less))} already contains ${fdCode(g.y[0])}.`); g.x = less; }
  }
  G = G.filter((g, i) => !G.slice(0, i).some((h) => h.y[0] === g.y[0] && fdEq(h.x, g.x)));
  steps.push({ title: 'No attribute too many on a left side', say: say.length ? say : ['Nothing can be left out.'], list: put(G) });
  say = [];
  for (const g of [...G]) { const rest = G.filter((h) => h !== g); if (fdImplies(rest, g)) { say.push(`${fdCode(fdShow(g))} follows from the others, so it goes.`); G = rest; } }
  steps.push({ title: 'No dependency too many', say: say.length ? say : ['None follows from the others.'], list: put(G) });
  return { cover: G, steps };
}
/* The highest normal form of a part R, with what breaks the next ones */
function fdNormal(R, U, D) {
  const keys = fdKeys(R, U, D), prime = fdOr(...keys), breaks = [], add = (nf, f, why) => breaks.push({ nf, f, why });
  for (const f of fdInside(R, U, D)) {
    const isKey = keys.some((k) => fdHas(f.x, k)), a = f.y[0];
    if (isKey) continue;
    const part = keys.find((k) => fdHas(k, f.x));
    if (prime.includes(a)) add('BCNF', f, `${fdCode(fdSet(f.x))} is not a superkey. (3NF allows it, because ${fdCode(a)} is part of a key.)`);
    else if (part) add('2NF', f, `${fdCode(a)} depends on only a part of the key ${fdCode(fdSet(part))}.`);
    else add('3NF', f, `${fdCode(fdSet(f.x))} is not a superkey, and ${fdCode(a)} is in no key.`);
  }
  let four = null;
  if (D.some((f) => f.m)) for (const X of fdSubsets(R)) {
    if (keys.some((k) => fdHas(X, k)) || (four && fdHas(X, four.x))) continue;
    const blocks = fdBasis(X, U, D).map((b) => fdAnd(b, R)).filter((b) => b.length);
    if (blocks.length > 1 && !four) { const known = fdAll(X, U, D), free = blocks.filter((b) => !fdHas(known, b)), two = free.length > 1 ? free : blocks; four = { x: X, y: two[0], m: true }; add('4NF', four, `${fdCode(fdSet(X))} is not a superkey, but ${fdCode(two.map((b) => b.join(', ')).join(' and '))} are independent of each other.`); }
  }
  const top = D.some((f) => f.m) ? 4 : 3, worst = Math.min(...breaks.map((b) => FD_NF.indexOf(b.nf)), top + 1);
  return { nf: FD_NF[worst - 1], keys, prime, breaks };
}
/* Split until everything is in BCNF (or in 4NF, if there are multivalued dependencies) */
function fdSplit(U, D) {
  const steps = [], done = [], todo = [U];
  while (todo.length) {
    const R = todo.shift(), n = fdNormal(R, U, D);
    if (!n.breaks.length) { done.push(R); continue; }
    /* The dependencies of the text first, because they mean something */
    const given = D.find((f) => fdHas(R, f.x) && !fdHas(fdAll(f.x, U, D), R) && fdMinus(fdAnd(R, f.m ? f.y : fdAll(f.x, U, D)), f.x).length && (!f.m || fdMinus(R, [...f.x, ...f.y]).length));
    const x = given ? given.x : n.breaks[0].f.x, all = fdMinus(fdAnd(R, fdAll(x, U, D)), x), m = !all.length || (given && given.m), y = m ? fdMinus(fdAnd(R, given ? given.y : n.breaks[0].f.y), x) : all;
    const a = [...x, ...y], b = fdMinus(R, y);
    steps.push({ R, f: { x, y, ...(m && { m }) }, a, b });
    todo.push(a, b);
  }
  return { parts: done.filter((p, i) => !done.some((q, j) => (j < i ? fdHas(q, p) : j > i && fdHas(q, p) && !fdEq(q, p)))), steps };
}
/* The synthesis of a design in 3NF */
function fdSynthesis(U, D) {
  const { cover } = fdCover(D), parts = [], say = [];
  for (const f of cover) { const g = parts.find((p) => fdEq(p.x, f.x)); if (g) g.all.push(...f.y); else parts.push({ x: f.x, all: [...f.x, ...f.y] }); }
  say.push(`One relation for every left side: ${parts.map((p) => fdCode(fdSet(p.all))).join(', ') || 'none'}.`);
  const keep = parts.filter((p, i) => !parts.some((q, j) => i !== j && fdHas(q.all, p.all) && (q.all.length > p.all.length || j < i)));
  if (keep.length < parts.length) say.push(`${parts.filter((p) => !keep.includes(p)).map((p) => fdCode(fdSet(p.all))).join(', ')} lies inside another one, so it goes.`);
  const out = keep.map((p) => p.all), keys = fdKeys(U, U, D);
  if (out.some((p) => fdHas(fdClosure(p, D).set, U))) say.push('One of them contains a key of the whole relation, so nothing is missing.');
  else { out.push(keys[0]); say.push(`None contains a key of the whole relation. So we add one: ${fdCode(fdSet(keys[0]))}. It keeps the rows together, and holds the attributes that are in no dependency.`); }
  return { parts: out, say, cover };
}
/* The chase: does the join of the parts give back exactly the old relation? */
function fdChase(parts, U, D) {
  let rows = parts.map((p, i) => U.map((a) => (p.includes(a) ? 'a' : `b${i + 1}`)));
  const start = rows.map((r) => [...r]), steps = [], at = (X) => X.map((a) => U.indexOf(a)), full = () => rows.find((r) => r.every((v) => v === 'a'));
  let more = true;
  while (more && !full() && rows.length < 1500) {
    more = false;
    for (const f of D) {
      const x = at(f.x), y = at(f.y);
      for (let i = 0; i < rows.length; i++) for (let j = 0; j < rows.length; j++) {
        if (i === j || !x.every((c) => rows[i][c] === rows[j][c])) continue;
        if (f.m) {
          const n = rows[j].map((v, c) => (y.includes(c) || x.includes(c) ? rows[i][c] : v));
          if (!rows.some((r) => r.every((v, c) => v === n[c]))) { rows.push(n); more = true; steps.push(`${fdCode(fdShow(f))}: rows ${i + 1} and ${j + 1} agree on the left side, so the mixed row must exist, too.`); }
        } else for (const c of y) if (rows[i][c] !== rows[j][c]) {
          const [win, lose] = rows[i][c] === 'a' || (rows[j][c] !== 'a' && rows[i][c] < rows[j][c]) ? [rows[i][c], rows[j][c]] : [rows[j][c], rows[i][c]];
          rows = rows.map((r) => r.map((v, k) => (k === c && v === lose ? win : v))); more = true;
          steps.push(`${fdCode(fdShow(f))}: rows ${Math.min(i, j) + 1} and ${Math.max(i, j) + 1} agree on the left side, so <code>${esc(U[c])}</code> must be equal, too.`);
        }
      }
    }
  }
  return { ok: !!full(), start, end: rows, steps };
}
/* Can f be checked by looking only into single parts? */
function fdKept(f, parts, D) {
  let Z = [...f.x], n;
  do { n = Z.length; for (const p of parts) Z = fdOr(Z, fdAnd(p, fdClosure(fdAnd(Z, p), D).set)); } while (Z.length > n);
  return fdHas(Z, f.y);
}

/* ---------- The results in words and tables ---------- */
const fdList = (l) => `<ul class="fd-list">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const fdNfOf = (name, R, U, D) => {
  const n = fdNormal(R, U, D);
  return `<p><b>${esc(name)}${esc(`(${R.join(', ')})`)}</b> is in <b>${n.nf}</b>. ${n.keys.length === 1 ? 'Key' : 'Keys'}: ${n.keys.map((k) => fdCode(fdSet(k))).join(', ')}.</p>
    ${n.breaks.length ? fdList(n.breaks.slice(0, 8).map((b) => `${fdCode(fdShow(b.f))} breaks <b>${b.nf}</b>: ${b.why}`)) : ''}`;
};
const fdGrid = (rows, U) => `<div class="table-scroll" tabindex="0" role="region" aria-label="The table of the chase"><table class="fd-chase"><thead><tr><th></th>${U.map((a) => `<th scope="col">${esc(a)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><th scope="row">${i + 1}</th>${r.map((v) => `<td${v === 'a' ? ' class="fd-a"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const FD_PARTS = {
  keys: ['Candidate keys', ({ U, D }) => {
    const keys = fdKeys(U, U, D), right = fdOr(...D.map((f) => f.y)), left = fdMinus(U, right);
    return `<p>${keys.map((k) => fdCode(fdSet(k))).join(', ')}</p><p>${left.length ? `${left.map(fdCode).join(', ')} ${left.length === 1 ? 'is' : 'are'} on no right side, so ${left.length === 1 ? 'it is' : 'they are'} in every key.` : 'Every attribute is on some right side, so none is surely in every key.'} Prime attributes: ${fdOr(...keys).map(fdCode).join(', ') || 'none'}.</p>`;
  }],
  cover: ['Minimal cover', ({ D }) => fdCover(D).steps.map((s, i) => `<p><b>${i + 1}. ${s.title}.</b> ${s.say.join(' ')}</p><p>${s.list.map(fdCode).join(' &nbsp; ') || 'No dependencies.'}</p>`).join('')],
  nf: ['Normal form', ({ name, U, D }) => fdNfOf(name, U, U, D)],
  bcnf: ['Split it', ({ U, D }) => {
    const { parts, steps } = fdSplit(U, D), F = D.filter((f) => !f.m), lost = F.filter((f) => !fdKept(f, parts, D));
    if (!steps.length) return '<p>There is nothing to split.</p>';
    return `${fdList(steps.map((s) => `${fdCode(fdSet(s.R))} is split at ${fdCode(fdShow(s.f))} into ${fdCode(fdSet(s.a))} and ${fdCode(fdSet(s.b))}.`))}<p><b>Result:</b> ${parts.map((p) => fdCode(fdSet(p))).join(', ')}</p><p>${lost.length ? `No row is lost, but ${lost.map((f) => fdCode(fdShow(f))).join(', ')} can no longer be checked in one table.` : 'No row is lost, and every dependency can be checked in one table.'}</p>`;
  }],
  synthesis: ['Build a design in 3NF', ({ U, D }) => { const s = fdSynthesis(U, D); return `<p>Minimal cover: ${s.cover.map((f) => fdCode(fdShow(f))).join(' &nbsp; ') || 'empty'}</p>${fdList(s.say)}<p><b>Result:</b> ${s.parts.map((p) => fdCode(fdSet(p))).join(', ')}</p>`; }],
  parts: ['Your parts', ({ U, D, parts }) => {
    if (!parts.length) return '<p>Write the parts of a decomposition below the dependencies, for example <code>R1(A, B)</code>.</p>';
    const miss = fdMinus(U, fdOr(...parts.map((p) => p.attrs)));
    if (miss.length) return `<p>${miss.map(fdCode).join(', ')} ${miss.length === 1 ? 'is' : 'are'} in no part.</p>`;
    const P = parts.map((p) => p.attrs), c = fdChase(P, U, D), F = D.filter((f) => !f.m), lost = F.filter((f) => !fdKept(f, P, D));
    return `${parts.map((p) => fdNfOf(p.name, p.attrs, U, D)).join('')}
      <p><b>${c.ok ? 'Lossless.' : 'Not lossless.'}</b> ${c.ok ? 'The join of the parts always gives back the old relation.' : 'The join can give rows that were never there.'}</p>
      <details class="fd-more"><summary>The proof: the chase</summary><p>One row for each part. An <code>a</code> stands where the part has the attribute.</p>${fdGrid(c.start, U)}${c.steps.length ? fdList(c.steps) + fdGrid(c.end, U) : '<p>No dependency changes anything.</p>'}<p>${c.ok ? 'One row has only <code>a</code>, so the decomposition is lossless.' : 'No row has only <code>a</code>. The table itself is an example of a relation that is not given back.'}</p></details>
      <p>${F.length ? (lost.length ? `<b>Not all dependencies are preserved.</b> ${lost.map((f) => fdCode(fdShow(f))).join(', ')} can be checked only with a join.` : '<b>All functional dependencies are preserved.</b>') : ''}</p>`;
  }],
};

/* ---------- Block: a free place to analyse ---------- */
function mountFdLab(el, b) {
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🔑 ${esc(b.title)}</span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="sq-in fd-in"></div><div class="cw-bar"><button type="button" class="btn fd-run">Calculate</button></div><div class="ra-out fd-out" aria-live="polite"></div>`;
  const out = $('.fd-out', el);
  const run = () => {
    try {
      const { rels, deps: D, attrs: U } = fdParse(ed.get());
      if (!rels.length) raFail('The first line must be the relation, for example <code>R(A, B, C)</code>.');
      const arg = { name: rels[0].name, U, D, parts: rels.slice(1) };
      out.innerHTML = b.show.map((k) => (k === 'closure' ? '<section class="fd-part fd-clo"></section>' : `<section class="fd-part"><h4>${FD_PARTS[k][0]}</h4>${FD_PARTS[k][1](arg)}</section>`)).join('');
      const box = $('.fd-clo', out);
      if (box) {
        const X = new Set(D[0] ? D[0].x : []);
        box.innerHTML = `<h4>Closure</h4><p>Tap the attributes that you know.</p><div class="fd-chips" role="group" aria-label="Known attributes">${U.map((a) => `<button type="button" class="small-btn" aria-pressed="${X.has(a)}">${esc(a)}</button>`).join('')}</div><div class="fd-steps"></div>`;
        const show = () => {
          const have = U.filter((a) => X.has(a)), c = fdClosure(have, D), all = fdHas(c.set, U);
          $('.fd-steps', box).innerHTML = `${c.steps.length ? fdList(c.steps.map((s) => `With ${fdCode(fdShow(s.f))} we also know ${s.add.map(fdCode).join(', ')}.`)) : '<p>No dependency helps.</p>'}<p>${fdCode(fdSet(have))}<sup>+</sup> = ${fdCode(fdSet(U.filter((a) => c.set.includes(a))))}. ${all ? `These are all attributes, so it is a <b>superkey</b>${have.some((a) => fdHas(fdClosure(fdMinus(have, [a]), D).set, U)) ? ', but something can be left out.' : ', and nothing can be left out: a <b>candidate key</b>.'}` : 'These are not all attributes, so it is no key.'}</p>`;
        };
        box.querySelectorAll('.fd-chips button').forEach((x) => x.addEventListener('click', () => { const a = x.textContent; if (X.has(a)) X.delete(a); else X.add(a); x.setAttribute('aria-pressed', String(X.has(a))); show(); }));
        show();
      }
    } catch (e) { out.innerHTML = `<div class="sq-err"><b>This does not work yet</b><span>${e.say || esc(e.message)}</span></div>`; if (!e.say) console.warn(e); }
  };
  const ed = sqlEditor($('.fd-in', el), 'Relation and dependencies', run);
  $('textarea', el).classList.add('ra-edit');
  ed.set(b.text);
  $('.fd-run', el).addEventListener('click', run);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { ed.set(b.examples[+x.dataset.ex][1]); run(); }));
}

/* ---------- Block: an exercise ---------- */
function checkFd(b, text) {
  const res = [], say = (ok, msg) => { res.push({ ok, msg }); return ok; };
  const G = b.given ? fdParse(b.given) : { attrs: b.attrs, deps: fdParse(b.solution, b.attrs).deps }, U = G.attrs, D = G.deps;
  let mine;
  const sets = (t) => t.split('\n').map((l) => l.replace(/--.*/, '').trim()).filter(Boolean).map((l) => fdParse(`${l.replace(/[{}]/g, ' ')} -> ${U[0]}`, U).deps[0].x);
  try {
    if (b.ask === 'closure' || b.ask === 'keys') mine = sets(b.ask === 'closure' ? text.replace(/\n/g, ' ') : text);
    else mine = fdParse(text, U);
  } catch (e) { if (!e.say) throw e; say(false, `Your answer can be read. Now: ${e.say}`); return res; }
  if (b.ask === 'closure') {
    const X = mine[0] || [], of = fdParse(`${b.of} -> ${U[0]}`, U).deps[0].x, C = fdClosure(of, D).set, extra = fdMinus(X, C);
    say(fdHas(X, of), `The closure contains ${fdCode(fdSet(of))} itself.`);
    say(!extra.length, extra.length ? `Only attributes that follow are in it. ${extra.map(fdCode).join(', ')} does not follow.` : 'Only attributes that follow are in it.');
    say(fdHas(X, C), 'Nothing is missing.');
  } else if (b.ask === 'keys') {
    const keys = fdKeys(U, U, D), no = mine.find((X) => !fdHas(fdAll(X, U, D), U)), big = mine.find((X) => fdHas(fdAll(X, U, D), U) && !keys.some((k) => fdEq(k, X)));
    say(mine.length > 0 && !no, no ? `Every line determines all attributes. From ${fdCode(fdSet(no))} you do not get ${fdMinus(U, fdAll(no, U, D)).map(fdCode).join(', ')}.` : 'Every line determines all attributes.');
    say(mine.length > 0 && !big, big ? `Nothing can be left out of a key. ${fdCode(fdSet(big))} is only a superkey.` : 'Nothing can be left out of a key.');
    say(keys.every((k) => mine.some((X) => fdEq(X, k))), 'No key is missing.');
  } else if (b.ask === 'cover' || b.ask === 'deps') {
    const F = mine.deps, wrong = F.find((f) => !fdImplies(D, f)), miss = D.find((f) => !fdImplies(F, f));
    say(F.length > 0 && !wrong, wrong ? `Every dependency is true. ${fdCode(fdShow(wrong))} does not follow from the rules.` : 'Every dependency is true.');
    say(!miss, b.ask === 'deps' ? 'No rule is missing.' : miss ? `Nothing is lost. ${fdCode(fdShow(miss))} no longer follows.` : 'Nothing is lost.');
    if (b.ask === 'cover') {
      say(F.every((f) => f.y.length === 1), 'One attribute stands on every right side.');
      const fat = F.find((f) => f.x.some((a) => fdHas(fdClosure(fdMinus(f.x, [a]), F).set, f.y)));
      say(!fat, fat ? `No left side has an attribute too many. Look at ${fdCode(fdShow(fat))}.` : 'No left side has an attribute too many.');
      const spare = F.find((f) => fdImplies(F.filter((g) => g !== f), f));
      say(!spare, spare ? `No dependency follows from the others. Look at ${fdCode(fdShow(spare))}.` : 'No dependency follows from the others.');
    }
  } else {
    const parts = mine.rels, P = parts.map((p) => p.attrs), miss = fdMinus(U, fdOr(...P));
    if (!say(parts.length > 0 && !miss.length, miss.length ? `Every attribute is somewhere. Missing: ${miss.map(fdCode).join(', ')}.` : 'Every attribute is somewhere.')) return res;
    const all = parts.map((p) => ({ p, n: fdNormal(p.attrs, U, D) })), bad = all.find(({ n }) => n.breaks.some((x) => FD_NF.indexOf(x.nf) <= FD_NF.indexOf(b.nf)));
    const first = bad && bad.n.breaks.find((x) => FD_NF.indexOf(x.nf) <= FD_NF.indexOf(b.nf));
    say(!bad, bad ? `Every relation is in ${b.nf}. In ${fdCode(bad.p.name)}, ${fdCode(fdShow(first.f))} is a problem: ${first.why}` : `Every relation is in ${b.nf}.`);
    say(fdChase(P, U, D).ok, 'The decomposition is lossless: the join gives back exactly the old rows.');
    if (b.keep) { const lost = D.filter((f) => !f.m && !fdKept(f, P, D)); say(!lost.length, lost.length ? `Every dependency can be checked in one table. This one cannot: ${fdCode(fdShow(lost[0]))}.` : 'Every dependency can be checked in one table.'); }
    say(!P.some((p, i) => P.some((q, j) => i !== j && fdHas(q, p) && (q.length > p.length || j < i))), 'No relation lies completely inside another one.');
  }
  return res;
}
const FD_ASK = { closure: 'Your closure', keys: 'Your keys, one per line', cover: 'Your minimal cover', deps: 'Your dependencies, one per line', design: 'Your relations, one per line', grant: 'Your SQL' };
/* Also used by grant.js, with its own check */
function mountFdExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.classList.add('sq-exercise');
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}${b.given ? `<pre class="code fd-given" tabindex="0"><code>${esc(b.given)}</code></pre>` : ''}</div><div class="sq-in fd-in"></div>${b.extra || ''}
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
  const check = async () => {
    let res = (b.check || checkFd)(b, ed.get());
    if (res instanceof Promise) { report.innerHTML = '<p>Checking…</p>'; res = await res; }
    const allOk = res.every((r) => r.ok);
    report.innerHTML = `<p class="results-summary ${allOk ? 'ok' : 'bad'}">${allOk ? '🎉 Well done! Everything is right.' : `${res.filter((r) => r.ok).length} of ${res.length} checks pass. Fix the ones marked ✗ and check again.`}</p>
      <ul class="results">${res.map((r) => `<li><span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</span><span>${r.msg}</span></li>`).join('')}</ul>${b.show ? b.show(ed.get()) : ''}`;
    if (allOk) { state.ex = state.ex || {}; state.ex[b.id] = Date.now(); save(); paintSolved(); }
  };
  const ed = sqlEditor($('.fd-in', el), b.label || FD_ASK[b.ask], check);
  if (!b.sql) $('textarea', el).classList.add('ra-edit');
  ed.set(b.text || '');
  $('.check', el).addEventListener('click', check);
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
  $('.reset', el).addEventListener('click', () => { ed.set(b.text || ''); report.innerHTML = ''; });
}
