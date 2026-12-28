# Project 10 · A small database engine

You build a database that keeps its data in one file: rows in pages, a B+ tree to find them, and a log that survives a power failure. About 200 lines, no packages, and at the end you know what happens inside SQLite.

Finished, please only read them: `disk.js` (reads and writes bytes in a file), `changes.js` (the pages of one transaction, in memory), `nodes.js` (a node of the tree in a page), `testkit.js` (a disk that can lose its power).

| Step | You write | Check with |
| --- | --- | --- |
| 1 | `page.js`: rows in a page of 4,096 bytes | `node --test step1-page.test.js` |
| 2 | `btree.js`: find, range, insert with splits, remove | `node --test step2-btree.test.js` |
| 3 | `log.js`: write, read and repair | `node --test step3-log.test.js` |
| 4 | `engine.js`: the database with transactions | `node --test step4-engine.test.js` |

The comments in each file say exactly what every function must do. Do the steps in this order: step 4 uses all the others.

At the end:

- `node demo.js` puts 20,000 rows into your database and counts how many pages each question reads.
- `node crash.js` kills a program in the middle of its work, ten times, and counts the money afterwards.
- `node --test` runs everything.

Take a sheet of paper for step 1 and step 2, and draw the bytes and the tree. If a test of step 2 fails, print the nodes with `console.log(tree.nodes.list)`.

What this engine cannot do: SQL, several programs at the same time, and using the space of deleted rows again. The chapter in Web School has ideas for going on.
