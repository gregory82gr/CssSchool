// Step 3: the only file that knows SQL. Everything else asks these functions.
import { randomInt } from 'node:crypto';
import { athensNow } from './clock.js';

// 31 letters and digits: without 0, 1, I, L and O, which look alike on paper
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
const problem = (code, message, more) => Object.assign(new Error(message), { code, ...more });

const FERRY = `
  FROM departures AS d
  JOIN routes AS r ON r.id = d.route_id
  JOIN companies AS c ON c.id = r.company_id
  JOIN ports AS f ON f.id = r.from_id
  JOIN ports AS t ON t.id = r.to_id`;
const LEFT = `d.seats - (SELECT COALESCE(SUM(seats), 0) FROM bookings
  WHERE departure_id = d.id AND cancelled_at IS NULL)`;

// db: an open DatabaseSync with the tables of schema.sql.
// now: a function that gives the time in Greece, such as '2027-08-14 12:00'. The tests give their own.
export function openStore(db, now = athensNow) {
  const store = {
    // The names for the two menus of the search: { from: ['Kea', 'Lavrio', …], to: ['Andros', …] }
    ports() {
      const names = (column) => db.prepare(
        `SELECT DISTINCT p.name FROM routes AS r JOIN ports AS p ON p.id = r.${column} ORDER BY p.name`,
      ).all().map((row) => row.name);
      return { from: names('from_id'), to: names('to_id') };
    },

    // The ferries of one day that have not left yet, sorted by time
    search({ from, to, day }) {
      return db.prepare(`
        SELECT d.id, f.name AS "from", t.name AS "to", d.day, r.depart, r.minutes, r.price,
          c.name AS company, ${LEFT} AS seatsLeft
        ${FERRY}
        WHERE f.name = ? AND t.name = ? AND d.day = ? AND d.day || ' ' || r.depart > ?
        ORDER BY r.depart, d.id`).all(from, to, day, now());
    },

    // Gives back the new booking, in the form of find()
    book({ departureId, name, email, seats }) {
      db.exec('BEGIN IMMEDIATE'); // from here on, nobody else can write
      try {
        const ferry = db.prepare(`
          SELECT d.day || ' ' || r.depart AS leaves, r.price, ${LEFT} AS seatsLeft
          ${FERRY} WHERE d.id = ?`).get(departureId);
        if (!ferry) throw problem('NO_FERRY', 'There is no such ferry.');
        if (ferry.leaves <= now()) throw problem('GONE', 'This ferry has left.');
        if (seats > ferry.seatsLeft) throw problem('FULL', 'Not enough free seats.', { left: ferry.seatsLeft });
        const code = newCode();
        db.prepare(`
          INSERT INTO bookings (code, departure_id, name, email, seats, price, booked_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`).run(code, departureId, name, email, seats, ferry.price, now());
        db.exec('COMMIT');
        return store.find(code);
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },

    // The booking, or null. People type the code: small letters and spaces around it are fine
    find(code) {
      const row = db.prepare(`
        SELECT b.code, b.name, b.email, b.seats, b.price, b.cancelled_at IS NOT NULL AS cancelled,
          f.name AS "from", t.name AS "to", d.day, r.depart, r.minutes, c.name AS company
        ${FERRY} JOIN bookings AS b ON b.departure_id = d.id
        WHERE b.code = ?`).get(code.trim().toUpperCase());
      return row ? { ...row, cancelled: row.cancelled === 1 } : null;
    },

    // Cancels, and gives back the booking as it is now, or null if there is no such code
    cancel(code) {
      const booking = store.find(code);
      if (!booking || booking.cancelled) return booking;
      if (`${booking.day} ${booking.depart}` <= now()) throw problem('GONE', 'This ferry has left.');
      db.prepare('UPDATE bookings SET cancelled_at = ? WHERE code = ? AND cancelled_at IS NULL').run(now(), booking.code);
      return store.find(booking.code);
    },
  };
  return store;
}
