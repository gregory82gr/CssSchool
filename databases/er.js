/* Entity-relationship diagrams from a few lines of text: the drawing, the same model in words, and the
   tables that follow from it. Used by the chapters about design in Level 7.

   The text:
     entity COMPANY                      a strong entity; its attributes follow, one per line
       id key                            key. More than one line with key: each is a key of its own
       name                              a simple attribute. After the name: integer, real or text; optional
       address (street, town)            composite; with key behind it, the parts are the key together
       phone many                        multivalued
       age derived                       derived: drawn, but not stored
     weak entity CABIN
       number partial                    the partial key of a weak entity
     relationship RUNS: COMPANY 1, ROUTE N total
       since                             a relationship can have attributes too
     identifying relationship HAS: SHIP 1, CABIN N total
     relationship LEADS: EMPLOYEE 1 as boss, EMPLOYEE N as worker
     kinds SHIP: FERRY, SPEEDBOAT disjoint total
     # a comment

   Blocks for the chapters:
     { type: 'erlab', title, text, examples: [[name, text]] }
     { type: 'exercise', lang: 'er', id, kind, title, task, text, solution, hint, explain }
   The answer is compared with the solution as a model, not as text: order, layout and the names of
   relationships do not count. */

const ER_TYPES = { integer: 'INTEGER', int: 'INTEGER', real: 'REAL', text: 'TEXT' };
const ER_FLAGS = ['key', 'partial', 'many', 'derived', 'optional'];

/* ---------- From text to a model ---------- */
function erParse(text) {
  const m = { entities: [], rels: [], kinds: [], errors: [] };
  let owner = null;
  const fail = (n, msg) => m.errors.push({ line: n + 1, msg });
  const word = '[\\p{L}_][\\p{L}\\p{N}_]*';
  text.split('\n').forEach((raw, n) => {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) return;
    let x;
    if ((x = line.match(new RegExp(`^(weak\\s+)?entity\\s+(${word})$`, 'iu')))) {
      owner = { name: x[2].toUpperCase(), weak: !!x[1], attrs: [] };
      if (m.entities.some((e) => e.name === owner.name)) fail(n, `There are two entities <code>${esc(owner.name)}</code>.`);
      m.entities.push(owner);
    } else if ((x = line.match(new RegExp(`^(identifying\\s+)?relationship\\s+(${word})\\s*:\\s*(.+)$`, 'iu')))) {
      owner = { name: x[2].toUpperCase(), ident: !!x[1], ends: [], attrs: [], line: n };
      for (const part of x[3].split(',')) {
        const p = part.trim().match(new RegExp(`^(${word})\\s+(1|N|M)(\\s+total)?(?:\\s+as\\s+(${word}))?(\\s+total)?$`, 'iu'));
        if (!p) { fail(n, `<code>${esc(part.trim() || ',')}</code>: write the entity and then <code>1</code> or <code>N</code>, for example <code>ROUTE N total</code>.`); continue; }
        owner.ends.push({ entity: p[1].toUpperCase(), max: p[2] === '1' ? '1' : 'N', total: !!(p[3] || p[5]), role: p[4] ? p[4].toLowerCase() : '' });
      }
      if (owner.ends.length === 1) fail(n, 'A relationship connects at least two entities, with a comma between them.');
      m.rels.push(owner);
    } else if ((x = line.match(new RegExp(`^kinds\\s+(${word})\\s*:\\s*(.+?)((?:\\s+(?:disjoint|overlapping|total|partial))*)$`, 'iu')))) {
      const flags = x[3].toLowerCase();
      m.kinds.push({ sup: x[1].toUpperCase(), subs: x[2].split(',').map((s) => s.trim().toUpperCase()).filter(Boolean), disjoint: !/overlapping/.test(flags), total: /total/.test(flags), line: n });
      owner = null;
    } else if (/^(weak|entity|identifying|relationship|kinds)\b/i.test(line)) {
      fail(n, /^kinds/i.test(line) ? 'Write <code>kinds SHIP: FERRY, SPEEDBOAT</code>.' : /relationship/i.test(line) ? 'Write <code>relationship NAME: FIRST 1, SECOND N</code>.' : 'Write <code>entity NAME</code>, with one word as the name.');
      owner = null;
    } else {
      x = line.match(new RegExp(`^(${word})\\s*(?:\\(([^)]*)\\))?((?:\\s+\\w+)*)$`, 'u'));
      if (!x) { fail(n, `I cannot read <code>${esc(line)}</code>.`); return; }
      if (!owner) { fail(n, `The attribute <code>${esc(x[1])}</code> belongs to no entity. Write it below an <code>entity</code> line.`); return; }
      const a = { name: x[1].toLowerCase(), type: x[1].toLowerCase() === 'id' ? 'INTEGER' : 'TEXT', parts: x[2] === undefined ? [] : x[2].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).map((s) => { const [name, t] = s.split(/\s+/); return { name, type: ER_TYPES[t] || 'TEXT' }; }) };
      for (const w of x[3].toLowerCase().split(/\s+/).filter(Boolean)) {
        if (ER_TYPES[w]) a.type = ER_TYPES[w];
        else if (ER_FLAGS.includes(w)) a[w] = true;
        else fail(n, `I do not know the word <code>${esc(w)}</code>. After the name you can write ${ER_FLAGS.map((f) => `<code>${f}</code>`).join(', ')}, or a type.`);
      }
      if (owner.attrs.some((o) => o.name === a.name)) fail(n, `${esc(owner.name)} has two attributes <code>${esc(a.name)}</code>.`);
      owner.attrs.push(a);
    }
  });
  const has = (name) => m.entities.some((e) => e.name === name);
  for (const r of m.rels) {
    for (const e of r.ends) if (!has(e.entity)) fail(r.line, `There is no <code>entity ${esc(e.entity)}</code> yet.`);
    if (r.ends.some((e, i) => r.ends.some((o, k) => k !== i && o.entity === e.entity && o.role === e.role))) fail(r.line, `${esc(r.name)} meets the same entity twice, so give each end a role: <code>EMPLOYEE 1 as boss, EMPLOYEE N as worker</code>.`);
  }
  for (const k of m.kinds) for (const e of [k.sup, ...k.subs]) if (!has(e)) fail(k.line, `There is no <code>entity ${esc(e)}</code> yet.`);
  return m;
}
const erEntity = (m, name) => m.entities.find((e) => e.name === name);
const erSuper = (m, name) => { const k = m.kinds.find((x) => x.subs.includes(name)); return k && k.sup; };
const erOwner = (m, name) => { const r = m.rels.find((x) => x.ident && x.ends.some((e) => e.entity === name && e.max === 'N')); return r && r.ends.find((e) => e.entity !== name); };

