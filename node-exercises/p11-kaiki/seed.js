// Fills the tables with ferries, so that there is something to book.
// It can run again and again: what is already there stays as it is.
const COMPANIES = ['Blue Star', 'SeaJets', 'ANEK', 'Minoan', 'Golden Star', 'Kea Lines'];
const PORTS = ['Piraeus', 'Rafina', 'Lavrio', 'Naxos', 'Paros', 'Santorini', 'Syros', 'Mykonos', 'Crete', 'Andros', 'Tinos', 'Kea'];
// company, from, to, depart, minutes, price, seats, on which days (1 = Monday, 7 = Sunday)
const ROUTES = [
  ['Blue Star', 'Piraeus', 'Naxos', '07:25', 330, 39, 900, '1234567'],
  ['SeaJets', 'Piraeus', 'Naxos', '15:30', 210, 72, 400, '1234567'],
  ['Blue Star', 'Piraeus', 'Paros', '07:25', 240, 36, 900, '1234567'],
  ['Blue Star', 'Piraeus', 'Santorini', '07:00', 480, 49, 900, '1234567'],
  ['Blue Star', 'Piraeus', 'Syros', '08:00', 180, 31, 900, '12345'],
  ['Blue Star', 'Piraeus', 'Mykonos', '07:30', 300, 42, 900, '1234567'],
  ['ANEK', 'Piraeus', 'Crete', '21:00', 540, 40, 1200, '1234567'],
  ['Minoan', 'Piraeus', 'Crete', '21:30', 540, 41, 1500, '135'],
  ['Golden Star', 'Rafina', 'Andros', '07:45', 120, 19, 700, '1234567'],
  ['Golden Star', 'Rafina', 'Tinos', '07:45', 240, 32, 700, '567'],
  ['SeaJets', 'Rafina', 'Mykonos', '09:00', 150, 68, 400, '1234567'],
  ['Kea Lines', 'Lavrio', 'Kea', '08:00', 60, 13, 6, '1234567'],
  ['Kea Lines', 'Lavrio', 'Kea', '19:30', 60, 13, 6, '567'],
  ['Blue Star', 'Naxos', 'Piraeus', '16:00', 330, 39, 900, '1234567'],
  ['Kea Lines', 'Kea', 'Lavrio', '18:00', 60, 13, 6, '1234567'],
];

const nextDay = (day, n) => {
  const date = new Date(day + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
};
const weekday = (day) => String(new Date(day + 'T00:00:00Z').getUTCDay() || 7);

// db: an open DatabaseSync with the tables of schema.sql
export function fill(db, firstDay, days = 60) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const company = db.prepare('INSERT INTO companies (name) VALUES (?) ON CONFLICT DO NOTHING');
    for (const name of COMPANIES) company.run(name);
    const port = db.prepare('INSERT INTO ports (name) VALUES (?) ON CONFLICT DO NOTHING');
    for (const name of PORTS) port.run(name);
    const route = db.prepare(`
      INSERT INTO routes (id, company_id, from_id, to_id, depart, minutes, price)
      VALUES (?, (SELECT id FROM companies WHERE name = ?), (SELECT id FROM ports WHERE name = ?),
        (SELECT id FROM ports WHERE name = ?), ?, ?, ?)
      ON CONFLICT DO NOTHING`);
    const departure = db.prepare('INSERT INTO departures (route_id, day, seats) VALUES (?, ?, ?) ON CONFLICT DO NOTHING');
    ROUTES.forEach(([who, from, to, depart, minutes, price], i) => route.run(i + 1, who, from, to, depart, minutes, price));
    for (let n = 0; n < days; n++) {
      const day = nextDay(firstDay, n);
      ROUTES.forEach(([, , , , , , seats, on], i) => { if (on.includes(weekday(day))) departure.run(i + 1, day, seats); });
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
