/* Rights in a database: a simulation of CREATE ROLE, GRANT and REVOKE as in PostgreSQL. SQLite has no users,
   so this is no database: it only reads the statements and works out who may do what.
   Used by chapters 141 and 142 and Project 9.

   Blocks for the chapters:
     { type: 'grantlab', title, tables: { films: ['id', 'title'] }, text, examples: [[name, text]] }
     { type: 'exercise', lang: 'grant', id, kind, title, tables, task, text, solution, hint, explain,
       must: [[role, 'SELECT', table, column or null, allowed, message]] }
   The owner of the tables may do everything, and gives the rights. A role can be a person or a group. */

const GR_DO = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];

/* From statements to { roles: Map(name → { in: [groups], can: [{ do, on, col }] }) } */
function grRun(text, tables) {
  const roles = new Map([['public', { in: [], can: [] }]]), code = fdCode;
  const names = (s) => s.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const role = (n) => roles.get(n) || raFail(`role ${code(n)} does not exist. Make it first: ${code(`CREATE ROLE ${n};`)}`);
  const table = (n) => tables[n] || raFail(`relation ${code(n)} does not exist. There are: ${Object.keys(tables).map(code).join(', ')}.`);
  for (const raw of text.replace(/--[^\n]*/g, '').split(';')) {
    const s = raw.trim().replace(/\s+/g, ' ');
    if (!s) continue;
    let m;
    if ((m = s.match(/^create (role|user) (\w+)( with)?( login)?$/i))) {
      const n = m[2].toLowerCase();
      if (roles.has(n)) raFail(`role ${code(n)} already exists.`);
      roles.set(n, { in: [], can: [] });
    } else if ((m = s.match(/^(grant|revoke) (.+?) on (?:table )?([\w, ]+?) (to|from) ([\w, ]+)$/i))) {
      const give = m[1].toLowerCase() === 'grant';
      if (give !== (m[4].toLowerCase() === 'to')) raFail(give ? 'It is <code>GRANT … TO</code>.' : 'It is <code>REVOKE … FROM</code>.');
      const list = [];
      for (const p of m[2].match(/[a-z ]+(?:\([^)]*\))?/gi) || []) {
        const [, what, cols] = p.trim().match(/^([a-z ]+?)\s*(?:\(([^)]*)\))?$/i) || [], w = (what || '').trim().toUpperCase();
        if (!w) continue;
        if (!/^(ALL( PRIVILEGES)?|SELECT|INSERT|UPDATE|DELETE)$/.test(w)) raFail(`${code(w)} is no right that this page knows. It knows <code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> and <code>ALL</code>.`);
        if (cols && w === 'DELETE') raFail('<code>DELETE</code> takes whole rows, so it cannot be given for a column.');
        for (const d of w.startsWith('ALL') ? GR_DO : [w]) for (const c of cols ? names(cols) : [null]) list.push([d, c]);
      }
      for (const on of names(m[3])) { const T = table(on); for (const [, c] of list) if (c && !T.includes(c)) raFail(`column ${code(c)} of relation ${code(on)} does not exist.`);
        for (const n of names(m[5])) { const r = role(n);
          for (const [d, c] of list) if (give) r.can.push({ do: d, on, col: c }); else r.can = r.can.filter((x) => !(x.do === d && x.on === on && (!c || x.col === c)));
        } }
    } else if ((m = s.match(/^(grant|revoke) ([\w, ]+) (to|from) ([\w, ]+)$/i))) {
      const give = m[1].toLowerCase() === 'grant';
      for (const g of names(m[2])) { role(g); for (const n of names(m[4])) { const r = role(n); if (give) { if (n === g || grGroups(roles, g).includes(n)) raFail(`role ${code(g)} is a member of role ${code(n)}.`); r.in.push(g); } else r.in = r.in.filter((x) => x !== g); } }
    } else raFail(`I cannot read ${code(s)}. This page knows <code>CREATE ROLE</code>, <code>GRANT … ON … TO</code>, <code>GRANT role TO role</code> and <code>REVOKE … FROM</code>.`);
  }
  return roles;
}
/* The role itself and all groups it is in */
function grGroups(roles, n, seen = []) { if (seen.includes(n) || !roles.has(n)) return seen; seen.push(n); roles.get(n).in.forEach((g) => grGroups(roles, g, seen)); return seen; }
const grRights = (roles, n) => [...new Set([...grGroups(roles, n), 'public'])].flatMap((r) => roles.get(r) ? roles.get(r).can : []);
const grMay = (roles, n, d, on, col) => grRights(roles, n).some((x) => x.do === d && x.on === on && (!x.col || x.col === col));