/* What a lecturer would write in the margin: the text can be read, but the model has a gap */
function erGaps(m) {
  const out = [];
  for (const e of m.entities) {
    if (erSuper(m, e.name)) continue;
    if (e.weak) {
      if (!erOwner(m, e.name)) out.push(`${e.name} is weak. Which entity does it belong to? It needs an <code>identifying relationship</code>, with ${e.name} on the side of N.`);
      if (!e.attrs.some((a) => a.partial)) out.push(`${e.name} needs a <code>partial</code> key: what tells two of them apart that belong to the same owner?`);
    } else if (!e.attrs.some((a) => a.key)) out.push(`${e.name} has no <code>key</code>. How do you tell two of them apart?`);
    if (!e.weak && e.attrs.some((a) => a.partial)) out.push(`${e.name} has a partial key, but it is not a <code>weak entity</code>.`);
  }
  for (const r of m.rels.filter((x) => x.ident)) for (const e of r.ends) if (e.max === 'N' && erEntity(m, e.entity)?.weak && !e.total) out.push(`Without its owner, a ${e.entity} cannot exist. So its side of ${r.name} is <code>total</code>.`);
  return out;
}

/* ---------- The same model in words ---------- */
function erWords(m) {
  const how = (min, max) => (max === '1' ? (min ? 'exactly one' : 'at most one') : (min ? 'at least one' : 'any number, also none'));
  const out = [];
  for (const r of m.rels) {
    const name = (e) => `<b>${esc(e.entity)}</b>${e.role ? ` (${esc(e.role)})` : ''}`;
    if (r.ends.length === 2) {
      const [a, b] = r.ends;
      out.push(`<li><code>${esc(r.name)}</code><ul><li>For one ${name(a)}: ${how(a.total, b.max)} ${name(b)}.</li><li>For one ${name(b)}: ${how(b.total, a.max)} ${name(a)}.</li></ul></li>`);
    } else out.push(`<li><code>${esc(r.name)}</code> connects ${r.ends.map(name).join(', ')} at once.<ul>${r.ends.map((e) => `<li>For one combination of the others: ${e.max === '1' ? 'at most one' : 'any number of'} ${name(e)}.</li>`).join('')}</ul></li>`);
  }
  for (const k of m.kinds) out.push(`<li>Every ${k.subs.map((s) => `<b>${esc(s)}</b>`).join(' and every ')} is also a <b>${esc(k.sup)}</b>. A ${esc(k.sup)} ${k.total ? 'is always' : 'can be'} one of them${k.disjoint ? ', and never two at once' : ', or several at once'}.</li>`);
  for (const e of m.entities.filter((x) => x.weak)) { const o = erOwner(m, e.name); if (o) out.push(`<li>A <b>${esc(e.name)}</b> has a key only together with its <b>${esc(o.entity)}</b>.</li>`); }
  return out.length ? `<ul class="er-words">${out.join('')}</ul>` : '<p class="sq-said">There is no relationship yet.</p>';
}

/* ---------- From the model to tables ---------- */
const ER_RESERVED = new Set('add all alter and as between by case check column commit create default delete desc distinct drop else end exists from group having in index insert into is join key like limit not null on or order primary references select set table then to transaction union unique update using values view when where with'.split(' '));
const erId = (s) => (ER_RESERVED.has(s) || !/^[a-z_][a-z0-9_]*$/.test(s) ? `"${s}"` : s);

