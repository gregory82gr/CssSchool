# 74 · Fix it: ferry routes as JSON

**server.js** should answer `GET /routes` with the ferry routes as JSON, and `GET /routes?to=Naxos` with only the routes to Naxos. Every other address should get a 404 with `{ "error": "Not found" }`.

```
node start.js
```

then open http://localhost:3000/routes?to=Naxos. It has three bugs:

1. `/routes?to=Naxos` gives the 404 answer: the code compares the whole address, query string included, with `'/routes'`. Compare the **path** only;
2. the routes are sent with `Content-Type: text/html`, so browsers and `fetch` think they are a web page. JSON is `application/json`;
3. the "not found" answer has the status 200, so programs think everything went well.

Check with `node --test`.
