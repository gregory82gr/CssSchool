// Asks the real Claude API. Needs a key: see README.md.
import { askClaude } from './claude.js';

try {
  console.log(await askClaude(process.argv[2] ?? 'Say hello.'));
} catch (err) {
  console.error('No answer:', err.message, err.status ?? err.reason ?? '');
  process.exitCode = 1;
}
