// Step 4: what the API accepts. Each function gives back { field: message }, empty when all is well.
export function isDay(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text); // refuses 2027-02-30
}

export function checkSearch({ from, to, day }) {
  const errors = {};
  if (!from) errors.from = 'Choose where you start.';
  if (!to) errors.to = 'Choose where you go.';
  if (!isDay(day ?? '')) errors.day = 'Choose a day.';
  return errors;
}

export function checkBooking({ departureId, name, email, seats }) {
  const errors = {};
  if (!Number.isSafeInteger(departureId)) errors.departureId = 'Choose a ferry.';
  if (typeof name !== 'string' || name.trim() === '') errors.name = 'Enter your name.';
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter an email address like name@example.com.';
  if (!Number.isInteger(seats) || seats < 1 || seats > 9) errors.seats = 'You can book 1 to 9 seats.';
  return errors;
}
