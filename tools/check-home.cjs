// Checks the home page in a real browser: the live example changes the ticket, the three
// pictures load, every link leads to a page, and nothing sticks out on a phone.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-home.cjs
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const problems = [];
const check = (ok, text) => { if (!ok) problems.push(text); };

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  for (const width of [320, 390, 1000, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    page.on('pageerror', (e) => problems.push(`page error at ${width}px: ${e.message}`));
    await page.goto(url);
    const ticket = page.frameLocator('.try-view').locator('.ticket');
    const css = (prop) => ticket.evaluate((el, p) => getComputedStyle(el)[p], prop);
    const code = page.locator('.try textarea');
    const start = await code.inputValue();

    for (const [name, prop] of [['background', 'backgroundColor'], ['border-radius', 'borderRadius'], ['rotate', 'rotate']]) {
      const before = await css(prop);
      await page.click(`.try [data-prop="${name}"]`);
      check(await css(prop) !== before, `${width}px: the button for ${name} does not change the ticket`);
    }
    await code.fill('.ticket { background: rgb(1, 2, 3) }');
    check(await css('backgroundColor') === 'rgb(1, 2, 3)', `${width}px: typed CSS does not reach the ticket`);
    await page.click('.try [data-prop="rotate"]');
    check(await css('rotate') === '-4deg' && await css('backgroundColor') === 'rgb(1, 2, 3)', `${width}px: a missing line is not added, or a typed line is lost`);
    await page.click('.try-reset');
    check(await code.inputValue() === start, `${width}px: Reset does not bring the first code back`);

    const broken = await page.$$eval('.shots img', (list) => Promise.all(list.map((i) => i.decode().then(() => '', () => i.src))));
    check(broken.length === 3 && !broken.some(Boolean), `${width}px: missing pictures: ${broken.filter(Boolean)}`);
    const dead = await page.$$eval('.page a[href^="#"]', (list) => list.map((a) => a.hash.slice(1)).filter((id) => !(findItem(id) && findItem(id).ready) && !EXTRA.some((x) => x.id === id) && !/^test-[1-6]$/.test(id)));
    check(!dead.length, `${width}px: links to nowhere: ${dead}`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px: the page scrolls sideways`);
    await page.close();
  }
  await browser.close();
  server.close();
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('Home page: the live example, pictures and links work at 4 widths.');
})();
