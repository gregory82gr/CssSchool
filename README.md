# Web School · HTML, CSS, JavaScript, TypeScript, Node.js & SQL

A free course in clear, simple English that teaches HTML, CSS, JavaScript, TypeScript, Node.js, SQL and databases, with responsive design in every chapter.

- **Seven levels**, from first web page to modern, accessible, type-safe apps, then the server side with Node.js and a REST API, shipping it (DevTools, Git, security, going online), and finally **under the hood**: how the internet carries it all, with live 3D packet models (three.js) and real headers decoded byte by byte. Level 7, **Databases**, covers two university courses: design with ER diagrams and normal forms, and the inside of a DBMS. Level 6, **Build with AI**, explains how language models work, how to write good prompts and specs, how to check the code that comes back, how to build a feature with a coding agent, and how to call the Claude API from your own server and make the result safe. No AI account or key is needed; whoever wants to try the real Claude uses their own key, on their own computer.
- Most chapters have a build-along, a live playground with phone, tablet and desktop previews, three automatically checked exercises, a quiz and takeaways.
- Every chapter also has an animation in steps (“See it move”) and a warm-up that is solved with taps, before the exercises.
- Eleven projects, from a personal profile page to a ferry timetable app that works offline and is written in TypeScript, the Node.js REST API behind it, the whole app in Git, made safe and put online, a trace of its real packets, layer by layer, an AI assistant that answers questions about the ferries, the design of a database for a client, a small database engine with a B+ tree and a log, and finally the whole Kaiki app from a client's words and an empty folder: database, API, page and deployment.
- Extra pages: Responsive Lab, Glossary, Help, About, and Set up your computer (an install guide for Node.js and Git on Windows, macOS and Linux).

## Run it

The course is `index.html`; the animations and warm-ups are in `guided/`. Serve the folder over HTTP (the examples load images, media and JSON files), for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000/.

Progress is saved in the browser only, and so is what a learner types into an exercise (`keepDraft()` in `index.html`). There is no account, no tracking and no build step.

## Node.js exercises (Levels 4 to 7)

Levels 4 to 6 and Projects 10 and 11 have exercises that run on the learner's computer with Node.js (22 or newer; the course uses 26 LTS). They use only Node's built-in modules and test runner, with no npm dependencies.

- `node-exercises/`: the starter kit that learners download, one folder per exercise (each with a README, a starter file and `.test.js` files), `p5-ferry-api/` for Project 5, `p6-kaiki-live/` for Project 6, `p7-kaiki-packets/` for Project 7, `p8-ask-kaiki/` for Project 8, `p10-engine/` for Project 10 and `p11-kaiki/` for Project 11.
- `node-exercises-solutions/`: the solution files, laid over the starter files.
- Project 11 (`databases/project-11.js`) shows the same solutions in the page. After a change in `node-exercises-solutions/p11-kaiki/`, run `node tools/build-project-11.mjs`: it writes `databases/project-11-code.js`, and GitHub Actions checks that it is up to date. `server.step4.js` there is the server as it is after step 4.
- `downloads/web-school-node-exercises.zip`: the download, built with `python3 tools/build-node-zip.py`.
- `node tools/check-node-exercises.mjs` checks that every starter fails its tests and every solution passes. For the Git exercises of chapter 104, the solution is a `solve.mjs` script that types the learner's git commands; they need `git` on the PATH. The Level 5 folders (`110-…` to `115-…` and `p7-kaiki-packets/`) speak DNS and ping over UDP, raw TCP/HTTP, TLS and HTTP caching against small servers that the tests start on 127.0.0.1, so they need no internet. `test-cert.pem` and `test-key.pem` in `114-tls-check/` and `p7-kaiki-packets/` are a self-signed certificate for `localhost` made only for those tests: the key is public on purpose and protects nothing. GitHub Actions runs it with Node 22 and 26, and checks that the zip is up to date.

## Checking the in-page exercises

`node tools/check-page-exercises.cjs` opens every chapter and project in Chromium (with Playwright), and for every in-page exercise checks that the starter code does **not** pass and that the solution **does**. It also fails on errors of the course page itself. Run one page with `ONLY=ch28 node tools/check-page-exercises.cjs`. First install Playwright with `npm install --no-save playwright && npx playwright install chromium`. GitHub Actions runs it in four shards on every change to the course.

## Animations and warm-ups

The files `guided/level-1.js` to `guided/level-7.js` hold one animation and one warm-up per chapter; the format is described at the top of `level-1.js`. `chapterBlocks()` in `index.html` adds them when a chapter is drawn, so the chapters themselves stay as they are, and still work if the file does not load. A new file in `guided/` also needs a `<script>` in `index.html` and a line in `CORE` in `sw.js`. `node tools/check-guided.cjs` plays every animation and solves every warm-up in Chromium, on a phone and on a desktop. GitHub Actions runs it too.

## SQL and databases

