export const cases = [
  { question: 'How many ferries leave from Piraeus?', sql: "SELECT COUNT(*) FROM routes WHERE from_port = 'Piraeus'" },
  {
    question: 'How many seats are booked to Naxos?',
    sql: `SELECT SUM(b.seats) FROM bookings AS b JOIN routes AS r ON r.id = b.route_id
          JOIN islands AS i ON i.id = r.island_id WHERE i.name = 'Naxos'`,
  },
  {
    question: 'How many ferries go to each island? Give name and number.',
    sql: 'SELECT i.name, COUNT(r.id) FROM islands AS i LEFT JOIN routes AS r ON r.island_id = i.id GROUP BY i.id',
  },
  { question: 'Which ferries leave first from Rafina? Give their ids.', sql: 'SELECT id FROM routes WHERE id IN (9, 10)' },
  { question: 'What are the names of the customers without a phone number?', sql: 'SELECT name FROM customers WHERE phone IS NULL' },
  { question: 'What are the names of the companies, in alphabetical order?', sql: 'SELECT name FROM companies ORDER BY name', ordered: true },
];
