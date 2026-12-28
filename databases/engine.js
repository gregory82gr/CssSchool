/* SQL in the page: the database that a learner can write to, and the SQL exercises.
   The database is the real SQLite, compiled for the browser (sql.js, in vendor/). It is loaded only
   when somebody runs a query, and works in a worker (worker.js).

   Blocks for the chapters:
     { type: 'sqllab', title, db, sql, examples: [[name, sql]], keep, height }
         a free place to try SQL. keep: true uses the learner's own database, saved in localStorage
         after every change; without it, every visit starts with a fresh one.
     { type: 'exercise', lang: 'sql', id, kind, title, db, task, sql, solution, hint, explain,
       ordered, probe, need: [[RegExp, message]], setup, test }
         ordered  the order of the rows counts too
         probe    for exercises that change data: a query that shows what must be the same afterwards
         tries    for exercises that make tables: [[SQL, allowed, message]], tried on the tables of the learner,
                  who may solve it in many ways; there is no comparison with the solution then. A fourth value,
                  a RegExp, is for a refusal by a trigger: its message must fit
         need     something the text of the answer must contain
         setup    more SQL for the start; test  SQL that makes the second, hidden set of data
   An answer is right when it gives the same rows as the solution, on the data the learner sees and on
   a second set of data, so a result typed in by hand does not pass.
   DBS holds the databases that a chapter can name in `db`, as `sql` or as a `file`. The chapters themselves are in level-*.js. */
window.DB_CHAPTERS = window.DB_CHAPTERS || {};

