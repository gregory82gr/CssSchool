// Asks the real Claude API with your own key: see README.md.
//   node try.js "What is a ferry?"
import { askClaude } from './claude.js';
import { needOwnKey, explain } from './own-key.js';

needOwnKey('You do not need a key for the exercise: node --test works without one.');
try {
  console.log(await askClaude(process.argv[2] ?? 'What is a ferry?'));
} catch (err) {
  console.error('No answer:', err.status ?? err.reason ?? '', explain(err));
  process.exitCode = 1;
}
