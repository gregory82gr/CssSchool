# 81 · Fix it: settings for online

On your computer, the Kaiki page (served by Live Server at `http://localhost:5500`) calls this API at `http://localhost:3000`, and everything works. Online, the page is on GitHub Pages and the API on Render, and three things break. Fix them so the same code works in both places:

1. **The data folder.** On the host, the data lives in a folder the host chooses, given in the variable `DATA_DIR`. In `server.js`, use `process.env.DATA_DIR`, and the `data` folder next to `server.js` only when it is not set.
2. **CORS for the real page.** `'*'` lets every site in the world call the API from its pages. Allow only the page’s own origin: `process.env.ALLOWED_ORIGIN`, or `http://localhost:5500` when it is not set.
3. **The address of the API in the page.** `public/config.js` always gives `http://localhost:3000`. Online, that would call the visitor’s own computer! Write `apiBase(hostname)`: `http://localhost:3000` for `localhost` and `127.0.0.1`, else `ONLINE_API`.

On the host, you set `ALLOWED_ORIGIN=https://<your-name>.github.io` and `DATA_DIR` in its settings, not in code. Check with `node --test`.