const DBS = {
  /* Level 1: one simple table, the timetable of data/timetable.json */
  routes: {
    title: 'The timetable: one table',
    sql: `CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  from_port TEXT NOT NULL,
  to_island TEXT NOT NULL,
  depart TEXT NOT NULL,
  hours REAL NOT NULL,
  price INTEGER NOT NULL,
  company TEXT NOT NULL
) STRICT;
INSERT INTO routes (from_port, to_island, depart, hours, price, company) VALUES
  ('Piraeus', 'Naxos', '07:25', 5.5, 39, 'Blue Star'),
  ('Piraeus', 'Naxos', '15:30', 3.5, 72, 'SeaJets'),
  ('Piraeus', 'Paros', '07:25', 4, 36, 'Blue Star'),
  ('Piraeus', 'Santorini', '07:00', 8, 49, 'Blue Star'),
  ('Piraeus', 'Syros', '08:00', 3, 31, 'Blue Star'),
  ('Piraeus', 'Mykonos', '07:30', 5, 42, 'Blue Star'),
  ('Piraeus', 'Crete', '21:00', 9, 40, 'ANEK'),
  ('Piraeus', 'Crete', '21:30', 9, 41, 'Minoan'),
  ('Rafina', 'Andros', '07:45', 2, 19, 'Golden Star'),
  ('Rafina', 'Tinos', '07:45', 4, 32, 'Golden Star'),
  ('Rafina', 'Mykonos', '09:00', 2.5, 68, 'SeaJets'),
  ('Lavrio', 'Kea', '08:00', 1, 13, 'Kea Lines');`,
    test: `UPDATE routes SET price = price + 3 WHERE id % 2 = 0;
DELETE FROM routes WHERE to_island = 'Paros';
INSERT INTO routes (from_port, to_island, depart, hours, price, company) VALUES
  ('Rafina', 'Naxos', '10:10', 3.25, 28, 'Fast Ferries'),
  ('Lavrio', 'Naxos', '17:45', 6, 27, 'Hellenic'),
  ('Rafina', 'Syros', '16:20', 2.25, 24, 'Fast Ferries'),
  ('Lavrio', 'Kythnos', '18:15', 1.75, 12, 'Hellenic');`,
  },
  /* Level 5: large enough that a plan matters */
  tickets: {
    sql: `CREATE TABLE tickets (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,
  island TEXT NOT NULL,
  seats INTEGER NOT NULL,
  price INTEGER NOT NULL
) STRICT;
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
INSERT INTO tickets (day, island, seats, price)
SELECT date('2025-01-01', '+' || (i * 7919 % 1000) || ' days'),
  CASE i * 31 % 10 WHEN 0 THEN 'Naxos' WHEN 1 THEN 'Paros' WHEN 2 THEN 'Santorini' WHEN 3 THEN 'Syros' WHEN 4 THEN 'Mykonos'
    WHEN 5 THEN 'Crete' WHEN 6 THEN 'Andros' WHEN 7 THEN 'Tinos' WHEN 8 THEN 'Kea' ELSE 'Ikaria' END,
  1 + i % 4, 10 + i * 37 % 60
FROM n;`,
    test: "DELETE FROM tickets WHERE id % 3 = 0; INSERT INTO tickets (day, island, seats, price) VALUES ('2027-07-01', 'Kea', 3, 12), ('2027-07-31', 'Kea', 2, 14), ('2027-08-01', 'Kea', 4, 11);",
  },
  /* Level 7: a small star schema for a data warehouse, 6,000 bookings of two summers */
  star: {
    title: 'A star: one table of facts, three dimensions',
    sql: `CREATE TABLE dim_day (
  day_id INTEGER PRIMARY KEY,
  date TEXT NOT NULL,
  weekday TEXT NOT NULL,
  month TEXT NOT NULL,
  year INTEGER NOT NULL
) STRICT;
CREATE TABLE dim_route (
  route_id INTEGER PRIMARY KEY,
  from_port TEXT NOT NULL,
  island TEXT NOT NULL,
  island_group TEXT NOT NULL,
  company TEXT NOT NULL
) STRICT;
CREATE TABLE dim_channel (
  channel_id INTEGER PRIMARY KEY,
  channel TEXT NOT NULL
) STRICT;
CREATE TABLE fact_bookings (
  day_id INTEGER NOT NULL REFERENCES dim_day (day_id),
  route_id INTEGER NOT NULL REFERENCES dim_route (route_id),
  channel_id INTEGER NOT NULL REFERENCES dim_channel (channel_id),
  seats INTEGER NOT NULL,
  amount INTEGER NOT NULL
) STRICT;
WITH RECURSIVE d(x) AS (SELECT '2026-06-01' UNION ALL SELECT date(x, '+1 day') FROM d WHERE x < '2027-08-31')
INSERT INTO dim_day
SELECT CAST(strftime('%Y%m%d', x) AS INTEGER), x,
  CASE strftime('%w', x) WHEN '0' THEN 'Sun' WHEN '1' THEN 'Mon' WHEN '2' THEN 'Tue' WHEN '3' THEN 'Wed' WHEN '4' THEN 'Thu' WHEN '5' THEN 'Fri' ELSE 'Sat' END,
  strftime('%Y-%m', x), CAST(strftime('%Y', x) AS INTEGER)
FROM d WHERE strftime('%m', x) BETWEEN '06' AND '08';
INSERT INTO dim_route VALUES
  (1, 'Piraeus', 'Naxos', 'Cyclades', 'Blue Star'), (2, 'Piraeus', 'Naxos', 'Cyclades', 'SeaJets'),
  (3, 'Piraeus', 'Paros', 'Cyclades', 'Blue Star'), (4, 'Piraeus', 'Santorini', 'Cyclades', 'Blue Star'),
  (5, 'Rafina', 'Mykonos', 'Cyclades', 'SeaJets'), (6, 'Lavrio', 'Kea', 'Cyclades', 'Kea Lines'),
  (7, 'Piraeus', 'Crete', 'Crete', 'ANEK'), (8, 'Piraeus', 'Crete', 'Crete', 'Minoan'),
  (9, 'Piraeus', 'Aegina', 'Saronic', 'Saronic Ferries'), (10, 'Piraeus', 'Hydra', 'Saronic', 'SeaJets');
INSERT INTO dim_channel VALUES (1, 'web'), (2, 'phone'), (3, 'agency');
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 6000),
  k AS (SELECT i, i * 7919 % 184 AS day_no, 1 + i * 31 % 101 % 10 AS route_id, 1 + (i * 17 % 23 > 14) + (i * 17 % 23 > 18) AS channel_id, 1 + i * 13 % 17 % 4 AS seats FROM n),
  days AS (SELECT day_id, ROW_NUMBER() OVER (ORDER BY day_id) - 1 AS day_no FROM dim_day)
INSERT INTO fact_bookings
SELECT day_id, route_id, channel_id, seats, seats * (CASE route_id WHEN 1 THEN 39 WHEN 2 THEN 72 WHEN 3 THEN 36 WHEN 4 THEN 49 WHEN 5 THEN 68 WHEN 6 THEN 13 WHEN 7 THEN 40 WHEN 8 THEN 41 WHEN 9 THEN 12 ELSE 35 END + (day_id > 20270000) * 2)
FROM k JOIN days USING (day_no);`,
    test: "DELETE FROM fact_bookings WHERE rowid % 5 = 0; UPDATE dim_route SET company = 'ANEK' WHERE route_id = 8; INSERT INTO fact_bookings VALUES (20270701, 9, 3, 40, 200), (20260815, 6, 2, 7, 95), (20270703, 7, 2, 30, 990);",
  },
  empty: { sql: '', test: '' },
  /* Level 2: all bookings in one table that repeats itself, before it is split */
  sales: {
    sql: `CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,
  island TEXT NOT NULL,
  company TEXT NOT NULL,
  customer TEXT NOT NULL,
  email TEXT NOT NULL,
  seats INTEGER NOT NULL,
  price INTEGER NOT NULL,
  stars INTEGER
) STRICT;
INSERT INTO sales (day, island, company, customer, email, seats, price, stars) VALUES
  ('2027-07-02', 'Naxos', 'Blue Star', 'Eleni Pappa', 'eleni@example.com', 2, 39, 5),
  ('2027-07-02', 'Tinos', 'Golden Star', 'Nikos Vlachos', 'nikos@example.com', 1, 32, 4),
  ('2027-07-03', 'Naxos', 'SeaJets', 'Maria Kosta', 'maria@example.com', 1, 72, NULL),
  ('2027-07-03', 'Santorini', 'Blue Star', 'Nikos Vlachos', 'nikos@example.com', 2, 49, 5),
  ('2027-07-04', 'Naxos', 'Blue Star', 'Eleni Pappa', 'eleni@example.com', 2, 39, 4),
  ('2027-07-04', 'Kea', 'Kea Lines', 'Petros Lamprou', 'petros@example.com', 4, 13, 3),
  ('2027-07-05', 'Mykonos', 'SeaJets', 'Maria Kosta', 'maria@example.com', 2, 68, 2),
  ('2027-07-05', 'Paros', 'Blue Star', 'Ioanna Fotiou', 'ioanna@example.com', 3, 36, NULL),
  ('2027-07-06', 'Naxos', 'Blue Star', 'Petros Lamprou', 'petros@example.com', 1, 39, 5),
  ('2027-07-06', 'Andros', 'Golden Star', 'Eleni Pappa', 'eleni.p@example.com', 2, 19, 4),
  ('2027-07-07', 'Santorini', 'Blue Star', 'Ioanna Fotiou', 'ioanna@example.com', 2, 49, NULL),
  ('2027-07-07', 'Crete', 'Minoan', 'Nikos Vlachos', 'nikos@example.com', 1, 41, 4),
  ('2027-07-08', 'Paros', 'Blue Star', 'Maria Kosta', 'maria@example.com', 2, 36, 5),
  ('2027-07-08', 'Tinos', 'Golden Star', 'Ioanna Fotiou', 'ioanna@example.com', 1, 32, 3);`,
    test: `UPDATE sales SET seats = seats + 1 WHERE id % 3 = 0;
UPDATE sales SET stars = NULL WHERE id IN (4, 13);
DELETE FROM sales WHERE id = 6;
INSERT INTO sales (day, island, company, customer, email, seats, price, stars) VALUES
  ('2027-07-09', 'Ikaria', 'Hellenic', 'Andreas Rallis', 'andreas@example.com', 6, 44, 1),
  ('2027-07-09', 'Mykonos', 'SeaJets', 'Andreas Rallis', 'andreas@example.com', 3, 68, 4),
  ('2027-07-10', 'Tinos', 'Golden Star', 'Andreas Rallis', 'andreas@example.com', 5, 32, NULL);`,
  },
  /* From Level 2 on: the same office with five tables that belong together */
  kaiki: {
    file: 'data/kaiki.sql',
    test: `INSERT INTO islands VALUES (11, 'Milos', 'Cyclades'), (12, 'Samos', 'North Aegean');
INSERT INTO routes VALUES (13, 'Piraeus', 10, 1, '17:00', 7, 44, 900), (14, 'Rafina', 1, 5, '08:10', 4.5, 45, 700);
INSERT INTO customers VALUES (7, 'Sofia Mela', 'sofia@example.com', NULL), (8, 'Eleni Pappa', 'pappa@example.com', '210 555 0108');
INSERT INTO bookings VALUES (15, 13, 7, '2027-07-09', 3), (16, 14, 8, '2027-07-09', 1), (17, 7, 8, '2027-07-10', 2), (18, 1, 7, '2027-07-10', 5);
UPDATE customers SET phone = NULL WHERE id = 3;
DELETE FROM bookings WHERE id IN (6, 9);`,
  },
};

