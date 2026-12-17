# 80 · Practice: limits and quiet errors

**server.js** takes reviews of the ferry trips: `GET /reviews` and `POST /reviews` with `{ "name", "text" }`. It works, but it trusts every client too much. Follow the three steps in the comments:

1. **Limit the body.** Today anyone can send a body of a gigabyte and fill the server’s memory. In `readJson`, count the bytes (`chunk.length`; the chunks are Buffers) and, as soon as there are more than `LIMIT`, throw an error with `status` 413. In the `catch`, answer it with **413** and `{ "error": "The body is too large." }`.
2. **Say less when something breaks.** `GET /broken` has a bug on purpose. The server answers with the error message and the **stack**: the names of your files and functions, a map for an attacker. Log the error on the server with `console.error(err)`, and answer **500** with only `{ "error": "Something went wrong." }`.
3. **One safe header on every answer:** `X-Content-Type-Options: nosniff`. It tells the browser to trust the `Content-Type` and never guess.

Check with `node --test`. Start the server with `node start.js` to try it with `curl`.
