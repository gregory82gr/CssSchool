# Project 6 · Kaiki goes live

This folder is the finished Kaiki app of Project 5: the REST API and the page it serves. In this project you get it ready for other people, and put it online.

Run the app with `npm start` and open http://localhost:3000. Each step has its own tests: run one with, for example, `node --test step2-security.test.js`, or all with `node --test`. **Commit after every step**: step 1 checks that nothing is left uncommitted.

| Step | What | Tests |
|---|---|---|
| 1 · Git | Make this folder a repository: `.gitignore` for `node_modules/`, `.env` and `data/bookings.json`; a `.env.example` with `PORT=`, `ALLOWED_ORIGIN=` and `DATA_DIR=`; commits with real messages | `step1-git.test.js` |
| 2 · Security | Body limit (413), `nosniff` on every answer, and an XSS bug in `public/app.js` | `step2-security.test.js` |
| 3 · Production | `GET /health`, a clean stop on `SIGTERM`, and settings from `DATA_DIR` and `ALLOWED_ORIGIN` | `step3-production.test.js` |
| 4 · Online | Push to GitHub, and deploy on Render | the checklist in Web School |

The details of every step are in Web School, Project 6. The comments in `server.js` and `start.js` show where the changes go.