/* What a box or an exercise starts with; hidden adds the second set of data */
const dbStart = (b, hidden) => ({ file: DBS[b.db].file, sql: (DBS[b.db].sql || '') + (b.setup || '') + (hidden ? b.test ?? DBS[b.db].test : '') });

/* ---------- One database in one worker ---------- */
const SQL_LIMIT = 5000; /* milliseconds, once SQLite is loaded */
class SqlBox {
  constructor() { this.worker = null; this.calls = new Map(); this.n = 0; }
  send(msg, limit) {
    if (!this.worker) {
      this.worker = new Worker('databases/worker.js');
      this.worker.onmessage = ({ data }) => { const c = this.calls.get(data.id); if (c) { this.calls.delete(data.id); clearTimeout(c.timer); data.failed ? c.no(new Error(data.failed)) : c.ok(data); } };
      this.worker.onerror = (e) => { e.preventDefault(); this.close(new Error('SQLite could not be loaded. Check your connection and try again.')); };
    }
    const id = ++this.n;
    return new Promise((ok, no) => {
      const timer = limit && setTimeout(() => this.close(Object.assign(new Error('slow'), { slow: true })), limit);
      this.calls.set(id, { ok, no, timer });
      this.worker.postMessage({ id, ...msg });
    });
  }
  open(start) { return this.send({ op: 'open', ...start }); }
  run(sql, bytes = false) { return this.send({ op: 'run', sql, bytes }, SQL_LIMIT); }
  close(why) {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    const open = [...this.calls.values()];
    this.calls.clear();
    open.forEach((c) => { clearTimeout(c.timer); c.no(why || new Error('closed')); });
  }
}

