// Checks every in-page exercise of the course in a real browser:
// the starter code must NOT pass, and the solution must pass.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-page-exercises.cjs            (all chapters and projects)
//   ONLY=ch28,js20 node tools/check-page-exercises.cjs
//
// SHARD=1/4 runs every fourth page, so CI can split the work.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.wasm': 'application/wasm', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
  '.vtt': 'text/vtt; charset=utf-8', '.webmanifest': 'application/manifest+json', '.zip': 'application/zip',
};

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Wait until the exercise has finished checking, then read its report
async function check(ex) {
  await ex.locator('.check').click();
  await ex.page().waitForFunction((el) => {
    const r = el.querySelector('.report');
    return r && r.textContent.trim() && !/^\s*Checking/.test(r.textContent);
  }, await ex.elementHandle(), { timeout: 60000 });
  return ex.locator('.report').innerText();
}

const passed = (report) => /Well done/.test(report);

(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  // Errors of the course page itself (not of the learner previews in iframes)
  await page.addInitScript(() => {
    if (window !== window.top) return;
    window.__appErrors = [];
    addEventListener('error', (e) => window.__appErrors.push(e.message));
    addEventListener('unhandledrejection', (e) => window.__appErrors.push(String(e.reason)));
  });
  const appErrors = [];

  await page.goto(base);
  let ids = await page.evaluate(() => ITEMS.filter((i) => i.ready).map((i) => i.id));
  if (process.env.ONLY) ids = ids.filter((id) => process.env.ONLY.split(',').includes(id));
  if (process.env.SHARD) {
    const [k, n] = process.env.SHARD.split('/').map(Number);
    ids = ids.filter((_, i) => i % n === k - 1);
  }

  const failures = [];
  let count = 0;
  for (const id of ids) {
    await page.goto(`${base}#${id}`);
    await page.waitForTimeout(300);
    const exercises = page.locator('.ex');
    const n = await exercises.count();
    for (let i = 0; i < n; i++) {
      const ex = exercises.nth(i);
      const title = (await ex.locator('h3').first().textContent()).trim();
      const name = `${id} · ${title}`;
      try {
        const start = await check(ex);
        await ex.locator('.sol-btn').click();
        await ex.locator('.use-sol').click();
        await page.waitForTimeout(300);
        const solution = await check(ex);
        count++;
        if (passed(start)) failures.push(`${name}: the starter code already passes`);
        if (!passed(solution)) failures.push(`${name}: the solution does not pass\n    ${solution.replace(/\n+/g, ' | ').slice(0, 400)}`);
        console.log(`${passed(start) || !passed(solution) ? '✖' : '✔'} ${name}`);
      } catch (e) {
        failures.push(`${name}: ${e.message.split('\n')[0]}`);
        console.log(`✖ ${name}`);
      }
    }
    for (const e of await page.evaluate(() => window.__appErrors)) appErrors.push(`${id}: ${e}`);
  }

  await browser.close();
  server.close();
  console.log(`\n${count} exercises on ${ids.length} pages checked.`);
  for (const e of appErrors) failures.push(`Error in the course page itself: ${e}`);
  if (failures.length) {
    console.log(`\n${failures.length} problem(s):\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('All starters fail and all solutions pass.');
})();
