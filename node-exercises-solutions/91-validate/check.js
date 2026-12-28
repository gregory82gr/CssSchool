import { validate } from './validate.js';

// The rules for a booking: the same messages as on the page
export const rules = {
  name: [
    { test: (v) => v.trim() !== '', message: 'Enter your name.' },
  ],
  email: [
    { test: (v) => v.trim() !== '', message: 'Enter your email address.' },
    { test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), message: 'Enter an email address like name@example.com.' },
  ],
  seats: [
    { test: (v) => /^\d+$/.test(v), message: 'Enter the number of seats.' },
    { test: (v) => Number(v) >= 1 && Number(v) <= 9, message: 'You can book 1 to 9 seats.' },
  ],
};

// Checks every field of `body` against its rules.
// Gives back {} when all is well, or one message per wrong field:
// { email: 'Enter an email address like name@example.com.' }
export function checkBooking(body) {
  const errors = {};
  for (const field of Object.keys(rules)) {
    const message = validate(String(body[field] ?? ''), rules[field]);
    if (message) errors[field] = message;
  }
  return errors;
}
