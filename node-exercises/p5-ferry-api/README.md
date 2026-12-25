# Project 5 · Ferry booking API

Build the server of **Kaiki**, the ferry app: a REST API for routes and bookings that saves its data in a file, and that also serves the page in `public/`. The page (`public/app.js`) is ready and uses the API with `fetch`.

```
npm start            # or: node start.js
```

then open http://localhost:3000. Until step 5 the page itself is not served, so try the API with your browser or curl, such as http://localhost:3000/api/routes.

Each step has its own tests. Run one step with, for example, `node --test step1-routes.test.js`, and everything with `node --test`. The tests use a copy of the data, so your `data/bookings.json` is never touched.

| Step | File | Tests |
|---|---|---|
| 1 · Routes | server.js | `step1-routes.test.js` |
| 2 · Create a booking | server.js | `step2-create.test.js` |
| 3 · Read, change and cancel | server.js | `step3-change.test.js` |
| 4 · Save to a file | storage.js, server.js | `step4-storage.test.js` |
| 5 · Serve the page, CORS | server.js | `step5-page.test.js` |

The details of every step are in Web School, Project 5. What is ready for you:

- `data/routes.json`: 12 routes, each with `seats` (how many can be booked);
- `check.js` and `validate.js`: `checkBooking(body)` from chapter 84;
- in `server.js`: `send`, `readJson`, `seatsLeft(route)`, `withSeats(route)`, the `try`/`catch` and the 404;
- `start.js`: starts the server on port 3000 (or `PORT`), and stops it cleanly with Ctrl+C.
