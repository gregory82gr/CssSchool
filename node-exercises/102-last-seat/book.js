// db: an open DatabaseSync with the tables of kaiki.sql
export function book(db, { routeId, day, name, email, seats }) {
  // This version forgets to look at the free seats, and it is not one transaction.
  db.prepare('INSERT INTO customers (name, email) VALUES (?, ?)').run(name, email);
  const customer = db.prepare('SELECT id FROM customers WHERE email = ?').get(email);
  const result = db.prepare('INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (?, ?, ?, ?)')
    .run(routeId, customer.id, day, seats);
  return Number(result.lastInsertRowid);
}
