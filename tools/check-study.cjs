// Checks what study/ adds to the course, in a real browser:
// every chapter starts with its goals and ends with its sources, and every RFC in a text is a link to the official document.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-study.cjs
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

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
  await page.goto(`http://localhost:${server.address().port}/index.html`);

  // The data
  problems.push(...await page.evaluate(() => {
    const out = [];
    for (const it of ITEMS.filter((i) => i.ready && !i.project)) {
      const own = (CHAPTERS[it.id].blocks.find((b) => b.type === 'aifacts' && b.show === 'sources') || {}).links;
      const list = own || SOURCES[it.id] || [];
      if (!list.length) out.push(`${it.id}: no sources`);
      if (own && SOURCES[it.id]) out.push(`${it.id}: sources in two places`);
      list.forEach(([title, url]) => { if (!title || !/^https:\/\/[^\s]+$/.test(url)) out.push(`${it.id}: a source is not complete: ${title} ${url}`); });
      if (new Set(list.map((x) => x[1])).size !== list.length) out.push(`${it.id}: the same source twice`);
    }
    ITEMS.forEach((it, k) => {
      const g = GOALS[it.id];
      if (!g) { out.push(`${it.id}: no learning goals`); return; }
      if (g.can.length < 3 || g.can.length > 4) out.push(`${it.id}: ${g.can.length} goals (3 or 4 are easy to read)`);
      g.can.forEach((t) => { if (/^(Know|Understand|Learn|Be )/.test(t) || !/^[A-Z]/.test(t) || /\.$/.test(t)) out.push(`${it.id}: start a goal with a verb that can be tested, without a full stop: ${t}`); });
      if (k && !g.needs.length) out.push(`${it.id}: does not say what to know first`);
      g.needs.forEach((n) => { const at = ITEMS.findIndex((x) => x.id === n); if (at < 0 || at >= k) out.push(`${it.id}: “know first” names ${n}, which ${at < 0 ? 'does not exist' : 'comes later'}`); });
    });
    Object.keys(GOALS).filter((id) => !findItem(id)).forEach((id) => out.push(`goals for ${id}, which does not exist`));
    Object.keys(SOURCES).filter((id) => id !== 'CHECKED' && !findItem(id)).forEach((id) => out.push(`sources for ${id}, which does not exist`));
    return out;
  }));

  // The pages
  const ids = await page.evaluate(() => [...ITEMS.filter((i) => i.ready).map((i) => i.id), 'glossary', 'teachers', 'help', 'about', 'overview']);
  for (const id of ids) {
    problems.push(...await page.evaluate(async (to) => {
      const there = new Promise((ok) => addEventListener('hashchange', ok, { once: true }));
      location.hash = to; await there; await new Promise((ok) => setTimeout(ok, 20));
      const root = document.getElementById('page'), out = [];
      const it = findItem(to);
      if (it && !it.project && !root.querySelector('.sources li a, .ai-src li a')) out.push(`${to}: the page shows no sources`);
      if (it && root.querySelectorAll('.goals li').length < 3) out.push(`${to}: the page shows no goals`);
      root.querySelectorAll('details').forEach((d) => { if (d.matches('.syl')) d.open = true; });
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode;
        if (/RFC \d{3}/.test(n.data) && !n.parentElement.closest(RFC_SKIP)) out.push(`${to}: an RFC without a link: ${n.data.trim().slice(0, 60)}`);
      }
      if (document.documentElement.scrollWidth > innerWidth) out.push(`${to}: the page scrolls sideways on a phone`);
      return out;
    }, id));
  }

  await browser.close();
  server.close();
  problems.forEach((p) => console.log('✗ ' + p));
  console.log(problems.length ? `${problems.length} problems` : `All fine: ${ids.length} pages checked.`);
  process.exit(problems.length ? 1 : 0);
})();
