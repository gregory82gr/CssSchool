// Step 2: every question costs you money, so there is a limit for each visitor
// and one for all visitors together.
//
//   const allow = createLimiter({ perVisitor: 5, windowMs: 60_000, perDay: 300 });
//   allow('1.2.3.4')   →   true (and it counts), or false (and it does not count)
//
// - A visitor may ask `perVisitor` times in any `windowMs` milliseconds.
// - All visitors together may ask `perDay` times in one day (UTC). The next day starts at 0.
// - `now` gives the time in ms. The tests use a clock of their own.
export function createLimiter({ perVisitor = 5, windowMs = 60_000, perDay = 300, now = Date.now } = {}) {
  return function allow(visitor) {
    return true; // Your code
  };
}
