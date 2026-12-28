// Step 3: the only file that knows SQL. Everything else asks these functions.
import { athensNow } from './clock.js';

// db: an open DatabaseSync with the tables of schema.sql.
// now: a function that gives the time in Greece, such as '2027-08-14 12:00'. The tests give their own.
export function openStore(db, now = athensNow) {
  return {
    // The names for the two menus of the search: { from: ['Kea', 'Lavrio', …], to: ['Andros', …] }
    ports() {
      // Your code here
    },

    // The ferries of one day that have not left yet, sorted by time:
    // [{ id, from, to, day, depart, minutes, price, company, seatsLeft }]
    search({ from, to, day }) {
      // Your code here
    },

    // Gives back the new booking, in the form of find()
    book({ departureId, name, email, seats }) {
      // Your code here
    },

    // { code, name, email, seats, price, cancelled, from, to, day, depart, minutes, company }, or null
    find(code) {
      // Your code here
    },

    // Cancels, and gives back the booking as it is now, or null if there is no such code
    cancel(code) {
      // Your code here
    },
  };
}
