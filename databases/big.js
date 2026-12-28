/* Many computers and many rows, to touch: keys over several nodes, quorums, two-phase commit, and a table
   stored by row or by column. Small models in JavaScript, used by chapters 142, 143 and 145 of Level 7.

   Blocks for the chapters (all: { type, title }):
     partlab     keys over nodes: by the remainder, on a ring, by ranges; what moves when a node is added
     quorumlab   N copies, W for writing, R for reading
     twopclab    the messages of a two-phase commit, with a failure at a chosen moment
     columnlab   the same rows by row and by column, sorted in different ways */

const bgHead = (b, icon) => `<div class="cw-head"><span class="hd-title">${icon} ${esc(b.title)} <small>(a model)</small></span></div>`;
const bgChips = (list, on, label) => `<div class="fd-chips in-row" role="group" aria-label="${label}">${list.map(([k, name]) => `<button type="button" class="small-btn" data-k="${k}" aria-pressed="${k === on}">${name}</button>`).join('')}</div>`;
function bgPick(el, set) { el.querySelectorAll('.fd-chips [data-k]').forEach((x) => x.addEventListener('click', () => { x.parentElement.querySelectorAll('button').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); set(x.dataset.k); })); }

/* ---------- Keys over nodes ---------- */
/* FNV-1a, and then the bits well mixed: a number from 0 to 2^32 − 1 */
function bgHash(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; }
const PT_KEYS = Array.from({ length: 1000 }, (_, i) => i + 1);
const PT = {
  mod: ['Remainder', 'node = h(key) mod n. Very simple, but n is in the formula.', (n) => (k) => bgHash(k) % n],
  ring: ['Ring', 'Each node has 50 points on a ring. A key belongs to the next point after its own hash. This is consistent hashing.', (n) => { const ring = Array.from({ length: n * 50 }, (_, i) => [bgHash(`node ${i % n} point ${Math.floor(i / n)}`), i % n]).sort((a, b) => a[0] - b[0]); return (k) => { const h = bgHash(k); return (ring.find((p) => p[0] >= h) || ring[0])[1]; }; }],
  range: ['Ranges', 'Each node gets a piece of the sorted keys: 1 to …, and so on. Neighbours stay together.', (n) => (k) => Math.min(n - 1, Math.floor(((k - 1) * n) / PT_KEYS.length))],
};
function ptMove(how, n) { const a = PT[how][2](n), b = PT[how][2](n + 1); return PT_KEYS.filter((k) => a(k) !== b(k)).length; }
function mountPartLab(el, b) {
  let how = 'mod', n = 4;
  el.innerHTML = `${bgHead(b, '🧩')}${bgChips(Object.entries(PT).map(([k, v]) => [k, v[0]]), how, 'How the keys are divided')}<div class="in-body" aria-live="polite"></div><div class="cw-bar"><button type="button" class="small-btn" data-n="1">One node more</button><button type="button" class="small-btn" data-n="-1">One node less</button></div>`;
  const body = $('.in-body', el);
  const draw = () => {
    const at = PT[how][2](n), sum = Array(n).fill(0); PT_KEYS.forEach((k) => sum[at(k)]++);
    const near = [...new Set(Array.from({ length: 20 }, (_, i) => at(101 + i)))].length, moved = ptMove(how, n);
    body.innerHTML = `<p>${PT[how][1]}</p><table class="io-t"><thead><tr><th scope="col">Node</th><th scope="col">Of 1,000 keys</th></tr></thead><tbody>${sum.map((s, i) => `<tr><th scope="row">${i + 1}</th><td><b>${s}</b><i style="width:${(s / Math.max(...sum)) * 100}%"></i></td></tr>`).join('')}</tbody></table>
      <p>If a ${['', '', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][n]} node comes, <b>${moved}</b> of 1,000 keys must move. The best possible is ${Math.round(1000 / (n + 1))}, the part of the new node.</p>
      <p>The question “all keys from 101 to 120” must ask <b>${near}</b> of ${n} nodes.</p>`;
    el.querySelectorAll('[data-n]').forEach((x) => { x.disabled = n + +x.dataset.n < 2 || n + +x.dataset.n > 8; });
  };
  bgPick(el, (k) => { how = k; draw(); });
  el.querySelectorAll('[data-n]').forEach((x) => x.addEventListener('click', () => { n += +x.dataset.n; draw(); }));
  draw();
}

