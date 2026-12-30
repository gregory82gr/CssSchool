// Started by safe-query.js as a program of its own: gets one job, sends one answer
import { DatabaseSync } from 'node:sqlite';

function runQuery({ file, sql, maxRows }) {
  // This version trusts everything
  const db = new DatabaseSync(file);
  const statement = db.prepare(sql);
  const columns = statement.columns().map((c) => c.name);
  const rows = statement.all().map((row) => Object.values(row));
  db.close();
  return { columns, rows, more: false };
}

process.once('message', (job) => process.send(runQuery(job), () => process.disconnect()));
