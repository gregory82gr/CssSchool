# 93 · Fix it: a search with two holes

`GET /api/routes?to=Naxos&sort=price` works. But whoever wrote **server.js** put the text of the visitor into the query, twice.

1. `to`: a visitor who sends `x' UNION SELECT name, email, phone FROM customers --` gets the email addresses of all customers.
2. `sort`: the name of a column cannot be a parameter. So the server must choose it from a list. Allowed are `depart`, `price` and `hours`; without `sort`, it is `depart`. For anything else, answer **400** with `{ "error": "Sort by depart, price or hours." }`.

Repair both. The right answers stay as they are.

Start it with `node start.js`, and check with `node --test`.
