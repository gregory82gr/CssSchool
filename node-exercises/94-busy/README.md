# 94 · Fix it: “database is locked”

Every night, another program writes into the same database for a moment. Then visitors of our server get the answer 500, although waiting a little would be enough.

Repair **server.js** in two places:

1. `openDatabase(file)`: give the connection a `timeout` of **500** milliseconds. SQLite then waits for the other program instead of giving up at once.
2. If the database is still locked after that, it is not a mistake in our program. Answer **503** with the header `Retry-After: 1` and `{ "error": "We are very busy. Please try again in a moment." }`. You know this error by its number: `err.errcode === 5` (`SQLITE_BUSY`). Every other error stays a 500.

Check with `node --test`. A second program (`holder.js`) really locks the file.
