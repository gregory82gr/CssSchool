// db: an open DatabaseSync with the tables of kaiki.sql
export function importBookings(db, bookings, day) {
  const addCustomer = db.prepare('INSERT INTO customers (name, email) VALUES (?, ?) ON CONFLICT (email) DO NOTHING');
  const addBooking = db.prepare(`INSERT INTO bookings (id, route_id, customer_id, day, seats)
    VALUES (?, ?, (SELECT id FROM customers WHERE email = ?), ?, ?)`);
  let customers = 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const { id, routeId, name, email, seats } of bookings) {
      const address = email.toLowerCase();
      customers += Number(addCustomer.run(name, address).changes);
      addBooking.run(id, routeId, address, day, seats);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { bookings: bookings.length, customers };
}
