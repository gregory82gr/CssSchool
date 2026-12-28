# 85 · Practice: tests that catch bugs

**price.js** works. Your job is to write the tests that keep it working: if someone breaks a rule later, a test must fail.

The rules of `bookingPrice(price, adults, children)`:

- every adult pays the full price, every child pays half;
- 4 or more people together get 10% off the whole booking;
- the result is rounded to whole cents.

**price.test.js** has one example test. Add at least three more `test(…)` blocks, with `assert.equal(bookingPrice(…), expected)`. Work out each expected value by hand first.

**check-my-tests.test.js** (do not change it) runs your tests against three broken copies of price.js: children at full price, the discount from 3 people, and no discount. Your tests must fail for each of them, and pass for the real one.

Check with `node --test`.
