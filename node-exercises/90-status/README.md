# 83 · Fix it: the right status codes

**server.js** is a complete bookings API: list, read, create, change (PATCH) and delete. It works, but it gives the wrong answers in three places, so the programs that use it are misled:

1. **POST /bookings** answers 200 and no `Location`. A new resource should get **201 Created** and a `Location` header with its address, such as `/bookings/2`;
2. **DELETE /bookings/1** answers 200 with `{ "deleted": true }`. A successful delete should answer **204 No Content**, with no body at all (`send(res, 204)` does that);
3. a body that is not valid JSON makes the server answer **500** (“my fault”), but it is the client’s mistake: it should be **400** with `{ "error": "The body is not valid JSON." }`. `JSON.parse` throws a `SyntaxError`; catch that one.

Check with `node --test`.
