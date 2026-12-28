/* The real SQLite (vendor/sql-wasm.*), in a worker, so that a query that never ends cannot freeze the page:
   the page waits a few seconds and then stops the whole worker (see SqlBox in engine.js).
   One worker holds one database. Messages: { id, op: 'open' | 'run', … } → { id, … }. */
importScripts('../vendor/sql-wasm.js');
const ready = initSqlJs({ locateFile: (f) => '../vendor/' + f });
const MAX = 1000; /* rows that are read for one result */
let db = null;

const ONLY_READS = /^(select|values|explain|with)\b/i;
const bare = (sql) => sql.replace(/^(\s+|--[^\n]*(\n|$)|\/\*[\s\S]*?\*\/)+/, '');
const one = (sql) => db.exec(sql)[0].values[0][0];

async function open(SQL, { bytes, file, sql }) {
  if (file) {
    const r = await fetch('../' + file);
    if (!r.ok) throw new Error('The data could not be loaded. Check your connection and try again.');
    sql = await r.text() + (sql || '');
  }
  if (db) db.close();
  db = new SQL.Database(bytes);
  if (!bytes) db.run('PRAGMA page_size = 1024'); /* small pages: a small database stays small in localStorage */
  db.run('PRAGMA foreign_keys = ON');
  if (sql) db.exec(sql);
  one('PRAGMA schema_version'); /* fails here if the bytes are not a database */
}

/* Runs the statements one after the other and stops at the first error, as every SQL tool does */
function run(sql) {
  const results = [];
  let error = null, changed = false, n = 0;
  const it = db.iterateStatements(sql);
  try {
    for (;;) {
      n++;
      const next = it.next();
      if (next.done) break;
      const st = next.value, text = bare(st.getSQL()), before = one('SELECT total_changes()');
      const columns = st.getColumnNames(), rows = [];
      let more = false;
      while (st.step()) { if (rows.length === MAX) { more = true; break; } if (columns.length) rows.push(st.get()); }
      st.reset();
      const changes = one('SELECT total_changes()') - before;
      if (changes || !ONLY_READS.test(text)) changed = true;
      results.push({ word: (text.match(/^(?:(?:CREATE|DROP|ALTER)\s+)?\w+/i) || [''])[0].toUpperCase(), columns, rows, more, changes: changes && one('SELECT changes()') }); /* without the rows that ON DELETE CASCADE took along */
    }
  } catch (e) {
    error = { message: e.message, n };
  }
  return { results, error, changed };
}

/* SQLite allows one transaction at a time, so a BEGIN that is refused means that one is open */
function inTransaction() {
  try { db.run('BEGIN'); db.run('ROLLBACK'); return false; } catch (e) { return true; }
}

/* Tables and views with their columns, for the list beside the editor */
function schema() {
  const list = db.exec("SELECT name, type FROM sqlite_schema WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type, rowid");
  return !list.length ? [] : list[0].values.map(([name, type]) => {
    const q = '"' + name.replace(/"/g, '""') + '"';
    try {
      const cols = db.exec(`PRAGMA table_info(${q})`)[0].values, fks = db.exec(`PRAGMA foreign_key_list(${q})`);
      const to = Object.fromEntries((fks[0] ? fks[0].values : []).map((f) => [f[3], f[2]]));
      return { name, type, count: one(`SELECT count(*) FROM ${q}`), columns: cols.map((c) => ({ name: c[1], type: c[2], pk: !!c[5], to: to[c[1]] || '' })) };
    } catch (e) { return { name, type, count: null, columns: [] }; }
  });
}

onmessage = async ({ data }) => {
  try {
    const SQL = await ready;
    if (data.op === 'open') { await open(SQL, data); postMessage({ id: data.id, schema: schema() }); return; }
    const out = run(data.sql);
    /* An open transaction is not saved: only what was committed belongs in the file, and export() would end it */
    if (out.changed && data.bytes && !inTransaction()) { out.bytes = db.export(); db.run('PRAGMA foreign_keys = ON'); }
    postMessage({ id: data.id, ...out, schema: schema() });
  } catch (e) {
    postMessage({ id: data.id, failed: String((e && e.message) || e) });
  }
};
