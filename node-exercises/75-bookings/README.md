# 75 · Practice: create and read bookings

**server.js** is a small REST API that keeps bookings in memory. `GET /bookings` already works. Add the two missing parts:

**POST /bookings** creates a booking from a JSON body like `{ "name": "Nikos", "seats": 3 }`:

- answer **201 Created** with the new booking, which gets the next id: `{ "id": 2, "name": "Nikos", "seats": 3 }`;
- add a `Location` header with its address: `/bookings/2`;
- if the name is empty or the seats are not a whole number from 1 to 9 (`isValid` checks this for you), answer **400** with `{ "error": "A booking needs a name and 1 to 9 seats." }`.

**GET /bookings/:id**, for example `GET /bookings/1`:

- answer **200** with that booking;
- if there is no booking with that id, answer **404** with `{ "error": "There is no booking 7." }` (with the real number).

The helpers `send(res, status, data, headers)` and `readJson(req)` are ready, and bad JSON already gets a 400.

Try it with `node start.js` and, in a second terminal:

```
curl -i -X POST http://localhost:3000/bookings -H "Content-Type: application/json" -d "{\"name\":\"Nikos\",\"seats\":3}"
curl -i http://localhost:3000/bookings/2
```

Then check with `node --test`.