/* ---------- The learner's own database, as text in localStorage ---------- */
const MyDB = {
  KEY: 'web-school-db',
  LIMIT: 2 * 1024 * 1024, /* characters: the browser gives all pages of this address about 5 MB together */
  load() {
    try {
      const text = localStorage.getItem(this.KEY);
      return text ? Uint8Array.from(atob(text), (c) => c.charCodeAt(0)) : null;
    } catch (e) { return null; }
  },
  /* Returns '' when it is saved, or the reason why not */
  save(bytes) {
    let text = '';
    for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    text = btoa(text);
    if (text.length > this.LIMIT) return 'Your database is now too big to be saved here. Download it, or delete some rows.';
    try { localStorage.setItem(this.KEY, text); return ''; } catch (e) { return 'This browser did not save the database: its storage is full or switched off. Download it to keep it.'; }
  },
  forget() { try { localStorage.removeItem(this.KEY); } catch (e) { /* nothing was saved */ } },
};

/* ---------- Words: colours, results, errors ---------- */
const SQL_WORDS = 'SELECT|FROM|WHERE|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|ASC|DESC|DISTINCT|AS|AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|EXISTS|CASE|WHEN|THEN|ELSE|END|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|VIEW|INDEX|TRIGGER|DROP|ALTER|ADD|COLUMN|RENAME|TO|PRIMARY|FOREIGN|KEY|REFERENCES|UNIQUE|CHECK|DEFAULT|STRICT|INTEGER|TEXT|REAL|BLOB|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|ON|USING|UNION|ALL|INTERSECT|EXCEPT|WITH|RECURSIVE|OVER|PARTITION|BEGIN|COMMIT|ROLLBACK|TRANSACTION|EXPLAIN|QUERY|PLAN|PRAGMA|RETURNING|IF';
function highlightSQL(src) {
  const re = new RegExp(`(--[^\\n]*|/\\*[\\s\\S]*?\\*/)|('(?:''|[^'])*')|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${SQL_WORDS})\\b`, 'gi');
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index)) + `<span class="${m[1] ? 'tok-com' : m[2] ? 'tok-val' : m[3] ? 'tok-num' : 'tok-key'}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}

const SHOWN = 100;
const sqlCell = (v) => (v === null ? '<td class="sq-null">NULL</td>' : v instanceof Uint8Array ? `<td class="sq-null">${v.length} bytes</td>` : `<td${typeof v === 'number' ? ' class="sq-num"' : ''}>${esc(String(v))}</td>`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
function sqlTable(r, label = 'Result') {
  if (!r.columns.length) {
    const said = { INSERT: 'added', UPDATE: 'changed', DELETE: 'deleted' }[r.word];
    return `<p class="sq-said">✓ ${said ? `${plural(r.changes, 'row')} ${said}` : `${esc(r.word)}: done`}</p>`;
  }
  return `<div class="sq-tab" tabindex="0" role="region" aria-label="${esc(label)}"><table><thead><tr>${r.columns.map((c, i) => `<th scope="col"${r.rows.length && typeof r.rows[0][i] === 'number' ? ' class="sq-num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${r.rows.slice(0, SHOWN).map((row) => `<tr>${row.map(sqlCell).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="sq-said">${r.more ? `More than ${r.rows.length} rows` : r.rows.length ? plural(r.rows.length, 'row') : 'No rows: nothing in the table fits'}${r.rows.length > SHOWN ? `, the first ${SHOWN} are shown` : ''}</p>`;
}
/* SQLite's own message stays, with a line in plain English under it */
const SQL_HELP = [
  [/^near "(.*)": syntax error/s, (m) => `SQLite could not read the text at <code>${esc(m[1])}</code>. The mistake is there or just before it: a misspelled word, a missing comma, or clauses in the wrong order.`],
  [/^incomplete input/, () => 'The statement stops too early. Is a bracket or a part at the end missing?'],
  [/^unrecognized token: "(.*)"?/s, () => 'There is a sign here that SQL does not know, or a text without its closing quote <code>\'</code>.'],
  [/^no such column: "?([^"\s]+)"?/, (m) => `No column has the name <code>${esc(m[1])}</code>. Check the spelling. If you mean a text, put it in single quotes: <code>'${esc(m[1])}'</code>.`],
  [/^no such table: (.*)/, (m) => `There is no table with the name <code>${esc(m[1])}</code>. The names are in the list “Tables”.`],
  [/^no such function: (.*)/, (m) => `SQLite has no function <code>${esc(m[1])}</code>. Check the spelling.`],
  [/^table (.*) already exists/, (m) => `You already have a table <code>${esc(m[1])}</code>. Choose another name, or remove it first with <code>DROP TABLE</code>.`],
  [/^ambiguous column name: (.*)/, (m) => `More than one table has a column <code>${esc(m[1])}</code>. Say which one you mean: <code>table.${esc(m[1])}</code>.`],
  [/^UNIQUE constraint failed: (.*)/, (m) => `<code>${esc(m[1])}</code> must be different in every row, and this value is there already.`],
  [/^NOT NULL constraint failed: (.*)/, (m) => `<code>${esc(m[1])}</code> must have a value.`],
  [/^CHECK constraint failed: (.*)/s, (m) => `The table has a rule, <code>${esc(m[1])}</code>, and this value breaks it.`],
  [/^FOREIGN KEY constraint failed/, () => 'This row points to a row that does not exist, or another row still points to the one you want to remove.'],
  [/^cannot store (\w+) value in (\w+) column (.*)/, (m) => `The column <code>${esc(m[3])}</code> takes only ${esc(m[2])} values.`],
  [/^table (\S+) has (\d+) columns? but (\d+) values/, (m) => `The table has ${plural(+m[2], 'column')}, but you gave ${plural(+m[3], 'value')}. Name the columns you fill: <code>INSERT INTO ${esc(m[1])} (…) VALUES (…)</code>.`],
  [/^(\d+) values for (\d+) columns/, (m) => `You named ${plural(+m[2], 'column')}, but gave ${plural(+m[1], 'value')}.`],
  [/^misuse of aggregate/, () => 'A function such as <code>COUNT()</code> cannot stand here. A condition about groups belongs in <code>HAVING</code>, not in <code>WHERE</code>.'],
];
function sqlError(e) {
  if (e.slow) return `<div class="sq-err"><b>Stopped after ${SQL_LIMIT / 1000} seconds</b><span>This query did not come to an end. Nothing of it was kept.</span></div>`;
  let help = '';
  for (const [re, say] of SQL_HELP) { const m = e.message.match(re); if (m) { help = say(m); break; } }
  return `<div class="sq-err"><b>${esc(e.message)}</b>${help ? `<span>${help}</span>` : ''}${e.n > 1 ? `<span>This was statement ${e.n}. The ones before it did run.</span>` : ''}</div>`;
}
const sqlOut = (out) => (out.results.map((r) => sqlTable(r)).join('') + (out.error ? sqlError(out.error) : '')) || '<p class="sq-said">There is no statement here yet.</p>';
const sqlSchema = (list) => (list.length ? list.map((t) => `<li><b>${esc(t.name)}</b> <small>${t.type === 'view' ? 'view, ' : ''}${t.count === null ? '' : plural(t.count, 'row')}</small><ul>${t.columns.map((c) => `<li><code>${esc(c.name)}</code> <small>${esc(c.type)}${c.pk ? ' · primary key' : ''}${c.to ? ` → ${esc(c.to)}` : ''}</small></li>`).join('')}</ul></li>`).join('') : '<li>No tables yet</li>');

/* A code box for SQL: Ctrl+Enter runs, and Tab moves on to the button, as in a form */
function sqlEditor(box, label, onRun) {
  const id = 'sq' + Math.random().toString(36).slice(2, 8);
  box.innerHTML = `<label class="pg-label" for="${id}">${esc(label)}</label><textarea id="${id}" class="sq-edit" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>`;
  const t = $('textarea', box);
  /* Phones like to turn ' into a curly quote, which SQL does not know */
  const straight = () => {
    if (!/[‘’“”]/.test(t.value)) return;
    const at = t.selectionStart;
    t.value = t.value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    t.setSelectionRange(at, at);
  };
  const fit = () => { t.rows = Math.min(20, Math.max(4, t.value.split('\n').length + 1)); };
  t.addEventListener('input', () => { straight(); fit(); });
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); } });
  return { get: () => t.value, set: (v) => { t.value = v; fit(); }, focus: () => t.focus() };
}

/* ---------- Block: a free place to try SQL ---------- */
function mountSqlLab(el, b) {
  const start = dbStart(b);
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🗄️ ${esc(b.title)}</span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="sq-io"><div class="sq-in"></div>
      <details class="sq-schema" ${innerWidth >= 760 ? 'open' : ''}><summary>Tables</summary><ul></ul></details></div>
    <div class="cw-bar"><button type="button" class="btn sq-run">Run</button>${b.keep ? '<button type="button" class="small-btn sq-save">Download the database</button>' : ''}<button type="button" class="small-btn sq-new">${b.keep ? 'Start with a new database' : 'Start again'}</button></div>
    ${b.keep ? '<p class="sq-state" role="status"></p>' : ''}
    <div class="sq-out" aria-live="polite"></div>`;
  const out = $('.sq-out', el), stateLine = $('.sq-state', el), list = $('.sq-schema ul', el);
  let box = new SqlBox(), bytes = null, opened = null, busy = false, armed = false;
  CLEANUP.push(() => box.close());
  const tell = (text) => { if (stateLine) stateLine.textContent = text; };
  const open = () => {
    if (opened) return opened;
    bytes = bytes || (b.keep && MyDB.load());
    opened = (bytes ? box.open({ bytes }).catch((e) => { if (e.message === 'closed' || !box.worker) throw e; bytes = null; tell('Your saved database could not be read, so this is a new one.'); return box.open(start); }) : box.open(start))
      .then((r) => { list.innerHTML = sqlSchema(r.schema); });
    opened.catch(() => { opened = null; });
    return opened;
  };
  const run = async () => {
    if (busy) return;
    busy = true;
    const wait = setTimeout(() => { out.innerHTML = '<p class="sq-said">Working…</p>'; }, 250);
    try {
      await open();
      const r = await box.run(ed.get(), true);
      if (r.bytes) {
        bytes = r.bytes;
        if (b.keep) tell(MyDB.save(bytes) || `Saved in this browser · ${Math.max(1, Math.round(bytes.length / 1024))} KB`);
      }
      list.innerHTML = sqlSchema(r.schema);
      out.innerHTML = sqlOut(r);
    } catch (e) {
      opened = null; /* the next run opens the last good state again */
      if (e.message !== 'closed') out.innerHTML = sqlError(e);
    }
    clearTimeout(wait);
    busy = false;
  };
  const ed = sqlEditor($('.sq-in', el), 'SQL', run);
  ed.set(b.sql || '');
  if (b.keep) tell(MyDB.load() ? 'This is your own database, as you left it.' : 'This is your own database. Every change is saved in this browser.');
  $('.sq-run', el).addEventListener('click', run);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { ed.set(b.examples[+x.dataset.ex][1]); run(); }));
  const again = $('.sq-new', el);
  again.addEventListener('click', () => {
    if (b.keep && MyDB.load() && !armed) { armed = true; again.textContent = 'Click again: your changes will be lost'; return; }
    armed = false;
    if (b.keep) { MyDB.forget(); again.textContent = 'Start with a new database'; tell('This is a new database.'); }
    box.close(); bytes = null; opened = null; busy = false;
    ed.set(b.sql || ''); out.innerHTML = '';
    open().catch(() => {});
  });
  if (b.keep) $('.sq-save', el).addEventListener('click', async () => {
    try {
      if (!bytes) { await open(); bytes = (await box.run('PRAGMA user_version = 1', true)).bytes; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.sqlite3' }));
      a.download = 'kaiki.sqlite';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { out.innerHTML = sqlError(e); }
  });
  /* The list of tables is useful before the first query, so SQLite loads when the box comes near */
  const near = new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) { near.disconnect(); open().catch(() => {}); } }, { rootMargin: '200px' });
  near.observe(el);
  CLEANUP.push(() => near.disconnect());
}

