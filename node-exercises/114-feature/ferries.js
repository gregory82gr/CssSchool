export const ferries = [
  { time: '08:00', to: 'Aegina', price: 9 },
  { time: '13:15', to: 'Aegina', price: 12 },
  { time: '15:00', to: 'Poros', price: 20 },
  { time: '17:30', to: 'Hydra', price: 29 },
];

// The answer to GET /api/ferries. query is a URLSearchParams object.
export function listFerries(query) {
  let found = ferries;

  const to = query.get('to');
  if (to) found = found.filter((f) => f.to.toLowerCase() === to.toLowerCase());

  return { status: 200, body: found };
}