/* ---------- Quorums ---------- */
function mountQuorumLab(el, b) {
  const v = { N: 3, W: 2, R: 2 };
  el.innerHTML = `${bgHead(b, '🗳️')}<div class="in-row in-grid">${[['N', 'N: copies'], ['W', 'W: copies that must confirm a write'], ['R', 'R: copies that a read asks']].map(([k, t]) => `<label>${t} <input type="number" min="1" max="7" data-q="${k}" value="${v[k]}"></label>`).join('')}</div><div class="in-body" aria-live="polite"></div>`;
  const body = $('.in-body', el);
  const draw = () => {
    const get = (k, max) => Math.min(max, Math.max(1, Math.round(+$(`[data-q="${k}"]`, el).value) || 1)), N = get('N', 7), W = get('W', N), R = get('R', N), both = Math.max(0, W + R - N);
    body.innerHTML = `<div class="qu">${Array.from({ length: N }, (_, i) => { const w = i < W, r = i >= N - R; return `<span class="${w ? 'qu-w ' : ''}${r ? 'qu-r' : ''}">${i + 1}<small>${w ? 'new' : 'old'}${r ? ', asked' : ''}</small></span>`; }).join('')}</div>
      <p>The worst case: the write has reached only ${W} of ${N}, and the read asks the ${R} at the other end.</p>
      <p>${both ? `W + R = ${W + R} is larger than N = ${N}. So at least <b>${both}</b> of the copies that are asked ${both === 1 ? 'has' : 'have'} the new value. The version number tells which one is newer.` : `W + R = ${W + R} is not larger than N = ${N}. So a read can meet only old copies: a <b>stale read</b>.`}</p>
      <ul class="fd-list"><li>Writing is possible while at most <b>${N - W}</b> ${N - W === 1 ? 'node is' : 'nodes are'} down.</li><li>Reading is possible while at most <b>${N - R}</b> ${N - R === 1 ? 'node is' : 'nodes are'} down.</li>${2 * W > N ? '' : '<li>W is not more than half of N. So two writes at the same time can reach <b>different</b> copies, and nobody notices.</li>'}</ul>`;
  };
  el.querySelectorAll('input').forEach((x) => x.addEventListener('input', draw));
  draw();
}

/* ---------- Two-phase commit: [who, what happens, what goes into the log] ---------- */
const C2 = {
  yes: ['All is well', [['C', 'asks A and B: can you commit?', ''], ['A', 'has done its part and says yes', 'prepared'], ['B', 'has done its part and says yes', 'prepared'], ['C', 'decides: commit. From this moment it is final', 'commit'], ['A', 'gets the message and commits', 'commit'], ['B', 'gets the message and commits', 'commit'], ['C', 'has two confirmations, and can forget the transaction', 'end']], 'Committed everywhere.'],
  no: ['B says no', [['C', 'asks A and B: can you commit?', ''], ['A', 'has done its part and says yes', 'prepared'], ['B', 'cannot do its part (no seat is free) and says no', 'abort'], ['C', 'decides: abort. One no is enough', 'abort'], ['A', 'gets the message and takes its part back', 'abort']], 'Rolled back everywhere.'],
  dead: ['B is dead before it answers', [['C', 'asks A and B: can you commit?', ''], ['A', 'has done its part and says yes', 'prepared'], ['B', '💥 does not answer', ''], ['C', 'waits for some time. Without an answer from everybody, it decides: abort', 'abort'], ['A', 'gets the message and takes its part back', 'abort'], ['B', 'starts again, finds no “prepared” in its log, and takes its part back', 'abort']], 'Rolled back everywhere. Nobody had to wait for B.'],
  late: ['B is dead after its yes', [['C', 'asks A and B: can you commit?', ''], ['A', 'has done its part and says yes', 'prepared'], ['B', 'has done its part and says yes', 'prepared'], ['B', '💥 is dead', ''], ['C', 'has two times yes and decides: commit', 'commit'], ['A', 'gets the message and commits', 'commit'], ['B', 'starts again and finds “prepared”. It may not decide alone, and asks C', ''], ['C', 'looks into its log and answers: commit', ''], ['B', 'commits', 'commit']], 'Committed everywhere. That is what the log is for.'],
  coord: ['C is dead after the votes', [['C', 'asks A and B: can you commit?', ''], ['A', 'has done its part and says yes', 'prepared'], ['B', 'has done its part and says yes', 'prepared'], ['C', '💥 is dead before it has told anybody', ''], ['A', 'may not commit (perhaps C has decided to abort) and not abort (perhaps to commit). It waits and keeps its locks', ''], ['B', 'is in the same position. The two of them do not know more together', ''], ['C', 'starts again. Its log has no decision, so it decides: abort', 'abort'], ['A', 'takes its part back, and at last gives its locks back', 'abort'], ['B', 'does the same', 'abort']], 'Right in the end. But A and B were <b>blocked</b> until C came back. That is the weak point of two-phase commit.'],
};
function mountTwoPcLab(el, b) {
  let k = 'yes', n = 0;
  el.innerHTML = `${bgHead(b, '🤝')}${bgChips(Object.entries(C2).map(([key, v]) => [key, v[0]]), k, 'What goes wrong')}<div class="in-body"></div><div class="cw-bar"><button type="button" class="btn c2-next">Next step</button><button type="button" class="small-btn c2-all">All steps</button></div>`;
  const body = $('.in-body', el);
  const draw = () => {
    const [, steps, end] = C2[k];
    body.innerHTML = `<p>C is the coordinator, A and B have the two parts of the data.</p><div class="table-scroll" tabindex="0" role="region" aria-label="The steps"><table class="tx-log"><thead><tr><th scope="col"></th><th scope="col">What happens</th><th scope="col">In the log</th></tr></thead><tbody aria-live="polite">${steps.slice(0, n + 1).map(([who, what, log]) => `<tr${what.startsWith('💥') ? ' class="tx-bad"' : ''}><th scope="row">${who}</th><td>${what}</td><td>${log ? `<code>${log}</code>` : ''}</td></tr>`).join('')}</tbody></table></div>${n >= steps.length - 1 ? `<p><b>The end.</b> ${end}</p>` : ''}`;
    $('.c2-next', el).disabled = $('.c2-all', el).disabled = n >= steps.length - 1;
  };
  bgPick(el, (x) => { k = x; n = 0; draw(); });
  $('.c2-next', el).addEventListener('click', () => { n++; draw(); });
  $('.c2-all', el).addEventListener('click', () => { n = C2[k][1].length - 1; draw(); });
  draw();
}

