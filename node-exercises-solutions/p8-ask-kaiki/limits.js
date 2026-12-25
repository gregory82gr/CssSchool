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
  const times = new Map(); // visitor → the times of their last questions
  let day = '';
  let today = 0;
  return function allow(visitor) {
    const t = now();
    const date = new Date(t).toISOString().slice(0, 10);
    if (date !== day) {
      day = date;
      today = 0;
      times.clear(); // the list must not grow for ever
    }
    const recent = (times.get(visitor) ?? []).filter((x) => t - x < windowMs);
    if (today >= perDay || recent.length >= perVisitor) return false;
    recent.push(t);
    times.set(visitor, recent);
    today++;
    return true;
  };
}
