// db: an open DatabaseSync with the tables of kaiki.sql. day: the day that is sold, such as '2027-08-15'
export function openStore(db, day) {
  const store = {
    seatsLeft(routeId) {
      return db.prepare(`
        SELECT seats - (SELECT COALESCE(SUM(seats), 0) FROM bookings WHERE route_id = r.id AND day = ?) AS free
        FROM routes AS r WHERE id = ?`).get(day, routeId)?.free;
    },
    find(id) {
      return db.prepare(`
        SELECT b.id, b.route_id AS routeId, c.name, c.email, b.seats
        FROM bookings AS b JOIN customers AS c ON c.id = b.customer_id
        WHERE b.id = ?`).get(id) ?? null;
    },
    create({ routeId, name, email, seats }) {
      const address = email.toLowerCase();
      db.exec('BEGIN IMMEDIATE');
      try {
        const left = store.seatsLeft(routeId);
        if (seats > left) throw Object.assign(new Error(`Only ${left} seats are left on this ferry.`), { code: 'FULL', left });
        db.prepare('INSERT INTO customers (name, email) VALUES (?, ?) ON CONFLICT (email) DO NOTHING').run(name, address);
        const { id } = db.prepare(`
          INSERT INTO bookings (route_id, customer_id, day, seats)
          VALUES (?, (SELECT id FROM customers WHERE email = ?), ?, ?) RETURNING id`).get(routeId, address, day, seats);
        db.exec('COMMIT');
        return store.find(id);
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },
    remove(id) {
      return db.prepare('DELETE FROM bookings WHERE id = ?').run(id).changes > 0;
    },
  };
  return store;
}
