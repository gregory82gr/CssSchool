// For the optional try with the real Claude. The tests do not use this file.
// Everybody uses their own key: it comes from the file .env in this folder, which stays on
// your computer, or from the environment variable ANTHROPIC_API_KEY.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const file = join(import.meta.dirname, '.env');

// Stops the program with an explanation if there is no key
export function needOwnKey(withoutKey) {
  if (existsSync(file)) process.loadEnvFile(file);
  if (process.env.ANTHROPIC_API_KEY?.trim()) return;
  console.error(`There is no API key, so the real Claude cannot answer.
1. Make your own key in the Claude Console: https://platform.claude.com/keys/api-keys
2. Copy the file .env.example, name the copy .env, and write the key after ANTHROPIC_API_KEY=
3. Run the same command again.
${withoutKey}`);
  process.exit(1);
}

// What a problem usually means, in words
export function explain(err) {
  const words = {
    400: 'The request is wrong, or you have reached your own spend limit. Look in the Claude Console.',
    401: 'The key is wrong or was deleted. Is all of it in .env, without spaces?',
    402: 'There is no credit in your account. Look at Billing in the Claude Console.',
    403: 'This key may not do this. Look at its settings in the Claude Console.',
    429: 'Too many requests, or the limit of your account is reached. Wait a little.',
  };
  return words[err.status] ?? (err.status >= 500 ? 'The service has a problem at the moment. Try again later.' : err.message);
}
