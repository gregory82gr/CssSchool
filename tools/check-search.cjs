// Checks the search of the whole site (search/search.js) in a real browser:
// typical searches find the right chapter, every result leads to a place that exists,
// and the dialog works with the keyboard, on a phone and on a desktop.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-search.cjs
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

// What people type, and the page that must be the first chapter in the results
const EXPECT = {
  flexbox: 'ch22', 'flexbox wrap': 'ch23', 'center a div': 'ch20', centre: 'ch20', color: 'ch08', 'box model': 'ch10', margin: 'ch10', 'media query': 'ch28', 'media queries': 'ch28',
  specificity: 'ch16', 'dark mode': 'ch38', 'css variables': 'ch38', animation: 'ch37', localstorage: 'js12', 'local storage': 'js12', promise: 'js14', fetch: 'js14', modules: 'js13', loops: 'js21', closure: 'js23', classes: 'js26', inheritance: 'ch17', this: 'js25',
  forms: 'ch13', tables: 'ch12', generics: 'ts05', 'rest api': 'nd05', git: 'git01', 'git commit': 'git01', gitignore: 'git04', 'git revert': 'git03', 'undo commit': 'git03', 'merge conflict': 'git06', 'git branch': 'git05', 'git push': 'git07', 'pull request': 'git08', 'github actions': 'sh02', 'git tag': 'sh02', 'git blob': 'git10', fork: 'git08', 'git stash': 'git09', rebase: 'git09', reflog: 'git09', 'subnet mask': 'net03', traceroute: 'net03', xss: 'sh03', https: 'net07', 'tcp header': 'net04', dns: 'net09', prompts: 'ai02', 'claude code': 'ai05',
  '<a>': 'ch04', '@media': 'ch28', '::before': 'ch19', '<nav>': 'ch05', '<form>': 'ch13', 'chapter 31': 'ch17', 'project 3': 'p3', 'project 11': 'p11', 'final project': 'p11', 'full stack': 'p11', flexbxo: 'ch22', 'acessible html': 'ch41',
  'begin transaction': 'sql09', 'start transaction': 'sql09', rollback: 'sql09', 'left join': 'sql05', 'er diagram': 'db02', 'relational algebra': 'db05', 'normal forms': 'db09', bcnf: 'db10', 'b+ tree': 'db14', deadlock: 'db18', 'parallel transactions': 'db17', 'concurrent transactions': 'db17', 'isolation level': 'db19', 'shadow paging': 'db20', 'write-ahead log': 'db20', 'cap theorem': 'db28', 'two-phase commit': 'db28', sharding: 'db21', 'create trigger': 'db26', 'not exists': 'db25', 'correlated subquery': 'db25', 'window function': 'db07', grant: 'db27', 'row level security': 'db27', 'er to tables': 'db24', nosql: 'db22', mongodb: 'db22',
};
const problems = [];

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const open = async (width, height) => {
    const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
    // Previews run the learner's code, often broken on purpose: only errors of the site itself count
    page.on('pageerror', (e) => /search\.js|index\.html/.test(e.stack) && problems.push(`page error at ${width}px: ${e.message}`));
    await page.goto(url);
    return page;
  };
  const page = await open(1280, 800);

  for (const [q, id] of Object.entries(EXPECT)) {
    const got = await page.evaluate((x) => SEARCH.query(x).list.filter((r) => r.e.type === 'chapter').slice(0, 3).map((r) => r.e.href.slice(1)), q);
    if (got[0] !== id) problems.push(`“${q}” should find ${id} first, but finds ${got.join(', ') || 'nothing'}`);
  }
  for (const q of ['<a>', '<nav>', '===', '&&', '=>', '@media', ':has()', '--', 'the', '(', '[', '\\', '<img src=x onerror=alert(1)>']) {
    const n = await page.evaluate((x) => SEARCH.query(x).list.length, q);
    if (!n && !/^[([\\]$|onerror/.test(q)) problems.push(`“${q}” finds nothing`);
  }
  if (await page.evaluate(() => SEARCH.query('zzqqxx').list.length)) problems.push('a nonsense word finds something');

  // Every ready chapter is in the index, and every place that a result points to exists
  const pages = await page.evaluate(() => {
    const by = {};
    SEARCH.index().forEach((e) => { (by[e.href] = by[e.href] || []).push({ title: e.title, type: e.type, find: e.find }); });
    ITEMS.filter((i) => i.ready && !by['#' + i.id]).forEach((i) => { by['#' + i.id] = null; });
    return by;
  });
  for (const [href, list] of Object.entries(pages)) {
    if (!list) { problems.push(`${href} is not in the index`); continue; }
    const missing = await page.evaluate(async ([to, items]) => {
      if (location.hash !== to) { const there = new Promise((ok) => addEventListener('hashchange', ok, { once: true })); location.hash = to; await there; }
      return items.filter((x) => x.find).filter((x) => {
        const el = document.querySelectorAll('#page ' + x.find[0])[x.find[1]];
        const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
        return !el || !flat(el.textContent + (el.getAttribute('aria-label') || '')).includes(flat(x.title).trim());
      }).map((x) => x.title);
    }, [href, list]);
    missing.forEach((t) => problems.push(`${href}: the result “${t}” does not lead to its place`));
  }

  // The dialog itself
  for (const [w, height] of [[320, 640], [360, 740], [1280, 800]]) {
    const p = await open(w, height);
    const at = `${w}px: `;
    for (const on of [true, false]) {
      await p.evaluate((x) => { document.getElementById('installBtn').hidden = !x; }, on);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(at + `the page scrolls sideways ${on ? 'with' : 'without'} the install button`);
    }
    if (await p.evaluate(() => document.querySelector('.brand').offsetHeight > 48)) problems.push(at + 'the name of the site breaks onto two lines');
    await p.click('#searchBtn');
    await p.keyboard.type('two axes');
    if (!(await p.$('.search-hit.on'))) problems.push(at + 'no result is chosen');
    if (await p.evaluate(() => { const b = document.querySelector('.search-dlg'); return b.scrollWidth > b.clientWidth + 1; })) problems.push(at + 'the dialog scrolls sideways');
    await p.keyboard.press('Enter');
    await p.waitForFunction(() => document.activeElement.id === 'two-axes', null, { timeout: 5000 }).catch(() => problems.push(at + 'Enter does not lead to the section'));
    await p.waitForTimeout(700);
    const top = await p.evaluate(() => document.getElementById('two-axes')?.getBoundingClientRect().top);
    if (!(top >= 60 && top < 140)) problems.push(at + `the section is at ${top}px, not at the top`);
    await p.keyboard.press('Control+k');
    if (!(await p.evaluate(() => document.querySelector('.search-dlg').open))) problems.push(at + 'Ctrl+K does not open the search');
    await p.keyboard.press('Escape');
    if (await p.evaluate(() => document.querySelector('.search-dlg').open)) problems.push(at + 'Esc does not close the search');
    await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'κ', code: 'KeyK', ctrlKey: true })));
    if (!(await p.evaluate(() => document.querySelector('.search-dlg').open))) problems.push(at + 'Ctrl+K does not work with a Greek keyboard');
    await p.keyboard.press('Escape');
    await p.keyboard.press('/');
    if (!(await p.evaluate(() => document.querySelector('.search-dlg').open))) problems.push(at + '/ does not open the search');
    await p.close();
  }
  await browser.close();
  server.close();
  console.log(problems.length ? `${problems.length} problem(s):\n- ${problems.join('\n- ')}` : `The search works: ${Object.keys(EXPECT).length} typical searches, ${Object.keys(pages).length} pages.`);
  process.exitCode = problems.length ? 1 : 0;
})();