function erTables(m) {
  const tables = [], notes = [], low = (s) => s.toLowerCase();
  const flat = (a) => (a.parts.length ? a.parts.map((p) => ({ ...p })) : [{ name: a.name, type: a.type }]);
  const keyOf = (name, seen = []) => {
    const e = erEntity(m, name), sup = erSuper(m, name);
    if (!e || seen.includes(name)) return [];
    if (sup) return keyOf(sup, [...seen, name]);
    if (e.weak) {
      const o = erOwner(m, name);
      return [...(o ? keyOf(o.entity, [...seen, name]).map((c) => ({ name: `${low(o.role || o.entity)}_${c.name}`, type: c.type })) : []), ...e.attrs.filter((a) => a.partial).flatMap(flat)];
    }
    const k = e.attrs.find((a) => a.key);
    return k ? flat(k) : [];
  };
  const point = (t, end, rule, more = '') => {
    const cols = keyOf(end.entity).map((c) => ({ name: `${low(end.role || end.entity)}_${c.name}`, type: c.type, rule }));
    for (const c of cols) { const old = t.cols.find((x) => x.name === c.name); if (old) old.rule = c.rule || old.rule; else t.cols.push(c); }
    if (cols.length) t.fks.push({ cols: cols.map((c) => c.name), ref: low(end.entity), to: keyOf(end.entity).map((c) => c.name), more });
    return cols.map((c) => c.name);
  };
  const table = (name) => { const t = { name, cols: [], pk: [], uniques: [], fks: [] }; tables.push(t); return t; };
  const put = (t, attrs, must) => { for (const a of attrs) if (!a.derived && !a.many) for (const c of flat(a)) t.cols.push({ ...c, rule: must && !a.optional ? 'NOT NULL' : '' }); };
  const lists = (t, attrs, key) => { for (const a of attrs.filter((x) => x.many)) {
    const own = table(`${t.name}_${a.name}`), parts = flat(a);
    own.cols.push(...key.map((c) => ({ name: `${t.name}_${c.name}`, type: c.type, rule: 'NOT NULL' })), ...parts.map((c) => ({ ...c, rule: 'NOT NULL' })));
    own.pk = own.cols.map((c) => c.name);
    if (key.length) own.fks.push({ cols: key.map((c) => `${t.name}_${c.name}`), ref: t.name, to: key.map((c) => c.name), more: ' ON DELETE CASCADE' });
  } };

  for (const e of m.entities) {
    const t = table(low(e.name)), key = keyOf(e.name), sup = erSuper(m, e.name), o = e.weak && erOwner(m, e.name);
    t.pk = key.map((c) => c.name);
    if (sup) { t.cols.push(...key.map((c) => ({ ...c, rule: 'NOT NULL' }))); if (key.length) t.fks.push({ cols: t.pk, ref: low(sup), to: t.pk, more: ' ON DELETE CASCADE' }); } else if (o) point(t, o, 'NOT NULL', ' ON DELETE CASCADE');
    put(t, e.attrs, true);
    e.attrs.filter((a) => a.key).slice(sup ? 0 : 1).forEach((a) => t.uniques.push(flat(a).map((c) => c.name)));
    lists(t, e.attrs, key);
    e.attrs.filter((a) => a.derived).forEach((a) => notes.push(`${e.name}.${a.name} is derived, so it is calculated when somebody asks for it.`));
  }
  for (const r of m.rels) {
    if (r.ends.some((e) => !erEntity(m, e.entity)) || r.ends.length < 2) continue;
    const many = r.ends.filter((e) => e.max === 'N');
    if (r.ident && r.ends.length === 2 && many.length === 1) {
      const t = tables.find((x) => x.name === low(many[0].entity));
      put(t, r.attrs, true);
    } else if (r.ends.length === 2 && many.length < 2) {
      /* 1:N: the key goes to the side of N. 1:1: to the side that must take part. */
      const at = many[0] || r.ends.find((e) => e.total) || r.ends[1], other = r.ends.find((e) => e !== at);
      const t = tables.find((x) => x.name === low(at.entity)), cols = point(t, other, at.total ? 'NOT NULL' : '');
      if (!many.length) t.uniques.push(cols);
      put(t, r.attrs, at.total);
      if (other.total) notes.push(`These tables do not check that every ${other.entity} takes part in ${r.name}.`);
    } else {
      const t = table(low(r.name)), cols = r.ends.map((e) => point(t, e, 'NOT NULL')), ones = r.ends.map((e, i) => (e.max === '1' ? i : -1)).filter((i) => i >= 0);
      const keys = ones.length ? ones.map((i) => cols.filter((_, k) => k !== i).flat()) : [cols.flat()];
      t.pk = keys[0]; t.uniques.push(...keys.slice(1));
      put(t, r.attrs, true); lists(t, r.attrs, t.pk.map((n) => ({ name: n, type: t.cols.find((c) => c.name === n).type })));
      r.ends.filter((e) => e.total).forEach((e) => notes.push(`These tables do not check that every ${e.entity} takes part in ${r.name}.`));
    }
  }
  for (const k of m.kinds) {
    if (k.disjoint) notes.push(`These tables do not check that one ${k.sup} is never two of ${k.subs.join(', ')} at once.`);
    if (k.total) notes.push(`These tables do not check that every ${k.sup} is one of ${k.subs.join(', ')}.`);
  }
  /* A table comes after the tables it points to, as far as that is possible */
  const done = [], rest = [...tables];
  while (rest.length) {
    const i = rest.findIndex((t) => t.fks.every((f) => f.ref === t.name || done.some((d) => d.name === f.ref)));
    done.push(...rest.splice(Math.max(i, 0), 1));
  }
  return { tables: done, notes };
}
function erSql({ tables, notes }) {
  const list = (names) => names.map(erId).join(', ');
  return tables.map((t) => {
    const lines = t.cols.map((c) => {
      const pk = t.pk.length === 1 && t.pk[0] === c.name, one = t.uniques.some((u) => u.length === 1 && u[0] === c.name), f = t.fks.find((x) => x.cols.length === 1 && x.cols[0] === c.name);
      return `  ${erId(c.name)} ${c.type}${pk ? ' PRIMARY KEY' : c.rule ? ' ' + c.rule : ''}${one && !pk ? ' UNIQUE' : ''}${f ? ` REFERENCES ${erId(f.ref)} (${list(f.to)})${f.more}` : ''}`;
    });
    if (t.pk.length > 1) lines.push(`  PRIMARY KEY (${list(t.pk)})`);
    t.uniques.filter((u) => u.length > 1).forEach((u) => lines.push(`  UNIQUE (${list(u)})`));
    t.fks.filter((f) => f.cols.length > 1).forEach((f) => lines.push(`  FOREIGN KEY (${list(f.cols)}) REFERENCES ${erId(f.ref)} (${list(f.to)})${f.more}`));
    return `CREATE TABLE ${erId(t.name)} (\n${lines.join(',\n')}\n) STRICT;`;
  }).join('\n\n') + (notes.length ? '\n\n' + notes.map((n) => `-- ${n}`).join('\n') : '');
}

