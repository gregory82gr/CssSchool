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
const TYPES = { '.html': 'text/html; charset=utf-8', '.wasm': 'application/wasm', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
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
    page.on('pageerror', (e) => /prise/.test(e.message) || problems.push(`page error at ${width}px: ${e.message}`));
    await page.goto(url);
    const view = page.frameLocator('.try-view'), ticket = view.locator('.ticket');
    const css = (prop) => ticket.evaluate((el, p) => getComputedStyle(el)[p], prop);
    const code = page.locator('.try textarea'), note = page.locator('.try-note');
    const tab = (lang) => page.click(`.try [data-lang="${lang}"]`);
    const press = (name) => page.click(`.try [aria-label="Change the ${name}"]`);
    const until = async (test, text) => {
      for (let i = 0; i < 40; i++) { if (await test().catch(() => false)) return; await page.waitForTimeout(50); }
      problems.push(`${width}px: ${text}`);
    };
    const shows = (text, what) => until(async () => (await ticket.innerText()).includes(text), what);
    await ticket.waitFor();

    // HTML
    const start = await code.inputValue();
    await press('island'); await shows('Santorini', 'the island button does not change the ticket');
    await press('time'); await shows('17:30', 'the time button does not change the ticket');
    await press('button'); await shows('Spin me!', 'the button button does not change the ticket');
    await code.fill(start.replace('Naxos', 'Samos')); await shows('Samos', 'typed HTML does not reach the ticket');

    // CSS
    await tab('css');
    await shows('Samos', 'the HTML is lost in another tab');
    for (const [name, prop] of [['colour', 'backgroundColor'], ['corners', 'borderRadius'], ['angle', 'rotate']]) {
      const before = await css(prop);
      await press(name);
      check(await css(prop) !== before, `${width}px: the ${name} button does not change the ticket`);
    }
    await code.fill('.ticket { background: rgb(1, 2, 3) }');
    check(await css('backgroundColor') === 'rgb(1, 2, 3)', `${width}px: typed CSS does not reach the ticket`);
    await press('angle');
    check(await css('rotate') === '-4deg' && await css('backgroundColor') === 'rgb(1, 2, 3)', `${width}px: a missing line is not added, or a typed line is lost`);

    // JavaScript: with "top price" 5 every press wins, with "luck" 0 none does
    await tab('js');
    const js = await code.inputValue();
    const play = async (src, answer) => {
      await code.fill(src);
      await until(async () => { await view.locator('button').click({ timeout: 500 }); return (await ticket.innerText()).includes(answer); }, `the ticket does not say “${answer}”`);
    };
    await play(js.replace('* 40', '* 5'), 'You win!');
    check(await css('backgroundColor') === 'rgb(1, 2, 3)', `${width}px: the CSS is lost when the JavaScript changes`);
    await play(js.replace('< 10', '< 0'), 'Try again');
    for (const name of ['luck', 'top price', 'spin']) {
      const before = await code.inputValue();
      await press(name);
      check(await code.inputValue() !== before, `${width}px: the ${name} button does not change the code`);
    }
    await code.fill('prise.textContent = 1;');
    await until(async () => /prise is not defined \(line 1\)/.test(await note.innerText()), 'an error is not explained');

    await page.click('.try-reset');
    check(await code.inputValue() === js, `${width}px: Reset does not bring the JavaScript back`);
    await page.press('.try [data-lang="js"]', 'ArrowRight');
    check(await code.inputValue() === start, `${width}px: Reset does not bring the HTML back, or the arrow keys do not change tab`);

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
