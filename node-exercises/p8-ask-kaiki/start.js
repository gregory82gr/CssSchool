// npm run demo   the page with a pretend Claude: no key, no cost
// npm start      the page with the real Claude: needs your own key in .env
import { createApp } from './server.js';
import { needOwnKey } from './own-key.js';

const options = {};
if (process.argv.includes('--pretend')) {
  const { startMock } = await import('./mock-claude.js');
  options.claude = { url: (await startMock()).url, apiKey: 'pretend-key' };
} else {
  needOwnKey('Without a key, use the pretend Claude: npm run demo');
}
const port = Number(process.env.PORT) || 3000;
const server = await createApp(options);
server.listen(port, () => {
  console.log(`Ask Kaiki is running on http://localhost:${port}${options.claude ? ' with a pretend Claude' : ' with the real Claude and your key'}  (stop with Ctrl+C)`);
});
