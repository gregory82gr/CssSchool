# 81 · Practice: ready for a host

A host such as Render starts your server for you, watches it, and stops it when you deploy a new version. It expects four things. Make **this** server ready:

1. **The port comes from the host.** In `start.js`, use `process.env.PORT`, and 3000 only when it is not set: `const port = Number(process.env.PORT) || 3000;`
2. **A health check.** `GET /health` answers 200 with `{ "status": "ok" }`. The host calls it to know that your server is up.
3. **A clean stop.** When the host stops the server, it sends the signal `SIGTERM`. Listen for it (and for `SIGINT`, which <kbd>Ctrl</kbd>+<kbd>C</kbd> sends): close the server, close the open connections, and exit with code 0.
4. **A package.json the host understands:** a `"start": "node start.js"` script (the host runs `npm start`) and `"engines": { "node": ">=22" }`, so it picks a Node.js version that can run your code.

Check with `node --test`. (On Windows there is no SIGTERM, so that one test is skipped there.)