/* ---------- By row and by column ---------- */
const CO_ROWS = Array.from({ length: 24 }, (_, i) => ({ day: `07-0${1 + (i * 5) % 3}`, island: ['Naxos', 'Kea', 'Paros', 'Naxos'][(i * 7 + (i >> 2)) % 4], seats: 1 + (i * 3) % 4 }));
const CO_COLS = ['day', 'island', 'seats'];
/* Run-length encoding: [value, how often] */
function coRuns(list) { const out = []; for (const v of list) { if (out.length && out.at(-1)[0] === v) out.at(-1)[1]++; else out.push([v, 1]); } return out; }
function coSort(by) { const k = { none: [], day: ['day', 'island'], island: ['island', 'day'] }[by]; return [...CO_ROWS].sort((a, b) => { for (const c of k) if (a[c] !== b[c]) return a[c] < b[c] ? -1 : 1; return 0; }); }
function mountColumnLab(el, b) {
  let by = 'none';
  el.innerHTML = `${bgHead(b, '🏛️')}${bgChips([['none', 'As they came'], ['day', 'Sorted by day, island'], ['island', 'Sorted by island, day']], by, 'Order of the rows')}<div class="in-body" aria-live="polite"></div>`;
  const body = $('.in-body', el);
  const draw = () => {
    const rows = coSort(by), total = rows.length * CO_COLS.length;
    body.innerHTML = `<p><b>By row:</b> the values of a row lie side by side.</p><p class="co-line">${rows.slice(0, 4).map((r) => `<span>${CO_COLS.map((c) => r[c]).join(' · ')}</span>`).join('')}<span>…</span></p>
      <p><b>By column:</b> each column is its own piece. Equal neighbours are written once, with their number.</p>
      ${CO_COLS.map((c) => { const runs = coRuns(rows.map((r) => r[c])); return `<p class="co-line"><b>${c}</b>${runs.slice(0, 12).map(([v, n]) => `<span${n > 1 ? ' class="co-run"' : ''}>${v}${n > 1 ? ` × ${n}` : ''}</span>`).join('')}${runs.length > 12 ? '<span>…</span>' : ''} <small>${rows.length} values in ${runs.length} ${runs.length === 1 ? 'run' : 'runs'}</small></p>`; }).join('')}
      <p>For <code>SELECT SUM(seats) … GROUP BY day</code>, the row store reads all <b>${total}</b> values. The column store reads only <code>day</code> and <code>seats</code>: ${['day', 'seats'].map((c) => coRuns(rows.map((r) => r[c])).length).reduce((x, y) => x + y)} runs.</p>`;
  };
  bgPick(el, (k) => { by = k; draw(); });
  draw();
}
