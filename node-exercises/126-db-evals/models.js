// Pretend models: one that is right, and four with a typical mistake. They only know these questions.
const right = {
  'How many ferries leave from Piraeus?': "SELECT COUNT(id) FROM routes WHERE from_port LIKE 'Piraeus'",
  'How many seats are booked to Naxos?': "SELECT SUM(seats) FROM bookings WHERE route_id IN (SELECT id FROM routes WHERE island_id = (SELECT id FROM islands WHERE name = 'Naxos'))",
  'How many ferries go to each island? Give name and number.': 'SELECT name, (SELECT COUNT(*) FROM routes WHERE island_id = islands.id) FROM islands',
  'Which ferries leave first from Rafina? Give their ids.': "SELECT id FROM routes WHERE from_port = 'Rafina' AND depart = (SELECT MIN(depart) FROM routes WHERE from_port = 'Rafina')",
  'What are the names of the customers without a phone number?': 'SELECT name FROM customers WHERE phone IS NULL',
  'What are the names of the companies, in alphabetical order?': 'SELECT name FROM companies ORDER BY name',
};
const wrong = {
  'counts-rows': { 'How many seats are booked to Naxos?': "SELECT COUNT(*) FROM bookings JOIN routes ON routes.id = route_id JOIN islands ON islands.id = island_id WHERE name = 'Naxos'" },
  'inner-join': { 'How many ferries go to each island? Give name and number.': 'SELECT name, COUNT(*) FROM islands JOIN routes ON island_id = islands.id GROUP BY islands.id' },
  ties: { 'Which ferries leave first from Rafina? Give their ids.': "SELECT id FROM routes WHERE from_port = 'Rafina' ORDER BY depart LIMIT 1" },
  'forgets-null': { 'What are the names of the customers without a phone number?': "SELECT name FROM customers WHERE phone = ''" },
};

export const model = (name) => async (question) => {
  const sql = wrong[name]?.[question] ?? right[question];
  if (!sql) throw new Error('This pretend model does not know the question: ' + question);
  return sql;
};