/* ---------- The drawing: Chen's symbols ---------- */
function erGraph(m) {
  const nodes = [], links = [], wide = (s, k, pad) => Math.max(s.length * k + pad, 44);
  const attrs = (id, list) => list.forEach((a) => {
    const aid = `${id}.${a.name}`, label = a.name + (a.optional ? '?' : '');
    nodes.push({ id: aid, kind: 'attr', a, label, w: wide(label, 7.4, 26), h: a.many ? 34 : 30, of: id });
    links.push({ a: id, b: aid, len: 26 });
    a.parts.forEach((p) => { nodes.push({ id: `${aid}.${p.name}`, kind: 'attr', a: {}, label: p.name, w: wide(p.name, 7.4, 26), h: 30, of: aid }); links.push({ a: aid, b: `${aid}.${p.name}`, len: 20 }); });
  });
  for (const e of m.entities) { nodes.push({ id: e.name, kind: 'entity', label: e.name, weak: e.weak, w: wide(e.name, 9.4, 28), h: 40 }); attrs(e.name, e.attrs); }
  m.rels.forEach((r, i) => {
    const id = `${i}:${r.name}`;
    nodes.push({ id, kind: 'rel', label: r.name, ident: r.ident, w: wide(r.name, 8.6, 58), h: 60 });
    r.ends.forEach((e, k) => { if (erEntity(m, e.entity)) links.push({ a: id, b: e.entity, max: e.max, total: e.total, role: e.role, len: 56, bend: r.ends.some((o, q) => q !== k && o.entity === e.entity) ? (k ? 1 : -1) : 0 }); });
    attrs(id, r.attrs);
  });
  m.kinds.forEach((k, i) => {
    if (![k.sup, ...k.subs].every((e) => erEntity(m, e))) return;
    const id = `kind${i}`;
    nodes.push({ id, kind: 'kind', label: k.disjoint ? 'd' : 'o', w: 30, h: 30 });
    links.push({ a: k.sup, b: id, total: k.total, len: 26 });
    k.subs.forEach((s) => links.push({ a: id, b: s, sub: true, len: 34 }));
  });
  return { nodes, links };
}
/* A drawing without a library: nodes push each other away, links pull. Several starts, and the tidiest one wins. */
function erLayout({ nodes, links }, tall, before, seed) {
  const N = nodes.length, at = new Map(nodes.map((n, i) => [n.id, i])), L = links.map((l) => ({ ...l, i: at.get(l.a), k: at.get(l.b) }));
  if (!N) return [];
  let r = seed || 7;
  const rnd = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; };
  const sx = tall ? 0.75 : 1.35, sy = tall ? 1.35 : 0.75;
  const relax = (p, steps, hot) => {
    for (let s = 0; s < steps; s++) {
      const t = hot * (1 - s / steps) + 0.6, f = p.map(() => [0, 0]);
      for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) {
        const a = nodes[i], b = nodes[k];
        let dx = p[i][0] - p[k][0], dy = p[i][1] - p[k][1];
        if (!dx && !dy) dx = 0.1 * (i - k);
        const big = a.kind !== 'attr' && b.kind !== 'attr', ox = (a.w + b.w) / 2 + 12 - Math.abs(dx), oy = (a.h + b.h) / 2 + 12 - Math.abs(dy);
        const d2 = dx * dx + dy * dy + 60, push = (big ? 26000 : 7000) / d2, d = Math.sqrt(d2);
        let fx = (dx / d) * push * sx, fy = (dy / d) * push * sy;
        if (ox > 0 && oy > 0) { if (ox < oy) fx += Math.sign(dx || 1) * ox * 0.6; else fy += Math.sign(dy || 1) * oy * 0.6; }
        f[i][0] += fx; f[i][1] += fy; f[k][0] -= fx; f[k][1] -= fy;
      }
      for (const l of L) {
        const a = nodes[l.i], b = nodes[l.k], dx = p[l.k][0] - p[l.i][0], dy = p[l.k][1] - p[l.i][1], d = Math.hypot(dx, dy) || 1;
        const want = l.len + erReach(a, dx, dy) + erReach(b, dx, dy), pull = (d - want) * 0.12;
        /* Around the number on a line there must be room */
        if (l.max || l.sub) for (let i = 0; i < N; i++) {
          if (nodes[i].kind !== 'attr') continue;
          for (const q of [0.35, 0.65]) {
            const ex = p[i][0] - p[l.i][0] - dx * q, ey = p[i][1] - p[l.i][1] - dy * q, ox = nodes[i].w / 2 + 20 - Math.abs(ex), oy = nodes[i].h / 2 + 20 - Math.abs(ey);
            if (ox > 0 && oy > 0) { if (ox < oy) f[i][0] += Math.sign(ex || 1) * ox * 0.4; else f[i][1] += Math.sign(ey || 1) * oy * 0.4; }
          }
        }
        f[l.i][0] += (dx / d) * pull; f[l.i][1] += (dy / d) * pull; f[l.k][0] -= (dx / d) * pull; f[l.k][1] -= (dy / d) * pull;
      }
      for (let i = 0; i < N; i++) {
        f[i][0] -= p[i][0] * (tall ? 0.02 : 0.006); f[i][1] -= p[i][1] * (tall ? 0.008 : 0.014);
        const d = Math.hypot(...f[i]) || 1, go = Math.min(d, t * 6);
        p[i][0] += (f[i][0] / d) * go; p[i][1] += (f[i][1] / d) * go;
      }
    }
    return p;
  };
  if (before) {
    const p = nodes.map((n) => { const old = before.get(n.id), of = before.get(n.of); return old ? [...old] : [(of ? of[0] : 0) + rnd() * 60 - 30, (of ? of[1] : 0) + rnd() * 60 - 30]; });
    return relax(p, 90, 3);
  }
  /* Entities and relationships find their places first, then their attributes come out around them */
  const cross = (a, b, c, d) => { const o = (p, q, s) => (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const mess = (p) => {
    let bad = 0;
    for (let i = 0; i < L.length; i++) {
      const u = L[i], a = p[u.i], b = p[u.k];
      for (let k = i + 1; k < L.length; k++) { const v = L[k]; if (u.i !== v.i && u.i !== v.k && u.k !== v.i && u.k !== v.k && cross(a, b, p[v.i], p[v.k])) bad += 5; }
      for (let k = 0; k < N; k++) {
        if (k === u.i || k === u.k) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.max(0, Math.min(1, ((p[k][0] - a[0]) * dx + (p[k][1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        if (Math.abs(a[0] + q * dx - p[k][0]) < nodes[k].w / 2 + 2 && Math.abs(a[1] + q * dy - p[k][1]) < nodes[k].h / 2 + 2) bad += nodes[k].of ? 4 : 14;
        if (u.max && Math.abs(a[0] + 0.62 * dx - p[k][0]) < nodes[k].w / 2 + 14 && Math.abs(a[1] + 0.62 * dy - p[k][1]) < nodes[k].h / 2 + 14) bad += 6;
      }
    }
    for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) if (Math.abs(p[i][0] - p[k][0]) < (nodes[i].w + nodes[k].w) / 2 + 2 && Math.abs(p[i][1] - p[k][1]) < (nodes[i].h + nodes[k].h) / 2 + 2) bad += 8;
    const xs = p.map((q, i) => [q[0] - nodes[i].w / 2, q[0] + nodes[i].w / 2]), ys = p.map((q) => q[1]);
    const W = Math.max(...xs.map((x) => x[1])) - Math.min(...xs.map((x) => x[0])), H = Math.max(...ys) - Math.min(...ys);
    return bad + W / (tall ? 90 : 200) + H / (tall ? 220 : 110);
  };
  const inner = nodes.filter((n) => !n.of), tries = [];
  if (inner.length < N) {
    const ids = new Set(inner.map((n) => n.id)), core = { nodes: inner, links: links.filter((l) => ids.has(l.a) && ids.has(l.b)).map((l) => ({ ...l, len: l.len + 14 })) };
    for (let go = 0; go < 4; go++) { const q = erLayout(core, tall, null, r + go * 977); tries.push(new Map(inner.map((n, i) => [n.id, q[i]]))); }
  }
  let best = null, low = Infinity;
  for (let go = 0; go < (tries.length ? 16 : 24); go++) {
    const known = tries.length && tries[go % tries.length];
    const p = nodes.map((n) => (known && known.get(n.id) ? [...known.get(n.id)] : [(rnd() - 0.5) * 420 * sx, (rnd() - 0.5) * 420 * sy]));
    nodes.forEach((n, i) => { if (n.of) { const o = p[at.get(n.of)], w = rnd() * 6.283; p[i] = [o[0] + Math.cos(w) * 60, o[1] + Math.sin(w) * 60]; } });
    relax(p, known ? 180 : 260, known ? 3 : 8);
    const score = mess(p);
    if (score < low) { low = score; best = p; }
  }
  return best;
}
/* How far the edge of a shape is from its middle, in the direction dx, dy */
function erReach(n, dx, dy) {
  const d = Math.hypot(dx, dy) || 1, x = Math.abs(dx / d), y = Math.abs(dy / d), w = n.w / 2, h = n.h / 2;
  if (n.kind === 'entity') return Math.min(x ? w / x : Infinity, y ? h / y : Infinity);
  if (n.kind === 'rel') return 1 / (x / w + y / h);
  return 1 / Math.hypot(x / w, y / h);
}
function erSvg(g, p, label) {
  const xs = p.map((q, i) => [q[0] - g.nodes[i].w / 2, q[0] + g.nodes[i].w / 2]), ys = p.map((q, i) => [q[1] - g.nodes[i].h / 2, q[1] + g.nodes[i].h / 2]);
  const x0 = Math.min(...xs.map((x) => x[0])) - 14, y0 = Math.min(...ys.map((y) => y[0])) - 14, W = Math.max(...xs.map((x) => x[1])) + 14 - x0, H = Math.max(...ys.map((y) => y[1])) + 14 - y0;
  const at = new Map(g.nodes.map((n, i) => [n.id, i])), f = (v) => v.toFixed(1);
  let labels = '';
  const lines = g.links.map((l) => {
    const i = at.get(l.a), k = at.get(l.b), a = p[i], b = [...p[k]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    if (l.bend) { b[0] += nx * l.bend * 16; b[1] += ny * l.bend * 16; }
    const from = [a[0] + (l.bend ? nx * l.bend * 8 : 0), a[1] + (l.bend ? ny * l.bend * 8 : 0)];
    const one = (o) => `<line x1="${f(from[0] + nx * o)}" y1="${f(from[1] + ny * o)}" x2="${f(b[0] + nx * o)}" y2="${f(b[1] + ny * o)}"/>`;
    const r1 = erReach(g.nodes[i], dx, dy), r2 = erReach(g.nodes[k], dx, dy), mid = Math.min(d - r2 - 13, r1 + (d - r1 - r2) * 0.62), s = l.bend || 1;
    const mx = from[0] + (dx / d) * mid + nx * 12 * s, my = from[1] + (dy / d) * mid + ny * 12 * s;
    let arc = '';
    const side = nx * s > 0.45 ? 'start' : nx * s < -0.45 ? 'end' : 'middle', back = side === 'middle' ? 0 : nx * s * 5;
    if (l.max) labels += `<text class="er-max" style="text-anchor: ${side}" x="${f(mx - back)}" y="${f(my)}">${l.max}${l.role ? ` <tspan class="er-role">${esc(l.role)}</tspan>` : ''}</text>`;
    if (l.sub) { const q = r1 + (d - r1 - r2) * 0.5, cx = a[0] + (dx / d) * q, cy = a[1] + (dy / d) * q, ux = dx / d, uy = dy / d; arc = `<path class="er-sub" d="M${f(cx + nx * 7 - ux * 5)} ${f(cy + ny * 7 - uy * 5)} Q${f(cx + nx * 7 + ux * 11)} ${f(cy + ny * 7 + uy * 11)} ${f(cx + ux * 5)} ${f(cy + uy * 5)} Q${f(cx - nx * 7 + ux * 11)} ${f(cy - ny * 7 + uy * 11)} ${f(cx - nx * 7 - ux * 5)} ${f(cy - ny * 7 - uy * 5)}"/>`; }
    return (l.total ? one(-2.6) + one(2.6) : one(0)) + arc;
  });
  const shapes = g.nodes.map((n, i) => {
    const w = n.w / 2, h = n.h / 2, a = n.a || {}, dia = (o) => `<polygon points="0,${-h + o * 0.55} ${w - o},0 0,${h - o * 0.55} ${-w + o},0"/>`, box = (o) => `<rect x="${-w + o}" y="${-h + o}" width="${n.w - 2 * o}" height="${n.h - 2 * o}" rx="3"/>`, oval = (o) => `<ellipse rx="${w - o}" ry="${h - o}"/>`;
    const shape = n.kind === 'entity' ? box(0) + (n.weak ? box(4) : '') : n.kind === 'rel' ? dia(0) + (n.ident ? dia(9) : '') : n.kind === 'kind' ? '<circle r="14"/>' : oval(0) + (a.many ? oval(3.5) : '');
    const len = n.label.length * (n.kind === 'attr' ? 6.6 : 8), under = a.key || a.partial ? `<line class="er-key${a.partial ? ' part' : ''}" x1="${-len / 2}" x2="${len / 2}" y1="8" y2="8"/>` : '';
    return `<g class="er-n er-${n.kind}${a.derived ? ' derived' : ''}" data-n="${i}" transform="translate(${f(p[i][0])} ${f(p[i][1])})">${shape}<text>${esc(n.label)}</text>${under}</g>`;
  });
  return `<svg viewBox="${f(x0)} ${f(y0)} ${f(W)} ${f(H)}" width="${Math.round(W)}" height="${Math.round(H)}" role="img" aria-label="${esc(label)}">${lines.join('')}${shapes.join('')}${labels}</svg>`;
}
const erPlain = (html) => { const t = document.createElement('template'); t.innerHTML = html.replace(/<\/li>/g, ' '); return t.content.textContent.replace(/\s+/g, ' ').trim(); };

/* ---------- The editor with its three views; for the lab and for the exercises ---------- */
let erCount = 0;
function erEditor(el, start, onRun) {
  const views = [['draw', 'Diagram'], ['words', 'In words'], ['sql', 'Tables']], id = `er${++erCount}`;
  el.innerHTML = `<div class="er-io"><div class="sq-in"></div>
    <div class="er-view"><div class="er-tabs"><div class="pg-tabs" role="tablist" aria-label="The model as">${views.map(([v, name], i) => `<button type="button" class="pg-tab" role="tab" id="${id}-${v}" data-v="${v}" aria-controls="${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${name}</button>`).join('')}</div>
      <button type="button" class="small-btn er-again">Arrange</button></div>
      <div class="er-out" id="${id}" role="tabpanel" aria-labelledby="${id}-draw" tabindex="0"></div><div class="er-notes" role="status"></div></div></div>`;
  const out = $('.er-out', el), notes = $('.er-notes', el), again = $('.er-again', el), tabs = [...el.querySelectorAll('[role="tab"]')];
  let view = 'draw', model = null, graph = null, pos = null, timer = 0, seed = 7;
  const ed = sqlEditor($('.sq-in', el), 'Your model, as text', () => { onRun ? onRun() : read(); });
  const area = $('textarea', el);
  area.classList.add('er-edit');
  const paint = () => {
    again.hidden = view !== 'draw';
    if (view === 'draw') out.innerHTML = graph.nodes.length ? erSvg(graph, pos, `Diagram: ${model.entities.map((e) => e.name).join(', ')}. ${erPlain(erWords(model))}`) : '<p class="sq-said">Write your first entity, and it appears here.</p>';
    else if (view === 'words') out.innerHTML = erWords(model);
    else out.innerHTML = model.entities.length ? `<pre class="code" tabindex="0"><code>${highlightSQL(erSql(erTables(model)))}</code></pre>` : '<p class="sq-said">No entity, no table.</p>';
  };
  const place = (fresh) => {
    const known = pos && graph && new Map(graph.nodes.map((n, i) => [n.id, pos[i]])), next = erGraph(model);
    const keep = !fresh && known && next.nodes.filter((n) => known.has(n.id)).length > next.nodes.length * 0.6;
    graph = next;
    pos = erLayout(graph, el.clientWidth < 560, keep ? known : null, seed);
  };
  const read = (fresh) => {
    model = erParse(ed.get());
    place(fresh);
    const gaps = model.errors.length ? [] : erGaps(model);
    notes.innerHTML = model.errors.length || gaps.length ? `<ul>${model.errors.map((e) => `<li class="bad"><b>Line ${e.line}</b> ${e.msg}</li>`).join('')}${gaps.map((g) => `<li>${g}</li>`).join('')}</ul>` : '';
    paint();
  };
  area.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(read, 500); });
  CLEANUP.push(() => clearTimeout(timer));
  const select = (t) => { view = t.dataset.v; tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; }); out.setAttribute('aria-labelledby', t.id); paint(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); const next = tabs[(i + step + tabs.length) % tabs.length]; select(next); next.focus(); });
  });
  again.addEventListener('click', () => { seed = (seed * 31 + 11) % 100003; read(true); });
  /* A shape can be moved with the mouse or a finger. It changes only the picture. */
  out.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.er-n'), svg = g && g.closest('svg');
    if (!g) return;
    e.preventDefault();
    const i = +g.dataset.n, k = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width, from = [...pos[i]], x = e.clientX, y = e.clientY;
    const with_ = graph.nodes.map((n, q) => (n.of === graph.nodes[i].id || (n.of && graph.nodes.find((o) => o.id === n.of)?.of === graph.nodes[i].id) ? [q, ...pos[q]] : null)).filter(Boolean);
    const move = (ev) => { const dx = (ev.clientX - x) * k, dy = (ev.clientY - y) * k; pos[i] = [from[0] + dx, from[1] + dy]; with_.forEach(([q, a, b]) => { pos[q] = [a + dx, b + dy]; }); paint(); };
    const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  });
  ed.set(start); read(true);
  return { get: ed.get, set: (v) => { clearTimeout(timer); ed.set(v); read(true); }, read: () => { clearTimeout(timer); read(); return model; } };
}

/* ---------- Block: a free place to draw ---------- */
function mountErLab(el, b) {
  el.innerHTML = `<div class="cw-head"><span class="hd-title">📐 ${esc(b.title)}</span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="er-box"></div>
    <div class="cw-bar"><button type="button" class="small-btn er-reset">Start again</button></div>`;
  const ed = erEditor($('.er-box', el), b.text);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => ed.set(b.examples[+x.dataset.ex][1])));
  $('.er-reset', el).addEventListener('click', () => ed.set(b.text));
}

/* ---------- Block: an exercise. The model of the learner against the model of the solution ---------- */
function erCompare(mine, good) {
  const res = [], say = (ok, msg, why) => res.push({ ok, msg: msg + (!ok && why ? ` ${why}` : '') }), code = (s) => `<code>${esc(s)}</code>`;
  say(!mine.errors.length, 'Every line of the text can be read.', mine.errors[0] && `Look at line ${mine.errors[0].line}.`);
  const names = (m) => m.entities.map((e) => e.name), extra = names(mine).filter((n) => !erEntity(good, n)), lost = names(good).filter((n) => !erEntity(mine, n));
  say(!extra.length && !lost.length, 'The entities are right.', extra.length ? `${code(extra[0])} is not an entity here, or it has another name in the task.` : `${lost.length === 1 ? 'One is' : `${lost.length} are`} missing.`);
  const weak = names(good).filter((n) => erEntity(mine, n) && erEntity(mine, n).weak !== erEntity(good, n).weak);
  if (good.entities.some((e) => e.weak) || weak.length) say(!weak.length && !lost.length, 'It is clear which entities are weak.', weak.length && `Look at ${code(weak[0])}.`);
  /* An attribute of a 1:N relationship may just as well stand at the entity on the side of N */
  const nSide = (r) => { const n = r.ends.filter((e) => e.max === 'N'); return r.ends.length === 2 && n.length === 1 ? n[0].entity : null; };
  const pair = (r) => r.ends.map((e) => e.entity).sort().join(' and ');
  const spots = (m) => { const o = new Map(); const add = (at, a) => o.set(`${at}.${a.name}`, a); m.entities.forEach((e) => e.attrs.forEach((a) => add(e.name, a))); m.rels.forEach((r) => r.attrs.forEach((a) => add(nSide(r) || pair(r), a))); return o; };
  const a = spots(mine), g = spots(good), wrong = [...a.keys()].filter((k) => !g.has(k)), gone = [...g.keys()].filter((k) => !a.has(k)), tail = (k) => k.slice(k.indexOf('.') + 1);
  say(!wrong.length && !gone.length, 'Every attribute stands where it belongs.', wrong.length ? `Look at ${code(tail(wrong[0]))} of ${code(wrong[0].split('.')[0])}.` : gone.length && `${code(tail(gone[0]))} is missing somewhere.`);
  const form = [...g].filter(([k, x]) => { const y = a.get(k); return y && (ER_FLAGS.some((f) => f !== 'optional' && !!x[f] !== !!y[f]) || x.parts.map((p) => p.name).sort().join() !== y.parts.map((p) => p.name).sort().join()); });
  say(!form.length && !gone.length && !!a.size, 'The keys and the other kinds of attributes are right.', form.length && `Look at ${code(form[0][0])}.`);
  const left = [...mine.rels];
  for (const r of good.rels) {
    const sig = (x) => x.ends.map((e) => `${e.entity} ${e.max} ${e.total} ${x.ident}`).sort().join();
    let i = left.findIndex((x) => pair(x) === pair(r) && sig(x) === sig(r));
    if (i < 0) i = left.findIndex((x) => pair(x) === pair(r));
    const x = i < 0 ? null : left.splice(i, 1)[0], who = pair(r).split(' and ').map(code).join(' and ');
    say(!!x, `A relationship connects ${who}.`);
    if (!x) continue;
    const ends = (y, f) => y.ends.map((e) => `${e.entity} ${e[f]}`).sort().join();
    say(ends(x, 'max') === ends(r, 'max'), `The numbers (1 or N) between ${who} are right.`, 'Ask in both directions: how many, for <b>one</b> of them?');
    say(ends(x, 'total') === ends(r, 'total'), `It is clear who must take part in ${code(x.name)}, and who only can.`, 'That is the word <code>total</code>.');
    if (r.ident || x.ident) say(r.ident === x.ident, `${code(x.name)} is an identifying relationship only if a weak entity gets its key from it.`);
  }
  if (left.length) say(false, 'There are no other relationships.', `${code(left[0].name)} is not needed.`);
  const kinds = (m) => m.kinds.map((k) => `${k.sup}:${[...k.subs].sort()}`).sort().join(' '), rules = (m) => m.kinds.map((k) => `${k.sup}${k.disjoint}${k.total}`).sort().join(' ');
  if (good.kinds.length || mine.kinds.length) {
    say(kinds(mine) === kinds(good), 'The kinds are right.');
    if (kinds(mine) === kinds(good)) say(rules(mine) === rules(good), 'It is right whether the kinds are <code>disjoint</code> or <code>overlapping</code>, and whether they are <code>total</code>.');
  }
  return res;
}
function mountErExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.classList.add('er-exercise');
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}</div><div class="er-box"></div>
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
  const check = () => {
    const res = erCompare(ed.read(), erParse(b.solution)), allOk = res.every((r) => r.ok);
    report.innerHTML = `<p class="results-summary ${allOk ? 'ok' : 'bad'}">${allOk ? '🎉 Well done! Everything is right.' : `${res.filter((r) => r.ok).length} of ${res.length} checks pass. Fix the ones marked ✗ and check again.`}</p>
      <ul class="results">${res.map((r) => `<li><span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</span><span>${r.msg}</span></li>`).join('')}</ul>`;
    if (allOk) { state.ex = state.ex || {}; state.ex[b.id] = Date.now(); save(); paintSolved(); }
  };
  const ed = erEditor($('.er-box', el), b.text, check);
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
  $('.reset', el).addEventListener('click', () => { ed.set(b.text); report.innerHTML = ''; });
}
