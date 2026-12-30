# 94 · Practice: the last seat

Several programs sell tickets from the same database file. In **book.js**, `book(db, { routeId, day, name, email, seats })` must be correct even then.

It does three things that belong together:

1. Find the customer with this email, or insert a new one.
2. Count the free seats of this ferry on this day (`seats` of the route minus the booked ones).
3. Insert the booking and give back its `id` as a number.

If there are not enough free seats, throw an `Error` with the message `Only 2 seats are left.` (with the right number) and leave **nothing** behind, also no new customer.

Make one transaction of it. It must take the right to write **before** it counts, so start it with `BEGIN IMMEDIATE`. After any error: `ROLLBACK`, and throw the error on.

The tests really open a second connection to the same file, and it tries to push in between your counting and your booking. At the end, four programs fight for the last five seats.

Check with `node --test`.
