# Project 8 · Optional: answers from the database

Your assistant chooses ferries from a list in its prompt. It cannot count, add up or compare well, and the list must stay short. A database is good at exactly that. In this optional step the model writes only a **query**. SQLite finds the answer, and your page shows the rows.

`safe-query.js` and `query-process.js` are the finished ones from chapter 117. In **ask-db.js**, write `askDatabase(question, { ask, file })`:

1. `file` is the public copy of the database. `ask({ system, message })` is async and gives an object `{ canAnswer, sql }`, as structured output does.
2. `system` holds your rules and the `CREATE TABLE` commands of the database. Do not type them: read them from `sqlite_schema` (column `sql`), so they are always right. `message` holds the question as JSON: `<question>"…"</question>`.
3. If `canAnswer` is not `true` or `sql` is not a text: return `FALLBACK`.
4. Run the query with `safeQuery(file, sql)`. If it gives an error, ask **once** more, with the same `system`. Add the SQL and the error to the message, so that the model can correct itself. After a second error: `FALLBACK`.
5. Return `{ canAnswer: true, sql, columns, rows, more }`.

Show the visitor the rows as a table, and the SQL in a `<details>` for everybody who wants to check it.

Check with `node --test`. You need no AI account and no key: the tests bring their own pretend model.