`databases/` holds the SQL part of the course. `engine.js` has the two blocks for it, a box to try SQL (`sqllab`) and the SQL exercises (`exercise` with `lang: 'sql'`), and describes their format at the top; `worker.js` runs the real SQLite (sql.js, in `vendor/`) in a worker, so a query that never ends can be stopped; `level-*.js` hold the chapters. The learner's own database is saved in `localStorage` under `web-school-db`, up to 2 MB. An answer to an exercise is compared with the result of the solution, on the visible data and on a second, hidden set. A new file in `databases/` also needs a `<script>` in `index.html` and a line in `CORE` in `sw.js`. `er.js` draws entity-relationship diagrams from a few lines of text, puts them into words and into tables (`erlab`, and `exercise` with `lang: 'er'`); its format is at the top of the file, too. `ra.js` calculates relational algebra written as text, shows the tree of operators and the same question in SQL (`ralab`, and `exercise` with `lang: 'ra'`). `fd.js` calculates with functional dependencies: closures, keys, minimal covers, normal forms, decompositions (`fdlab`, `lang: 'fd'`). `grant.js` simulates `GRANT` and `REVOKE` (`grantlab`, `lang: 'grant'`). `inside.js` shows the inside of a database as small models: a slotted page, a buffer pool, a B+ tree, the cost of joins and sorts (`slotlab`, `bufferlab`, `btreelab`, `iolab`), and has the exercises with results to type in (`lang: 'calc'`). `trans.js` simulates transactions: schedules and their graph, locks and deadlocks, versions and isolation levels, a crash and recovery; `txLanes()` draws transactions side by side, one lane each (`schedlab`, `locklab`, `mvcclab`, `loglab`, `shadowlab`, `lang: 'tx'`). `big.js` has small models of keys over nodes, quorums, two-phase commit and a column store (`partlab`, `quorumlab`, `twopclab`, `columnlab`). `mongo.js` and `mongo-worker.js` run queries in the language of MongoDB on documents, with mingo from `vendor/` (`mongolab`, `lang: 'mongo'`).

## The practice Git

Level 1 has a whole part about Git. Each of Levels 2 to 5 adds one more chapter: pull requests, rescue, Git in a real project, and the inside of `.git`. All of them (`git/level-*.js`) have a terminal, an editor and a drawing of the history, so that beginners can learn the commands before they install anything.

- `git/run.js` is the pretend Git: `gitRun(state, line)` answers one command. It needs no browser and changes only the state it is given.
- `git/panel.js` draws the folder, the staging area and the history, and runs the guided labs (`type: 'gitlab'`) and the exercises (`lang: 'git'`). The formats are described at its top.
- `node tools/check-git-lab.cjs` plays every lab and every solution, and then random series of commands, in `git/run.js` and in the real `git`, and compares every answer. It needs `git` on the PATH, but no browser. `SERIES=20` plays fewer series, `SEED=7` other ones, and `ONLY=chapters` only the labs and exercises. GitHub Actions runs it too.

## Learning goals

`study/goals.js` holds, for every chapter and project, what the student can do afterwards and which chapters to know first. `renderGoals()` shows them at the top of the chapter, and the page “For teachers” (`#teachers`) all together, to copy or print. Every goal starts with a verb that can be seen and tested. A new chapter needs an entry; `tools/check-study.cjs` finds a missing one, and a prerequisite that comes later in the course.

## Tests

`study/tests.js` holds one review test per level, 20 to 30 questions each (77 in Level 7, which holds two courses) (“What does this code print?”). The format is described at the top of the file: the right answer stands first, and the page mixes them. `tools/check-study.cjs` runs the code of every question marked `prints` and compares the output with the right answer, and goes through a whole test as a student would.

## Sources

`study/sources.js` lists the official pages behind every chapter (MDN, WHATWG, W3C, ECMAScript, Node.js, SQLite, PostgreSQL, RFCs…), shown at its end by `renderSources()`. A new chapter needs an entry there; the chapters of Level 6 keep their sources in their own `aifacts` block. `linkRFCs()` turns every “RFC 9293” in a text into a link, and `linkChapters()` does the same for every “chapter 30”, so write the plain words. `node tools/check-study.cjs` checks in Chromium that no chapter is without sources and that no RFC is left without a link. GitHub Actions runs it too.

## Search

`search/search.js` is the search of the whole site (Ctrl+K, `/` or the magnifying glass). It builds its index in the browser from the course data in `index.html` and `guided/`, so new chapters are found without any change to it. Only everyday words that a chapter does not use itself are listed by hand, in `ALIASES`. `node tools/check-search.cjs` checks in Chromium that typical searches find the right chapter and that every result leads to a place that exists. GitHub Actions runs it too.

## Facts about AI products

Models, sizes and prices change often. The ones that Level 6 mentions are in `AI_FACTS` in `index.html`, with the date on which they were checked against the official documentation. The answers in the labs (`PROMPT_LABS`, `PAGE_LAB`) are saved text: the site never calls an AI service. The exercises `124-ask` and `p8-ask-kaiki` bring a pretend Claude API (`mock-claude.js`), so all tests run offline.

## Third-party code

`vendor/` holds the TypeScript compiler (Apache 2.0, see `vendor/TYPESCRIPT-LICENSE.txt`), loaded only on TypeScript pages, and three.js (MIT, see `vendor/THREE-LICENSE.txt`), loaded only for the 3D models of Level 5, and sql.js 1.17.0 with SQLite (MIT, see `vendor/SQLJS-LICENSE.txt`), loaded only when a page runs SQL, and mingo 7.2.8 (MIT, see `vendor/MINGO-LICENSE.txt`), loaded only when a page runs a query on documents.

## Licence

MIT, see `LICENSE`.

## Install it as an app

Web School is a Progressive Web App. Open https://gregory82gr.github.io/CssSchool/ and install it:

- **Chrome or Edge** (computer, Android, ChromeOS): the install button at the top of the page, or the install icon in the address bar.
- **Safari on iPhone or iPad**: Share → Add to Home Screen.
- **Safari on a Mac**: File → Add to Dock.

Once opened, it works offline (`sw.js` saves the page, images, data and the TypeScript compiler). When files change, bump `VERSION` in `sw.js`.

## Author

Created by **Agathangelidis Grigorios**.
