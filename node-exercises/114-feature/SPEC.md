# The cheapest way: a filter for the price

**Who and why:** passengers with a small budget. They want to see only the ferries that they can pay.

**Does:** `GET /api/ferries?maxPrice=20` gives the ferries that cost 20 euros or less.

1. Without `maxPrice`, everything works as before.
2. A ferry that costs exactly `maxPrice` is in the list.
3. It works together with `to`: `?to=Aegina&maxPrice=20`.
4. If nothing is cheap enough, the answer is status 200 with an empty list. That is not an error.
5. If `maxPrice` is empty, negative or not a number, the answer is status 400 with
   `{ "error": "maxPrice must be a number, 0 or more" }`.

**Not now:** a lowest price, sorting, other fields.

**Done when:** each point has a test, all tests pass, and only `ferries.js` and `feature.test.js` have changed.
