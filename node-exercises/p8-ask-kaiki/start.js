// npm run demo   the page with a pretend Claude: no key, no cost
// npm start      the page with the real Claude: needs a key in .env
import { createApp } from './server.js';

const options = {};
if (process.argv.includes('--pretend')) {
  const { startMock } = await import('./mock-claude.js');
  options.claude = { url: (await startMock()).url, apiKey: 'pretend-key' };
}
const port = Number(process.env.PORT) || 3000;
const server = await createApp(options);
server.listen(port, () => {
  console.log(`Ask Kaiki is running on http://localhost:${port}${options.claude ? ' with a pretend Claude' : ''}  (stop with Ctrl+C)`);
});
