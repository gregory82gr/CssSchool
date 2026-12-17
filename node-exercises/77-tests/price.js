// The price of a booking, in euros:
// - every adult pays the full price, every child (under 12) pays half;
// - a booking of 4 or more people gets 10% off the whole booking;
// - the result is rounded to whole cents.
export function bookingPrice(price, adults, children = 0) {
  let total = price * adults + (price / 2) * children;
  if (adults + children >= 4) total = total * 0.9;
  return Math.round(total * 100) / 100;
}
