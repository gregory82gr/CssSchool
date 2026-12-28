# 117 · Practice: how often is the answer right?

Two queries can look very different and be equally right. So do not compare the **text** of the SQL. Run both on the same data and compare the **rows**.

**1. `evals.js`**

- `sameRows(a, b, ordered = false)`: `a` and `b` are lists of rows, and each row is an array of values. Are they the same? Without `ordered`, the order of the rows does not matter, but how often a row appears does. The order of the columns always matters.
- `runDbEvals(db, cases, ask)`: a case is `{ question, sql, ordered }`, where `sql` is a query that you know to be right. `ask(question)` is async and gives the SQL of the model. The result is `{ passed, total, failed }`, and `failed` is a list of `{ question, sql, reason }` with one of these reasons:
  - `wrong rows`
  - `error: ` and the message, if the SQL does not run or `ask` throws. If there is no SQL, `sql` is `null`.

**2. `cases.js`**: write at least **five** cases for the tables of `kaiki.sql`. The tests try your cases on one good model, and on four that make a typical mistake:

- `counts-rows` counts bookings where somebody asks for seats;
- `inner-join` loses the islands that have no ferry;
- `ties` gives only one ferry when several leave at the same time;
- `forgets-null` does not find customers without a phone number.

Each must fail at least one of your cases, and the good one must pass all. The models know the questions in `models.js`: use their words. Write your own queries before you read theirs.

Check with `node --test`.
