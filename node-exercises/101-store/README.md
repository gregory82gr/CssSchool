# 93 · Practice: the SQL behind the API

The bookings of Kaiki move from a list in memory into a database. All SQL of the app goes into one file, **store.js**. The server calls its functions and never sees a query.

`openStore(file)` is ready: it opens the database and fills it from `kaiki.sql` the first time. Write the four functions that it returns:

- `findRoutes({ to, maxPrice })` gives the routes as objects with `id`, `from_port`, `island`, `company`, `depart`, `price` and `seats`, sorted by price, then by id. `to` is the name of an island and `maxPrice` a number; each of them may be missing, and then it does not limit the result.
- `seatsLeft(routeId, day)` gives the seats of the ferry minus all seats booked on that day. For a route that does not exist: `null`.
- `addBooking({ routeId, customerId, day, seats })` inserts a row and gives the new booking as an object, with its `id`.
- `getBooking(id)` gives `{ id, routeId, customerId, day, seats }`, or `null`.

Every value goes into the query as a parameter. Node.js 22 to 24 prints a warning that SQLite is experimental. That is no mistake of yours.

Check with `node --test`. Every test opens its own new database in memory (`:memory:`).
