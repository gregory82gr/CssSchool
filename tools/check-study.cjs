// Checks what study/ adds to the course, in a real browser:
// every chapter starts with its goals and ends with its sources, every RFC in a text is a link to the
// official document, and the tests of the levels are right: their code prints what the answer says.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-study.cjs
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
    // “chapter 102” in a link is the number of the chapter that the link opens
    for (const [id, ch] of Object.entries(CHAPTERS)) {
      for (const m of JSON.stringify(ch).matchAll(/<a href=\\?"#(\w+)\\?">(?:chapters? )?(\d+)/gi)) {
        const to = ITEMS.find((i) => i.id === m[1]);
        if (to && !to.project && to.n !== +m[2]) out.push(`${id}: a link says chapter ${m[2]}, and opens chapter ${to.n}`);
      }
    }
    ITEMS.forEach((it, k) => {
      const g = GOALS[it.id];
      if (!g) { if (it.ready) out.push(`${it.id}: no learning goals`); return; }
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
  const ids = await page.evaluate(() => [...ITEMS.filter((i) => i.ready).map((i) => i.id), 'glossary', 'teachers', 'help', 'about', 'overview', 'tests', ...COURSE.map((lv) => 'test-' + lv.id.slice(1))]);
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
        if (CHAPTER_WORDS.test(n.data) && !n.parentElement.closest(CHAPTER_SKIP) && !(it && new RegExp(`\\b${it.n}\\b`).test(n.data)) && !ITEMS.some((i) => !i.ready && n.data.includes(`chapter ${i.n}`))) out.push(`${to}: a chapter without a link: ${n.data.trim().slice(0, 60)}`);
      }
      if (document.documentElement.scrollWidth > innerWidth) out.push(`${to}: the page scrolls sideways on a phone`);
      return out;
    }, id));
  }

  // The tests: the questions
  problems.push(...await page.evaluate(async () => {
    const out = [];
    for (const lv of COURSE) {
      const list = testOf(lv.id);
      if (list.length < 15) out.push(`${lv.id}: a test with only ${list.length} questions`);
      for (const [i, q] of list.entries()) {
        const at = `test ${lv.id}, question ${i + 1}`, from = findItem(q.from);
        if (!from || from.level.id !== lv.id) out.push(`${at}: chapter ${q.from} is not in this level`);
        if (q.o.length !== 4 || new Set(q.o).size !== 4 || !q.why) out.push(`${at}: needs four different answers and a reason`);
        if (!q.prints) continue;
        const said = [], real = console.log;
        console.log = (...x) => said.push(x.map(String).join(' '));
        try { new Function(q.code)(); await new Promise((ok) => setTimeout(ok, 5)); } catch (e) { said.push(String(e)); }
        console.log = real;
        if (said.join(', ') !== q.o[0]) out.push(`${at}: the code prints “${said.join(', ')}”, but the answer says “${q.o[0]}”`);
      }
    }
    localStorage.removeItem('test-seats');
    return out;
  }));

  // A look at another chapter: the typed code and the place on the page are still there afterwards
  await page.evaluate(async () => { const there = new Promise((ok) => addEventListener('hashchange', ok, { once: true })); location.hash = 'ch16'; await there; });
  const box = page.locator('.ex .editors textarea:visible').first(), first = await box.inputValue();
  await box.fill(first + '\n/* my work */');
  await page.waitForTimeout(400);
  const place = await page.evaluate(() => scrollY);
  await page.locator('a.ch-ref').first().evaluate((a) => a.click());
  await page.waitForFunction(() => location.hash !== '#ch16');
  await page.goBack();
  await page.waitForTimeout(700);
  if (!(await box.inputValue()).endsWith('/* my work */')) problems.push('the code typed into an exercise is lost after a look at another chapter');
  if (place < 500 || Math.abs(await page.evaluate(() => scrollY) - place) > 200) problems.push(`Back does not return to the place where the reader was (${place})`);
  await page.locator('.ex .reset').first().click();
  await page.waitForTimeout(600);
  if (await box.inputValue() !== first || await page.evaluate(() => localStorage.getItem('cssschool.drafts')) !== '{}') problems.push('“Start again” does not remove the kept code');

  // The tests: as a student takes them
  const go = async (id) => { await page.evaluate(async (to) => { const there = new Promise((ok) => addEventListener('hashchange', ok, { once: true })); location.hash = to; await there; }, id); };
  const say = (what, ok) => { if (!ok) problems.push(`the test of Level 1: ${what}`); };
  await go('test-1');
  const n = await page.locator('.tst fieldset').count();
  for (let i = 0; i < n - 3; i++) await page.locator(`input[name="q${i}"][value="0"]`).check();
  await page.locator(`input[name="q${n - 3}"][value="1"]`).check();
  await page.reload();
  say('the answers are not saved while working', await page.locator('.tst input:checked').count() === n - 2);
  await page.locator('.tst .btn').click();
  say('does not say which questions are open', (await page.locator('.tst-msg').innerText()).startsWith('2 questions'));
  await page.locator('.tst .btn').click();
  say('a wrong score', (await page.locator('#tstScore').innerText()).startsWith(`${n - 3} of ${n}`));
  say('the result has no focus', await page.evaluate(() => document.activeElement.id === 'tstScore'));
  say('one wrong and two open answers must send back to their chapters', await page.locator('.tst-res h3 + ul li').count() > 0 && await page.locator('.tst-ans .wrong').count() === 1);
  await page.locator('#tstDone').click();
  say('does not mark the chapters', await page.evaluate(() => levelItems(COURSE[0]).filter((i) => i.ready).every((i) => !!state.done[i.id] === !i.project)));
  await page.locator('.tst-msg .link-btn').click();
  say('undo does not work', await page.evaluate(() => !Object.keys(state.done).length));
  await page.locator('#tstAgain').click();
  say('does not start again', await page.locator('.tst input:checked').count() === 0);
  await go('tests');
  say('the best result is not shown', (await page.locator('.levels').innerText()).includes(`${n - 3}/${n}`));

  await browser.close();
  server.close();
  problems.forEach((p) => console.log('✗ ' + p));
  console.log(problems.length ? `${problems.length} problems` : `All fine: ${ids.length} pages checked.`);
  process.exit(problems.length ? 1 : 0);
})();