/* ---------- Block: an SQL exercise ---------- */
const sqlKey = (row) => JSON.stringify(row.map((v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v instanceof Uint8Array ? [...v] : v)));
const lastTable = (out) => [...out.results].reverse().find((r) => r.columns.length);
function sameRows(a, b, ordered) {
  const x = a.rows.map(sqlKey), y = b.rows.map(sqlKey);
  if (!ordered) { x.sort(); y.sort(); }
  return x.length === y.length && x.every((v, i) => v === y[i]);
}
/* Runs one text on a fresh database and gives back its result and, for changes, the answer of the probe */
async function sqlTry(b, sql, hidden) {
  const box = new SqlBox();
  try {
    await box.open(dbStart(b, hidden));
    const out = await box.run(sql);
    const after = b.probe && !out.error ? await box.run(b.probe) : null;
    return { out, table: b.probe ? after && !after.error && lastTable(after) : lastTable(out), error: out.error };
  } catch (e) {
    if (!e.slow) throw e;
    return { error: e, table: null };
  } finally { box.close(); }
}
/* Exercises that make tables: the tables are tried out, whatever they look like */
async function checkTries(b, sql) {
  const box = new SqlBox(), res = [];
  try {
    await box.open(dbStart(b));
    const { error } = await box.run(sql);
    res.push({ ok: !error, msg: error ? `Your SQL runs without an error. Now: <code>${esc(error.message)}</code>` : 'Your SQL runs without an error.' });
    for (const [text, allowed, msg, why = /constraint|cannot store/] of b.tries) {
      await box.run('SAVEPOINT one_try');
      const { error: e, results } = await box.run(text);
      await box.run('ROLLBACK TO one_try; RELEASE one_try');
      /* A row must be refused by a rule, and not because a table or a column is missing */
      const ok = allowed ? !e && results.every((r) => !r.columns.length || r.rows.length) : !!e && why.test(e.message);
      res.push({ ok, msg: msg + (allowed && e ? ` Now: <code>${esc(e.message)}</code>` : '') });
    }
  } catch (e) {
    if (!e.slow) throw e;
    res.push({ ok: false, msg: 'Your SQL comes to an end.' });
  } finally { box.close(); }
  return res;
}
async function checkSql(b, sql) {
  if (b.tries) return checkTries(b, sql);
  const mine = await sqlTry(b, sql), good = await sqlTry(b, b.solution);
  const res = [{ ok: !mine.error, msg: mine.error ? `Your SQL runs without an error. Now: <code>${esc(mine.error.slow ? 'it does not come to an end' : mine.error.message)}</code>` : 'Your SQL runs without an error.' }];
  const m = mine.table, g = good.table;
  if (b.probe) {
    res.push({ ok: !!m && sameRows(m, g, true), msg: b.probeMsg || 'Afterwards, the table holds exactly the right rows, and nothing else has changed.' });
  } else {
    const names = (t) => t.columns.map((c) => c.toLowerCase()).join(', ');
    res.push({ ok: !!m && (b.names ? names(m) === names(g) : m.columns.length === g.columns.length), msg: `The result has the ${b.names || g.columns.length > 1 ? 'columns' : 'column'} ${g.columns.map((c) => `<code>${esc(c)}</code>`).join(', ')}${g.columns.length > 1 ? ', in this order' : ''}.` });
    res.push({ ok: !!m && sameRows(m, g), msg: `The result has the right ${g.rows.length === 1 ? 'row' : `${g.rows.length} rows`}.` });
    if (b.ordered) res.push({ ok: !!m && sameRows(m, g, true), msg: 'The rows are in the right order.' });
  }
  for (const [re, msg] of b.need || []) res.push({ ok: re.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, '')), msg });
  if (res.every((r) => r.ok)) {
    const m2 = await sqlTry(b, sql, true), g2 = await sqlTry(b, b.solution, true);
    res.push({ ok: !!m2.table && sameRows(m2.table, g2.table, b.ordered || b.probe), msg: 'It is still right when the data in the table is different.' });
  }
  return res;
}
function mountSqlExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.classList.add('sq-exercise');
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}</div>
    ${b.kind === 'target' ? '<div class="pg-label">🎯 Target: your query must give this table</div><div class="sq-out sq-target"><p class="sq-said">Loading…</p></div>' : ''}
    <div class="sq-io"><div class="sq-in"></div><details class="sq-schema"><summary>Tables</summary><ul></ul></details></div>
    <div class="ex-actions">
      <button type="button" class="small-btn sq-run">Run</button>
      <button type="button" class="btn check">Check my answer</button>
      ${b.hint ? '<button type="button" class="small-btn hint-btn" aria-expanded="false">Hint</button>' : ''}
      <button type="button" class="small-btn sol-btn">Show the solution</button>
      <button type="button" class="small-btn reset">Start again</button>
    </div>
    <div class="hint-box" hidden></div>
    <div class="sq-out sq-mine" aria-live="polite"></div>
    <div class="report" aria-live="polite"></div>`;
  const mine = $('.sq-mine', el), report = $('.report', el), slot = $('.solved-slot', el);
  const paintSolved = () => { slot.innerHTML = state.ex && state.ex[b.id] ? '<span class="pill good">✓ Solved</span>' : ''; };
  paintSolved();
  const lost = (e) => { report.innerHTML = `<p class="results-summary bad">${esc(e.message)}</p>`; };
  const list = $('.sq-schema ul', el);
  const run = async () => {
    report.innerHTML = '';
    try {
      const t = await sqlTry(b, ed.get());
      if (b.tries && t.out) { list.innerHTML = sqlSchema(t.out.schema); $('.sq-schema', el).open = true; }
      mine.innerHTML = t.error && !t.out ? sqlError(t.error) : sqlOut(t.out) + (b.probe && t.table ? `<p class="sq-said"><b>The table afterwards:</b></p>${sqlTable(t.table, 'The table afterwards')}` : '');
    } catch (e) { lost(e); }
  };
  const ed = sqlEditor($('.sq-in', el), 'Your SQL', run);
  ed.set(b.sql);
  $('.sq-run', el).addEventListener('click', run);
  $('.check', el).addEventListener('click', async () => {
    mine.innerHTML = '';
    report.innerHTML = '<p class="results-summary">Checking…</p>';
    let res;
    try { res = await checkSql(b, ed.get()); } catch (e) { lost(e); return; }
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
      <pre class="code" tabindex="0"><code>${highlightSQL(b.solution)}</code></pre>${b.explain ? `<p>${b.explain}</p>` : ''}
      <p><button type="button" class="small-btn use-sol">Put it in the editor</button></p></div>`;
    $('.use-sol', report).addEventListener('click', () => ed.set(b.solution));
  });
  $('.reset', el).addEventListener('click', () => { ed.set(b.sql); report.innerHTML = ''; mine.innerHTML = ''; });
  /* The target and the list of tables come from the database itself, when the exercise comes near */
  const near = new IntersectionObserver((seen) => {
    if (!seen.some((x) => x.isIntersecting)) return;
    near.disconnect();
    const box = new SqlBox();
    box.open(dbStart(b)).then((r) => { list.innerHTML = sqlSchema(r.schema); return b.kind === 'target' ? box.run(b.solution) : null; })
      .then((r) => { if (r) $('.sq-target', el).innerHTML = sqlTable(lastTable(r), 'Target'); }).catch(() => {}).finally(() => box.close());
  }, { rootMargin: '200px' });
  near.observe(el);
  CLEANUP.push(() => near.disconnect());
}
