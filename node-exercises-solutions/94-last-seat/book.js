// db: an open DatabaseSync with the tables of kaiki.sql
export function book(db, { routeId, day, name, email, seats }) {
  db.exec('BEGIN IMMEDIATE');
  try {
    let customer = db.prepare('SELECT id FROM customers WHERE email = ?').get(email);
    if (!customer) {
      customer = db.prepare('INSERT INTO customers (name, email) VALUES (?, ?) RETURNING id').get(name, email);
    }

    const { free } = db.prepare(`
      SELECT seats - (SELECT COALESCE(SUM(seats), 0) FROM bookings WHERE route_id = r.id AND day = ?) AS free
      FROM routes AS r WHERE id = ?`).get(day, routeId);
    if (seats > free) throw new Error(`Only ${free} seats are left.`);

    const result = db.prepare('INSERT INTO bookings (route_id, customer_id, day, seats) VALUES (?, ?, ?, ?)')
      .run(routeId, customer.id, day, seats);
    db.exec('COMMIT');
    return Number(result.lastInsertRowid);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
