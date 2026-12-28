/* The inside of a database, to touch: a page, a buffer pool, a B+ tree, and what a join or a sort costs.
   Everything here is a model in JavaScript, small enough to see. Used by chapters 134 to 137 of Level 7.

   Blocks for the chapters:
     { type: 'slotlab', title }                                       a slotted page of 128 bytes
     { type: 'bufferlab', title, reads: '1 2 3 1', frames: 3 }        replacement policies on a list of reads
     { type: 'btreelab', title, order: 4, keys: [5, 9] }              a B+ tree: insert, delete, search
     { type: 'iolab', title, kind: 'join' | 'sort' }                  costs, counted in pages
     { type: 'exercise', lang: 'calc', id, kind, title, task, fields: [{ label, answer, unit, hint }], hint, explain }
         an exercise with results to type in. Numbers may have commas or spaces for the thousands;
         an answer that is a text is compared without spaces, brackets and capital letters. */

const inTidy = (s) => String(s).toLowerCase().replace(/[\s{}()[\]]/g, '');
const inSame = (a, b) => (typeof b === 'number' ? /\d/.test(a) && Number(inTidy(a).replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')) === b : inTidy(a) === inTidy(b));
const inNum = (n) => Math.round(n).toLocaleString('en-US');
const inHead = (b, icon) => `<div class="cw-head"><span class="hd-title">${icon} ${esc(b.title)} <small>(a model)</small></span></div>`;

/* ---------- A slotted page ---------- */
const PG = { size: 128, head: 8, slot: 4 };
const pgNew = () => ({ slots: [], low: PG.size });
const pgLive = (p) => p.slots.filter(Boolean);
/* The hole in the middle, and all free bytes together */
const pgGap = (p) => p.low - PG.head - PG.slot * p.slots.length;
const pgFree = (p) => PG.size - PG.head - PG.slot * p.slots.length - pgLive(p).reduce((n, r) => n + r.text.length, 0);
function pgInsert(p, text) {
  const again = p.slots.indexOf(null), need = text.length + (again < 0 ? PG.slot : 0);
  if (pgFree(p) < need) return { ok: false, why: `The row needs ${need} bytes, and only ${pgFree(p)} are free. The database takes another page.` };
  if (pgGap(p) < need) return { ok: false, why: `${pgFree(p)} bytes are free, but not in one piece. Tidy up first.` };
  p.low -= text.length;
  const row = { at: p.low, text }, n = again < 0 ? p.slots.push(row) : (p.slots[again] = row, again + 1);
  return { ok: true, why: `The row is ${text.length} bytes long and begins at byte ${row.at}. ${again < 0 ? 'A new slot' : 'The free slot'} ${n} points to it.` };
}
function pgTidy(p) {
  p.low = PG.size;
  for (const r of pgLive(p).sort((a, b) => b.at - a.at)) { p.low -= r.text.length; r.at = p.low; }
}
function mountSlotLab(el, b) {
  let page, says;
  el.innerHTML = `${inHead(b, '📄')}
    <form class="in-row"><label>A row to store <input class="in-text" maxlength="40" value="Naxos, 07:25"></label><button class="btn">Insert</button></form>
    <div class="in-body"></div><div class="cw-bar"><button type="button" class="small-btn in-tidy">Tidy up</button><button type="button" class="small-btn in-reset">Start again</button></div>`;
  const body = $('.in-body', el), text = $('.in-text', el);
  const draw = () => {
    const pc = (n) => `${(n / PG.size) * 100}%`, end = PG.head + PG.slot * page.slots.length;
    body.innerHTML = `<div class="sl-bytes" role="img" aria-label="The page: ${pgLive(page).length} rows, ${pgFree(page)} free bytes"><i class="sl-hd" style="left:0;width:${pc(PG.head)}"></i>${page.slots.map((s, i) => `<i class="sl-sl" style="left:${pc(PG.head + PG.slot * i)};width:${pc(PG.slot)}">${i + 1}</i>`).join('')}${page.slots.map((r, i) => (r ? `<i class="sl-rw" style="left:${pc(r.at)};width:${pc(r.text.length)}">${i + 1}</i>` : '')).join('')}</div>
      <p class="sl-scale"><span>byte 0</span><span>header, slots →</span><span>← rows</span><span>${PG.size}</span></p>
      <p class="in-says" aria-live="polite">${says}</p>
      <ul class="fd-list sl-list">${page.slots.map((r, i) => `<li><b>Slot ${i + 1}</b> ${r ? `→ byte ${r.at}, ${r.text.length} bytes: <code>${esc(r.text)}</code> <button type="button" class="small-btn" data-del="${i}" aria-label="Delete the row of slot ${i + 1}">Delete</button>` : '→ empty'}</li>`).join('') || '<li>The page is empty.</li>'}</ul>
      <p>Free: <b>${pgFree(page)}</b> bytes, in one piece: <b>${pgGap(page)}</b>. The slots end at byte ${end}, the rows begin at byte ${page.low}.</p>`;
    body.querySelectorAll('[data-del]').forEach((x) => x.addEventListener('click', () => { const i = +x.dataset.del; page.slots[i] = null; says = `Slot ${i + 1} is empty now. The bytes of the row are free, but nothing has moved.`; draw(); }));
  };
  const reset = () => { page = pgNew(); for (const t of ['Kea, 08:00', 'Santorini, 07:00, Blue Star', 'Syros, 08:00']) pgInsert(page, t); says = 'Three rows of different lengths. The slots grow from the left, and the rows from the right.'; draw(); };
  $('form', el).addEventListener('submit', (e) => { e.preventDefault(); if (!text.value.trim()) return; says = pgInsert(page, text.value.trim()).why; draw(); });
  $('.in-tidy', el).addEventListener('click', () => { pgTidy(page); says = 'The rows have moved together. Only the slots had to change. The numbers of the slots are the same, so everybody outside still finds the rows.'; draw(); });
  $('.in-reset', el).addEventListener('click', reset);
  reset();
}

/* ---------- A buffer pool. Each step: { page, hit, out, frames } ---------- */
const BUF = {
  FIFO: 'throws out the page that came in first',
  LRU: 'throws out the page that was not used for the longest time',
  CLOCK: 'gives each page a second chance: a cheap way to be almost LRU',
  OPT: 'throws out the page that will be needed last. It looks into the future, so nobody can build it. It shows what is possible',
};
function bufRun(reads, size, policy) {
  const frames = Array(size).fill(null), came = Array(size).fill(0), used = Array(size).fill(0), bit = Array(size).fill(0), steps = [];
  let hand = 0;
  reads.forEach((page, t) => {
    let i = frames.indexOf(page); const hit = i >= 0; let out = null;
    if (!hit) {
      i = frames.indexOf(null);
      if (i < 0) {
        if (policy === 'FIFO') i = came.indexOf(Math.min(...came));
        else if (policy === 'LRU') i = used.indexOf(Math.min(...used));
        else if (policy === 'OPT') { const next = frames.map((p) => { const k = reads.indexOf(p, t + 1); return k < 0 ? Infinity : k; }); i = next.indexOf(Math.max(...next)); }
        else { while (bit[hand]) { bit[hand] = 0; hand = (hand + 1) % size; } i = hand; }
        out = frames[i];
      }
      if (policy === 'CLOCK') hand = (i + 1) % size;
      frames[i] = page; came[i] = t + 1;
    }
    used[i] = t + 1; bit[i] = 1;
    steps.push({ page, hit, out, at: i, frames: [...frames] });
  });
  return { steps, hits: steps.filter((s) => s.hit).length };
}
function mountBufferLab(el, b) {
  let policy = 'LRU';
  el.innerHTML = `${inHead(b, '🧺')}
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="in-row"><label>Pages that are read, in this order <input class="in-reads" value="${esc(b.reads)}" inputmode="numeric"></label><label>Places in memory <input class="in-frames" type="number" min="1" max="8" value="${b.frames}"></label></div>
    <div class="fd-chips in-row" role="group" aria-label="Policy">${Object.keys(BUF).map((k) => `<button type="button" class="small-btn" aria-pressed="${k === policy}">${k}</button>`).join('')}</div><div class="in-body" aria-live="polite"></div>`;
  const body = $('.in-body', el), R = $('.in-reads', el), F = $('.in-frames', el);
  const draw = () => {
    const reads = (R.value.match(/\w+/g) || []).slice(0, 40), size = Math.min(8, Math.max(1, +F.value || 1));
    if (!reads.length) { body.innerHTML = '<p>Type the numbers of some pages.</p>'; return; }
    const { steps, hits } = bufRun(reads, size, policy);
    body.innerHTML = `<p><b>${policy}</b> ${BUF[policy]}.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-label="What is in memory after each read"><table class="fd-chase bf"><thead><tr><th scope="row">read</th>${steps.map((s) => `<th scope="col">${esc(s.page)}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: size }, (_, i) => `<tr><th scope="row">${i + 1}</th>${steps.map((s) => `<td${s.at === i ? ` class="${s.hit ? 'fd-a' : 'bf-new'}"` : ''}>${esc(s.frames[i] ?? '')}</td>`).join('')}</tr>`).join('')}<tr><th scope="row"></th>${steps.map((s) => `<td>${s.hit ? 'hit' : 'disk'}</td>`).join('')}</tr></tbody></table></div>
      <p><b>${hits} of ${reads.length}</b> reads were hits, and ${reads.length - hits} went to the disk.</p>
      <p>All policies: ${Object.keys(BUF).map((k) => `${k} ${bufRun(reads, size, k).hits}`).join(', ')} hits.</p>`;
  };
  el.querySelectorAll('.fd-chips button').forEach((x) => x.addEventListener('click', () => { policy = x.textContent; el.querySelectorAll('.fd-chips button').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); draw(); }));
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { const [, reads, size] = b.examples[+x.dataset.ex]; R.value = reads; F.value = size; draw(); }));
  R.addEventListener('input', draw); F.addEventListener('input', draw);
  draw();
}

/* ---------- A B+ tree. order: the most children of an inner node; a leaf holds at most order − 1 keys ----------
   A key equal to a separator is in the right child. Leaves: { keys }, inner nodes: { keys, kids } */
class BPlus {
  constructor(order) { this.order = order; this.root = { keys: [] }; this.log = []; }
  get max() { return this.order - 1; }
  min(n) { return n.kids ? Math.ceil(this.order / 2) - 1 : Math.ceil(this.max / 2); }
  static way(n, key) { const i = n.keys.findIndex((k) => key < k); return i < 0 ? n.keys.length : i; }
  path(key) { const p = [this.root]; while (p.at(-1).kids) p.push(p.at(-1).kids[BPlus.way(p.at(-1), key)]); return p; }
  has(key) { return this.path(key).at(-1).keys.includes(key); }
  say(msg) { this.log.push(msg); }
  insert(key) {
    this.log = [];
    const path = this.path(key), leaf = path.at(-1);
    if (leaf.keys.includes(key)) { this.say(`${key} is there already.`); return false; }
    leaf.keys.push(key); leaf.keys.sort((a, b) => a - b);
    this.say(`${key} belongs into the leaf [${leaf.keys.join(' ')}].`);
    for (let i = path.length - 1; path[i].keys.length > this.max; i--) {
      const n = path[i], up = path[i - 1];
      let right, sep;
      if (n.kids) { const m = Math.floor(n.keys.length / 2); sep = n.keys[m]; right = { keys: n.keys.splice(m + 1), kids: n.kids.splice(m + 1) }; n.keys.pop(); this.say(`Too many keys in an inner node as well. It is split, and ${sep} <b>moves</b> up.`); }
      else { right = { keys: n.keys.splice(Math.ceil(n.keys.length / 2)) }; sep = right.keys[0]; this.say(`That is one too many. The leaf is split into [${n.keys.join(' ')}] and [${right.keys.join(' ')}], and a <b>copy</b> of ${sep} goes up.`); }
      if (up) { const at = up.kids.indexOf(n); up.keys.splice(at, 0, sep); up.kids.splice(at + 1, 0, right); } else { this.root = { keys: [sep], kids: [n, right] }; this.say('The root was split, so there is a new root. The tree is one level higher.'); break; }
    }
    return true;
  }
  delete(key) {
    this.log = [];
    const path = this.path(key), leaf = path.at(-1);
    if (!leaf.keys.includes(key)) { this.say(`${key} is not there.`); return false; }
    leaf.keys.splice(leaf.keys.indexOf(key), 1);
    this.say(`${key} is removed from its leaf.${path.slice(0, -1).some((n) => n.keys.includes(key)) ? ` In an inner node, ${key} may stay: there it is only a signpost.` : ''}`);
    for (let i = path.length - 1; i > 0 && path[i].keys.length < this.min(path[i]); i--) {
      const n = path[i], up = path[i - 1], at = up.kids.indexOf(n), L = up.kids[at - 1], R = up.kids[at + 1], rich = (x) => x && x.keys.length > this.min(x);
      if (rich(L)) {
        if (n.kids) { n.keys.unshift(up.keys[at - 1]); up.keys[at - 1] = L.keys.pop(); n.kids.unshift(L.kids.pop()); } else { n.keys.unshift(L.keys.pop()); up.keys[at - 1] = n.keys[0]; }
        this.say('Now it holds too few. Its left neighbour has enough, and gives one away. The signpost above them changes.'); break;
      }
      if (rich(R)) {
        if (n.kids) { n.keys.push(up.keys[at]); up.keys[at] = R.keys.shift(); n.kids.push(R.kids.shift()); } else { n.keys.push(R.keys.shift()); up.keys[at] = R.keys[0]; }
        this.say('Now it holds too few. Its right neighbour has enough, and gives one away. The signpost above them changes.'); break;
      }
      const [a, b, k] = L ? [L, n, at - 1] : [n, R, at];
      if (a.kids) { a.keys.push(up.keys[k]); a.kids.push(...b.kids); }
      a.keys.push(...b.keys); up.keys.splice(k, 1); up.kids.splice(k + 1, 1);
      this.say(`Now it holds too few, and no neighbour can give one away. Two ${a.kids ? 'inner nodes' : 'leaves'} are merged into [${a.keys.join(' ')}], and one signpost above goes away.`);
    }
    if (this.root.kids && this.root.kids.length === 1) { this.root = this.root.kids[0]; this.say('The root has only one child left, so the child becomes the root. The tree is one level lower.'); }
    return true;
  }
  levels() { let n = 1, x = this.root; while (x.kids) { x = x.kids[0]; n++; } return n; }
}
function mountBtreeLab(el, b) {
  let tree, mark = [], says = [];
  el.innerHTML = `${inHead(b, '🌳')}
    <form class="in-row"><label>Key <input class="in-key" type="number" min="0" max="999" value="${b.next ?? 40}"></label><button class="btn" value="insert">Insert</button><button class="small-btn" value="delete">Delete</button><button class="small-btn" value="find">Search</button></form>
    <div class="in-body"></div>
    <div class="cw-bar"><label class="in-order">Most children <select>${[3, 4, 5, 6].map((n) => `<option${n === b.order ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="small-btn in-ten">Insert 10 random keys</button><button type="button" class="small-btn in-reset">Start again</button></div>`;
  const body = $('.in-body', el), order = $('select', el);
  const draw = () => {
    const node = (n) => `<li><span class="ra-node bt-node${mark.includes(n) ? ' on' : ''}">${n.keys.map((k) => `<b>${k}</b>`).join('') || '∅'}</span>${n.kids ? `<ul>${n.kids.map(node).join('')}</ul>` : ''}</li>`;
    body.innerHTML = `<div class="ra-tree"><ul>${node(tree.root)}</ul></div><div class="in-says" aria-live="polite">${says.map((s) => `<p>${s}</p>`).join('')}</div>`;
    const wide = $('.ra-tree', body), on = $('.bt-node.on:last-of-type', body) && [...body.querySelectorAll('.bt-node.on')].at(-1);
    wide.scrollLeft = on ? on.getBoundingClientRect().left - wide.getBoundingClientRect().left - wide.clientWidth / 2 + on.offsetWidth / 2 : (wide.scrollWidth - wide.clientWidth) / 2;
  };
  const reset = () => { tree = new BPlus(+order.value); b.keys.forEach((k) => tree.insert(k)); mark = []; says = [`An inner node has at most ${tree.order} children, and a leaf at most ${tree.max} keys. All leaves are on the same level.`]; draw(); };
  $('form', el).addEventListener('submit', (e) => {
    e.preventDefault();
    const field = $('.in-key', el), key = Math.round(+field.value), what = e.submitter ? e.submitter.value : 'insert';
    if (field.value === '' || Number.isNaN(key)) return;
    if (what === 'find') { mark = tree.path(key); says = [`${mark.length} ${mark.length === 1 ? 'page' : 'pages'} read. ${tree.has(key) ? `${key} is there.` : `If ${key} existed, it would be in the last one. So it does not exist.`}`]; }
    else { tree[what](key); mark = tree.path(key); says = tree.log; }
    draw();
  });
  $('.in-ten', el).addEventListener('click', () => { for (let i = 0; i < 10; i++) tree.insert(Math.floor(Math.random() * 100)); mark = []; says = [`The tree has ${tree.levels()} levels now.`]; draw(); });
  $('.in-reset', el).addEventListener('click', reset); order.addEventListener('change', reset);
  reset();
}

/* ---------- Costs in pages ---------- */
const ioSort = (b, B) => { const runs = Math.ceil(b / B); let left = runs, merges = 0; while (left > 1) { left = Math.ceil(left / (B - 1)); merges++; } return { runs, merges, cost: 2 * b * (1 + merges) }; };
function ioJoin({ r, nr, s, ns, m, c }) {
  const small = Math.min(r, s);
  return [
    ['Row by row', r + nr * s, 'r + n<sub>r</sub> · s'],
    ['Block by block', r + Math.ceil(r / (m - 2)) * s, 'r + ⌈r / (M − 2)⌉ · s'],
    ['With an index on S', r + nr * c, 'r + n<sub>r</sub> · c'],
    ['Sort and merge', ioSort(r, m).cost + ioSort(s, m).cost + r + s, 'sort(r) + sort(s) + r + s'],
    ['Hash', small <= m - 2 ? r + s : 3 * (r + s), small <= m - 2 ? 'r + s, because the smaller table fits into memory' : '3 · (r + s)', small > m - 2 && small > (m - 1) * (m - 2)],
  ];
}
function mountIoLab(el, b) {
  const join = b.kind === 'join', F = join
    ? [['r', 'Pages of R (outside)', 100, 1, 1e6], ['nr', 'Rows of R', 5000, 1, 1e8], ['s', 'Pages of S (inside)', 1000, 1, 1e6], ['m', 'Pages in memory, M', 52, 3, 1e6], ['c', 'Pages per search in the index of S, c', 4, 1, 100]]
    : [['b', 'Pages of the table', 1000, 1, 1e9], ['m', 'Pages in memory, M', 11, 3, 1e6]];
  const from = b.start || {};
  el.innerHTML = `${inHead(b, '🧾')}<div class="in-row in-grid">${F.map(([k, label, v, min, max]) => `<label>${label} <input type="number" data-k="${k}" min="${min}" max="${max}" value="${from[k] ?? v}"></label>`).join('')}</div><div class="in-body" aria-live="polite"></div>`;
  const body = $('.in-body', el);
  const draw = () => {
    const v = Object.fromEntries(F.map(([k, , d, min, max]) => [k, Math.min(max, Math.max(min, Math.round(+$(`[data-k="${k}"]`, el).value) || min))]));
    if (join) {
      const list = ioJoin(v), top = Math.max(...list.map((x) => x[1])), best = Math.min(...list.map((x) => x[1]));
      body.innerHTML = `<table class="io-t"><thead><tr><th scope="col">Way</th><th scope="col">Pages read or written</th></tr></thead><tbody>${list.map(([name, cost, how, deep]) => `<tr${cost === best ? ' class="io-best"' : ''}><th scope="row">${name}<small>${how}</small></th><td><b>${inNum(cost)}</b><i style="width:${Math.max(1, (Math.log10(cost + 1) / Math.log10(top + 1)) * 100)}%"></i>${deep ? '<small>Memory is too small to do it in one round, so it is even more.</small>' : ''}</td></tr>`).join('')}</tbody></table><p>The bars grow by powers of ten. Writing out the result is not counted.</p>`;
    } else {
      const { runs, merges, cost } = ioSort(v.b, v.m), rows = []; let left = runs;
      while (left > 1) { const next = Math.ceil(left / (v.m - 1)); rows.push(`<li>Merge ${inNum(v.m - 1)} runs at a time: ${inNum(left)} runs become <b>${inNum(next)}</b>.</li>`); left = next; }
      body.innerHTML = `<ol class="fd-list"><li>Read ${inNum(v.m)} pages, sort them in memory, write them: <b>${inNum(runs)}</b> sorted ${runs === 1 ? 'run' : 'runs'}.</li>${rows.join('')}</ol><p>${1 + merges} ${merges ? 'passes' : 'pass'}, and each one reads and writes all pages: 2 · ${inNum(v.b)} · ${1 + merges} = <b>${inNum(cost)}</b> pages.</p>`;
    }
  };
  el.querySelectorAll('input').forEach((x) => x.addEventListener('input', draw));
  draw();
}

/* ---------- Block: an exercise with results to type in ---------- */
function mountCalcExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}</div>
    <form class="calc" autocomplete="off">${b.fields.map((f, i) => `<label><span>${f.label}</span><span class="calc-in"><input data-i="${i}" ${typeof f.answer === 'number' ? 'inputmode="decimal"' : 'spellcheck="false" autocapitalize="off"'} aria-describedby="${b.id}-${i}">${f.unit ? ` <small>${f.unit}</small>` : ''}</span></label>`).join('')}
    <div class="ex-actions"><button class="btn check">Check my answer</button>${b.hint ? '<button type="button" class="small-btn hint-btn" aria-expanded="false">Hint</button>' : ''}
      <button type="button" class="small-btn sol-btn">Show the solution</button><button type="button" class="small-btn reset">Start again</button></div></form>
    <div class="hint-box" hidden></div><div class="report" aria-live="polite"></div>`;
  const report = $('.report', el), slot = $('.solved-slot', el), fields = [...el.querySelectorAll('.calc input')];
  const paintSolved = () => { slot.innerHTML = state.ex && state.ex[b.id] ? '<span class="pill good">✓ Solved</span>' : ''; };
  paintSolved();
  $('.calc', el).addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = b.fields.map((f, i) => inSame(fields[i].value, f.answer)), all = ok.every(Boolean);
    report.innerHTML = `<p class="results-summary ${all ? 'ok' : 'bad'}">${all ? '🎉 Well done! Everything is right.' : `${ok.filter(Boolean).length} of ${ok.length} are right. Look at the ones marked ✗ again.`}</p>
      <ul class="results">${b.fields.map((f, i) => `<li><span class="${ok[i] ? 'ok' : 'bad'}">${ok[i] ? '✓' : '✗'}</span><span id="${b.id}-${i}">${f.label}${ok[i] ? '' : fields[i].value.trim() === '' ? ' Nothing is written here yet.' : f.hint ? ` ${f.hint}` : ''}</span></li>`).join('')}</ul>${all && b.explain ? `<p class="calc-why">${b.explain}</p>` : ''}`;
    if (all) { state.ex = state.ex || {}; state.ex[b.id] = Date.now(); save(); paintSolved(); }
  });
  if (b.hint) $('.hint-btn', el).addEventListener('click', (e) => {
    const box = $('.hint-box', el), open = box.hidden;
    box.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open));
    box.innerHTML = open ? `<div class="callout tip ex-hint" role="note"><span class="callout-title">💡 Hint</span><p>${b.hint}</p></div>` : '';
  });
  $('.sol-btn', el).addEventListener('click', () => {
    report.innerHTML = `<div class="callout tip ex-hint" role="note"><span class="callout-title">The solution</span><ul class="fd-list">${b.fields.map((f) => `<li>${f.label} <b>${typeof f.answer === 'number' && Number.isInteger(f.answer) ? inNum(f.answer) : esc(f.answer)}</b></li>`).join('')}</ul>${b.explain ? `<p>${b.explain}</p>` : ''}
      <p><button type="button" class="small-btn use-sol">Fill it in</button></p></div>`;
    $('.use-sol', report).addEventListener('click', () => { b.fields.forEach((f, i) => { fields[i].value = f.answer; }); });
  });
  $('.reset', el).addEventListener('click', () => { fields.forEach((x) => { x.value = ''; }); report.innerHTML = ''; });
}