function grOut(text, tables) {
  const roles = grRun(text, tables), all = [...roles.keys()].filter((r) => r !== 'public' || roles.get(r).can.length), T = Object.keys(tables);
  if (!all.length) return '<p>There are no roles yet. Only the owner may do something.</p>';
  const cell = (r, t) => { const c = grRights(roles, r).filter((x) => x.on === t), whole = GR_DO.filter((d) => c.some((x) => x.do === d && !x.col)), part = GR_DO.filter((d) => !whole.includes(d) && c.some((x) => x.do === d)); return [...whole, ...part.map((d) => `${d} (${[...new Set(c.filter((x) => x.do === d).map((x) => x.col))].join(', ')})`)]; };
  return `<p class="ra-say">Everything that is not written here is forbidden.</p>${all.map((r) => { const rows = T.map((t) => [t, cell(r, t)]).filter((x) => x[1].length), g = grGroups(roles, r).slice(1); return `<p class="gr-who"><b>${esc(r)}</b>${g.length ? ` <small>member of ${g.map(esc).join(', ')}</small>` : ''}</p>${rows.length ? `<ul class="fd-list">${rows.map(([t, c]) => `<li><code>${esc(t)}</code>: ${c.map(esc).join(', ')}</li>`).join('')}</ul>` : '<p>may do nothing.</p>'}`; }).join('')}`;
}
const grBox = `<div class="sq-in"></div>`;
const grFail = (e) => { if (!e.say) console.warn(e); return `<div class="sq-err"><b>ERROR</b><span>${e.say || esc(e.message)}</span></div>`; };
const grTables = (t) => `<details class="fd-more gr-tables"><summary>Tables and views</summary><ul class="fd-list">${Object.entries(t).map(([n, c]) => `<li><code>${esc(n)}</code> (${c.map(esc).join(', ')})</li>`).join('')}</ul></details>`;

function mountGrantLab(el, b) {
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🔐 ${esc(b.title)} <small>(simulation)</small></span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="fd-in">${grBox}</div>${grTables(b.tables)}<div class="cw-bar"><button type="button" class="btn">Who may do what?</button></div><div class="ra-out fd-out" aria-live="polite"></div>`;
  const out = $('.fd-out', el), run = () => { try { out.innerHTML = grOut(ed.get(), b.tables); } catch (e) { out.innerHTML = grFail(e); } };
  const ed = sqlEditor($('.sq-in', el), 'SQL of the owner', run);
  ed.set(b.text);
  $('.cw-bar .btn', el).addEventListener('click', run);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { ed.set(b.examples[+x.dataset.ex][1]); run(); }));
}
function checkGrant(b, text) {
  let roles;
  try { roles = grRun(text, b.tables); } catch (e) { if (!e.say) throw e; return [{ ok: false, msg: `Your statements can be read. Now: ${e.say}` }]; }
  return [{ ok: true, msg: 'Your statements can be read.' }, ...b.must.map(([r, d, t, c, yes, msg]) => ({ ok: roles.has(r) && grMay(roles, r, d, t, c) === yes, msg }))];
}
function mountGrantExercise(el, b) {
  mountFdExercise(el, { ...b, ask: 'grant', check: checkGrant, extra: grTables(b.tables), sql: true });
}
