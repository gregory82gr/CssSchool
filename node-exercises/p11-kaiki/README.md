# Project 11 · Kaiki, from an empty folder

The last project of Web School: a client describes a ferry office, and you build its booking app with a database, an API and a page. The client's words and every step are in Web School, Project 11.

Steps 1, 2 and 5 are done in Web School itself. This folder is for the others:

| Step | You write | Check |
|---|---|---|
| 3 · The store | `store.js` | `node --test step3-store.test.js` |

You need Node.js 22.13 or newer. There is nothing to install.

What is ready for you:

- `schema.sql`: the tables, one possible answer to step 2. **Write your own first.**
- `seed.js`: `fill(db, firstDay, days)` puts ferries into the tables. The boats to Kea are very small, so that you can fill one.
- `clock.js`: `athensNow()`, the time at the harbour, such as `2027-08-15 07:25`.
- `testkit.js`: a database in memory for the tests, and a clock that stands still.
