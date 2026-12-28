# 117 · Practice: run a query that you did not write

A model wrote this SQL. You have not seen it. Build the fences around it.

**1. `public-copy.js`**: `makePublicCopy(from, to)` makes a new database file `to` with only what the assistant may know. It has three tables, all taken from the database `from`:

- `islands` (`id`, `name`, `region`),
- `ferries` (`id`, `from_port`, `island`, `company`, `depart`, `hours`, `price`, `seats`), with the **names** of the island and of the company,
- `booked_seats` (`ferry_id`, `day`, `seats`): one row for each ferry and day, with the sum of the seats.

There are no customers in it. What is not in the file cannot leak. If the file `to` exists already, it is replaced.

**2. `query-process.js`** is a small program of its own. `runQuery({ file, sql, maxRows })` returns:

- `{ columns, rows, more }`: the names of the columns, at most `maxRows` rows as **arrays**, and `more: true` if there were more rows;
- `{ error }`: a text, if the query is refused or wrong.

Open the file with `readOnly: true`. Allow only a text that starts with `SELECT` or `WITH`; for anything else return the error `Only SELECT is allowed.`. Read the rows one by one with `iterate()`, so that a query with a million rows does not fill the memory.

**3. `safe-query.js`** is ready, but read it. It starts the program and ends it after two seconds. `node:sqlite` works without a break, so a query that never ends would stop your whole server. A thread (`Worker`) does not help: Node.js cannot stop a thread in the middle of a query. A process can always be stopped from outside.

Check with `node --test`.
