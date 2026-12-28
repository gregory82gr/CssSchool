// Checks the guided parts of the chapters (guided/*.js) in a real browser, on a phone and on a desktop:
// the content is well formed, every animation plays to the end and back without errors or
// sideways scroll, and every warm-up can be solved, refuses a wrong tap and can be started again.
//
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/check-guided.cjs            (or ONLY=ch10,js03 node tools/check-guided.cjs)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.wasm': 'application/wasm', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const problems = [];
const bad = (id, text) => { problems.push(`${id}: ${text}`); };

// Runs in the page: is the content of one chapter well formed?
function content(id) {
  const out = [], g = GUIDED[id], ch = CHAPTERS[id];
  if (!ch) return ['there is no such chapter'];
  for (const m of [].concat(g.motion || [])) {
    if (!ch.blocks.some((b) => (m.before[0] === '@' ? b.type === m.before.slice(1) : b.type === 'h' && b.text === m.before))) out.push(`motion.before does not exist: ${m.before}`);
    const stage = document.createElement('div');
    stage.innerHTML = m.html;
    // A class of the site itself would bring its styles into the stage
    const site = new Set([...document.styleSheets].filter((x) => !x.ownerNode.closest('.mv')).flatMap((x) => [...x.cssRules]).flatMap((r) => r.cssText.match(/\.[a-z][\w-]*/g) || []));
    stage.querySelectorAll('[class]').forEach((x) => x.classList.forEach((c) => { if (!c.startsWith('mv-') && site.has('.' + c)) out.push(`the class ${c} is already used by the site: choose another name`); }));
    m.steps.forEach((s, i) => {
      for (const sel of [...Object.keys(s.set || {}), ...Object.keys(s.text || {}), ...(s.on || [])]) if (!stage.querySelector(sel)) out.push(`step ${i + 1}: nothing matches ${sel}`);
      for (const css of Object.values(s.set || {})) {
        for (const d of css.split(/;(?![^(]*\))/).filter(Boolean)) {
          const at = d.indexOf(':');
          if (!CSS.supports(d.slice(0, at).trim(), d.slice(at + 1).trim())) out.push(`step ${i + 1}: not valid CSS: ${d}`);
        }
      }
      for (const n of s.lines || []) if (!m.code || n < 1 || n > m.code.split('\n').length) out.push(`step ${i + 1}: there is no code line ${n}`);
    });
  }
  if (g.warmup && !ch.blocks.some((b) => b.type === 'h' && b.text === 'Exercises')) out.push('no "Exercises" heading to put the warm-up before');
  (g.warmup || []).forEach((t) => {
    if (t.kind === 'sort') {
      const keys = t.groups.map((x) => x[0]);
      t.items.forEach((x) => { if (!keys.includes(x[1]) || !x[2]) out.push(`${t.title}: check the item ${x[0]}`); });
      keys.forEach((k) => { if (!t.items.some((x) => x[1] === k)) out.push(`${t.title}: the group ${k} stays empty`); });
    } else if (t.kind === 'order') {
      if (t.items.some((x) => !x[1])) out.push(`${t.title}: an item has no hint`);
    } else if (t.kind === 'gaps') {
      const answers = [...t.code.matchAll(/\[\[(.*?)\]\](?!\])/g)].map((x) => x[1]);
      if (answers.length !== t.hints.length) out.push(`${t.title}: ${answers.length} gaps, ${t.hints.length} hints`);
      if ((t.extra || []).some((w) => answers.includes(w))) out.push(`${t.title}: a wrong word is also an answer`);
    } else out.push(`unknown kind ${t.kind}`);
  });
  return out;
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  let count = 0;
  await Promise.all([360, 1280].map(async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    let where = 'overview';
    // Errors of the course page itself (not of the learner previews in iframes, some of which are broken on purpose)
    await page.exposeFunction('__guidedError', (text) => bad(where, `error in the page: ${text}`));
    await page.addInitScript(() => {
      if (window !== window.top) return;
      addEventListener('error', (e) => window.__guidedError(e.message));
      addEventListener('unhandledrejection', (e) => window.__guidedError(String(e.reason)));
    });
    await page.goto(base);
    let ids = await page.evaluate(() => Object.keys(window.GUIDED || {}));
    if (process.env.ONLY) ids = ids.filter((id) => process.env.ONLY.split(',').includes(id));
    if (!ids.length) bad('guided', 'no content was loaded');
    for (const id of ids) {
      where = `${id} at ${width}px`;
            try {
        await page.goto(`${base}#${id}`);
        await page.waitForSelector(`.page h1`);
        if (width === 360) (await page.evaluate(content, id)).forEach((t) => bad(id, t));

        for (const mv of await page.locator('.mv').all()) {
          const look = () => mv.locator('.mv-stage').evaluate((s) => s.innerHTML.replace(/ (class|style)=""/g, ''));
          // Nothing may stick out of the stage, except what a step makes invisible
          const wide = () => mv.locator('.mv-stage').evaluate((s) => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('div, span, b')].filter((x) => { const q = x.getBoundingClientRect(); return q.width && getComputedStyle(x).opacity !== '0' && (q.right > r.right + 1 || q.left < r.left - 1); }).map((x) => x.className); });
          const states = [await look()];
          const steps = await mv.locator('.mv-says p').count();
          for (let i = 1; i < steps; i++) { await mv.locator('.mv-next').click(); states.push(await look()); const w = await wide(); if (w.length) bad(where, `step ${i + 1} sticks out of the stage: ${w.join(', ')}`); }
          for (let i = steps - 2; i >= 0; i--) { await mv.locator('.mv-back').click(); if ((await look()) !== states[i]) bad(where, `going back to step ${i + 1} looks different`); }
        }

        const tasks = page.locator('.wu-task');
        for (let t = 0; t < await tasks.count(); t++) {
          const task = tasks.nth(t), say = task.locator('.wu-say');
          // One wrong tap: with every choice tapped once, at least one must be refused
          const info = await page.evaluate(([i, n]) => GUIDED[i].warmup[n], [id, t]);
          if (info.kind === 'order') await task.locator('.wu-pick').filter({ hasText: await page.evaluate((s) => { const d = document.createElement('div'); d.innerHTML = mini(s); return d.textContent; }, info.items[info.items.length - 1][0]) }).last().click();
          else if (info.kind === 'gaps') await task.locator(`.wu-pick[data-w=${JSON.stringify(info.extra[0])}]`).click();
          else {
            const text = await task.locator('.wu-card').innerHTML();
            const key = await page.evaluate(([i, n, h]) => GUIDED[i].warmup[n].items.find((x) => { const d = document.createElement('div'); d.innerHTML = mini(x[0]); return d.innerHTML === h; })[1], [id, t, text]);
            await task.locator('.wu-group .wu-pick').nth(info.groups.findIndex((g) => g[0] !== key)).click();
          }
          if (!/Not yet/.test(await say.innerText())) bad(where, `${info.title}: a wrong tap is accepted`);
          for (let i = 0; i < 20 && await task.locator('.wu-show').isVisible(); i++) await task.locator('.wu-show').click();
          if (!/Well done/.test(await say.innerText())) bad(where, `${info.title}: it cannot be finished`);
          count++;
        }
        if (await tasks.count() && !(await page.locator('.wu .pill.good').count())) bad(where, 'the warm-up is not marked as done');
        if (await tasks.count()) {
          await tasks.first().locator('.wu-again').click();
          if (!(await tasks.first().locator('.wu-show').isVisible())) bad(where, 'the warm-up cannot be started again');
        }
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (over > 0) bad(where, `the page scrolls sideways by ${over}px`);
      } catch (e) { bad(where, e.message.split('\n')[0]); }
      console.log(`${problems.some((p) => p.startsWith(id)) ? '✖' : '✔'} ${where}`);
    }
    await context.close();
  }));
  await browser.close();
  server.close();
  console.log(`\n${count} warm-up tasks solved.`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`); process.exit(1); }
  console.log('All animations and warm-ups work.');
})();
