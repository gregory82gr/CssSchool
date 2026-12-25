# 74 · Practice: your first server

**server.js** makes a web server, but it answers "Hello" to everything. Change it so that it answers:

| Request | Status | Content-Type | Body |
|---|---|---|---|
| `GET /` | 200 | `text/plain; charset=utf-8` | `Welcome to Kaiki!` |
| `GET /health` | 200 | `application/json` | `{"ok":true}` |
| anything else | 404 | `text/plain; charset=utf-8` | `Not found: ` and the path, such as `Not found: /tickets` |

Use the **path** of the address, without the query string: `GET /health?check=1` is still `/health`. `new URL(req.url, 'http://localhost').pathname` gives it.

Try it in the browser: run `node start.js`, open http://localhost:3000/ and http://localhost:3000/health, and stop it with Ctrl+C. Then check with `node --test`.
