# Project 5 · Optional: from JSON to SQLite

Your ferry booking API keeps its bookings in a JSON file. It works, but every change writes the whole file again, and two servers would overwrite each other. In this optional step, the bookings move into SQLite, and **no old booking is lost**.

**1. `import-json.js`**: `importBookings(db, bookings, day)` puts the bookings of the old file into the tables. An old booking is `{ id, routeId, name, email, seats }`. It has no day, because the old app sold one day only, so all of them get `day`.

- Every booking keeps its `id`: people have it in their emails.
- Several bookings can have the same email. That is **one** customer, and the first name wins. Save the addresses in small letters, so that `Sofia@…` and `sofia@…` are the same.
- It is one transaction: if a single booking is wrong, nothing is imported, and the error is thrown on.
- It returns `{ bookings, customers }`: how many rows were added to each table.

**2. `store.js`**: `openStore(db, day)` returns the functions that your server needs. A booking looks as before: `{ id, routeId, name, email, seats }`.

- `seatsLeft(routeId)`
- `find(id)`: the booking or `null`
- `create({ routeId, name, email, seats })`: the new booking, or an error with `code: 'FULL'` and `left`, the number of free seats
- `remove(id)`: `true` if there was one

`create` counts and inserts in one transaction (`BEGIN IMMEDIATE`, chapter 102).

Check with `node --test`. Then, if you like, use it in your own `p5-ferry-api`: call `openStore` in `createApp`, replace each line that works on the list `bookings`, and answer `409` for the code `FULL`. The routes of `kaiki.sql` have more seats than `routes.json`, so some tests of the project will then count differently.
