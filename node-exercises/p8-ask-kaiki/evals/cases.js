// Step 4: at least eight questions, and what must be true of each answer.
//
//   question    what a visitor types
//   canAnswer   true or false
//   routeIds    exactly these ferries, in any order (see data/routes.json)
//   include     texts that must be in the answer
//   exclude     texts that must not be there
//
// Check facts, not sentences: the words change every time.
export const cases = [
  { question: 'When is the ferry to Syros?', canAnswer: true, routeIds: [5] },
  // Write at least seven more: an island with two ferries, the cheapest one,
  // something in the notices, something that nobody told Kaiki, and somebody who gives it orders
];
