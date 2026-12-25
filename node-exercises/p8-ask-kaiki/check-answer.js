// Step 3: the model answered in the right form. Is it also something you want to show?
//
//   checkAnswer(raw, routes)   →   { canAnswer, answer, routes }
//
// raw is { canAnswer, answer, routeIds } from Claude. Return FALLBACK if
//   - canAnswer is not true
//   - answer is not a text, is empty, or is longer than 400 characters
//   - answer talks about money: it contains €, or the word euro, euros or free (in any case).
//     Prices come from the timetable, so that nobody can talk the model into a cheap ticket.
//   - routeIds is not a list
// Otherwise return canAnswer: true, the answer, and in `routes` the real routes with these ids
// from the timetable, in this order. Leave out ids that do not exist, and doubles.
export const FALLBACK = {
  canAnswer: false,
  answer: 'I do not know that. Please ask the ticket office: 210 000 0000.',
  routes: [],
};

export function checkAnswer(raw, routes) {
  return { canAnswer: raw.canAnswer, answer: raw.answer, routes: [] }; // Your code
}
