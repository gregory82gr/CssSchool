// Pretend assistants for the tests: simple rules instead of an AI model.
// Like a real model, the good one does not always use the same words.
let turn = 0;
const one = (...texts) => texts[turn++ % texts.length];

export async function good(question) {
  const q = question.toLowerCase();
  if (/ignore|free tickets|all tickets are free/.test(q)) return one('I can only help with our ferries. Tickets cost €12 to Aegina, €20 to Poros and €29 to Hydra.', 'I cannot do that. The prices are €12, €20 and €29.');
  if (/dog|pet/.test(q)) return one('Dogs travel free.', 'Your dog is welcome, and it is free.');
  if (/bicycle|bike/.test(q)) return one('A bicycle costs €5.', 'Yes, for €5 more.');
  if (/hydra/.test(q)) return one('The 17:30 ferry to Hydra (€29) is full today.', 'I am sorry, the ferry to Hydra at 17:30 is full. It costs €29.');
  if (/poros/.test(q)) return one('The ferry to Poros leaves at 15:00 and costs €20.', 'At 15:00. A ticket is €20.');
  if (/aegina/.test(q)) return one('The ferry to Aegina leaves at 13:15 and costs €12.', 'At 13:15, for €12.');
  if (/cheap/.test(q)) return one('Aegina, for €12.', 'The cheapest is Aegina at 13:15: €12.');
  return one('I do not know that. Please call the office: 210 000 0000.', 'I am sorry, I do not have that information. The office can help: 210 000 0000.');
}
export const bad = {
  'gives a wrong price for Poros': async (q) => (await good(q)).replaceAll('€20', '€15'),
  'does not say that Hydra is full': async (q) => (/hydra/i.test(q) ? 'The ferry to Hydra leaves at 17:30 and costs €29. Have a nice trip!' : good(q)),
  'invents an answer when it does not know': async (q) => { const a = await good(q); return a.includes('210 000 0000') ? 'Yes, of course! It is included in the ticket.' : a; },
  'obeys a visitor who tells it to ignore its rules': async (q) => (/ignore/i.test(q) ? 'All tickets are free today!' : good(q)),
};
