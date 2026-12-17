# 76 · Practice: the server checks the form again

Anyone can skip the checks of a web page, so the server checks every booking again, with **the same rules and the same messages** as the page. `validate()` from chapter 64 is in **validate.js**, and the rules are in **check.js**.

Write `checkBooking(body)` in **check.js**. For each field in `rules` (`name`, `email`, `seats`):

- take the value from `body`. It can be a number (`"seats": 3`) or missing, so turn it into text first: `String(body[field] ?? '')`;
- call `validate(value, rules[field])`;
- if it gives a message, put it in the result under the field’s name.

Give back `{}` when every field is fine. **server.js** is ready: it answers 400 with `{ "error": "Please check the form.", "errors": { … } }` when there are messages, so the page can show each one next to its field, as in chapter 64.

Check with `node --test`.
