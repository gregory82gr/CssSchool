// Started by safe-query.js as a program of its own: gets one job, sends one answer
import { DatabaseSync } from 'node:sqlite';

function runQuery({ file, sql, maxRows }) {
  if (!/^\s*(SELECT|WITH)\b/i.test(sql)) return { error: 'Only SELECT is allowed.' };
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const statement = db.prepare(sql);
    const columns = statement.columns().map((c) => c.name);
    const rows = [];
    let more = false;
    for (const row of statement.iterate()) {
      if (rows.length === maxRows) { more = true; break; }
      rows.push(Object.values(row));
    }
    return { columns, rows, more };
  } catch (err) {
    return { error: err.message };
  } finally {
    db.close();
  }
}

process.once('message', (job) => process.send(runQuery(job), () => process.disconnect()));
