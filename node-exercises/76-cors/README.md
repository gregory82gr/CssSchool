# 76 · Fix it: let the page call the API

The page of the ferry app runs at `http://localhost:5500` (for example with Live Server), and this API at `http://localhost:3000`. That is another **origin**, so the browser only lets the page read the answers if the API allows it with **CORS** headers. Loading the routes works, but booking fails in the browser with *“blocked by CORS policy”*. There are three bugs:

1. only `GET /routes` sends the CORS headers. **Every** answer needs them, also the POST and the 404;
2. before a `POST` with JSON, the browser first asks with an **`OPTIONS`** request (the *preflight*). The server answers it with 404. It should answer **204**, with the CORS headers and no body;
3. the preflight asks “may I send a `Content-Type` header?”, and `CORS` does not say yes: add `'Access-Control-Allow-Headers': 'Content-Type'`.

Tip: `res.setHeader(name, value)` sets a header before `writeHead`, so you can set the CORS headers once, at the top of the handler.

Check with `node --test`.
