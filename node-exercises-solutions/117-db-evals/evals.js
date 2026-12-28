export function sameRows(a, b, ordered = false) {
  const lines = (rows) => {
    const list = rows.map((row) => JSON.stringify(row));
    return JSON.stringify(ordered ? list : list.sort());
  };
  return lines(a) === lines(b);
}

const read = (db, sql) => db.prepare(sql).all().map((row) => Object.values(row));

// db: an open database. A row as an array: Object.values(row)
export async function runDbEvals(db, cases, ask) {
  const failed = [];
  for (const { question, sql: rightSql, ordered } of cases) {
    let sql = null;
    try {
      sql = await ask(question);
      if (!sameRows(read(db, sql), read(db, rightSql), ordered)) failed.push({ question, sql, reason: 'wrong rows' });
    } catch (err) {
      failed.push({ question, sql, reason: 'error: ' + err.message });
    }
  }
  return { passed: cases.length - failed.length, total: cases.length, failed };
}
