/* Documents in the way of MongoDB: a box to try commands, and exercises. The commands run in
   databases/mongo-worker.js with mingo, a JavaScript library with the query language of MongoDB.
   It is not MongoDB: there is no server, no index and no transaction. Used by chapter 144.

   Blocks for the chapters:
     { type: 'mongolab', title, data, text, examples: [[name, text]] }
     { type: 'exercise', lang: 'mongo', id, kind, title, data, task, text, solution, hint, explain,
       ordered, probe, probeMsg, need: [[RegExp, message]] }
   data: a name from MG_DATA, or an object { collection: [documents] }. Every run begins with fresh data.
   The answer is right if its last value is the same as the one of the solution, on the visible documents
   and on others. probe: a command that runs afterwards; then its value is compared, and not the last one. */

const MG_DATA = {
  kaiki: {
    trips: [
      { _id: 1, from: 'Piraeus', to: 'Naxos', depart: '07:25', prices: { economy: 39, vip: 78 }, stops: ['Syros', 'Paros'], cars: true },
      { _id: 2, from: 'Piraeus', to: 'Naxos', depart: '15:30', prices: { economy: 72 }, stops: [] },
      { _id: 3, from: 'Rafina', to: 'Andros', depart: '07:45', prices: { economy: 25 }, stops: [], cars: true },
      { _id: 4, from: 'Rafina', to: 'Mykonos', depart: '09:00', prices: { economy: 44, vip: 90 }, stops: ['Andros', 'Tinos'], cars: true },
      { _id: 5, from: 'Piraeus', to: 'Santorini', depart: '07:00', prices: { economy: 49, vip: 95 }, stops: ['Paros', 'Naxos'], cars: true, wifi: 'free' },
      { _id: 6, from: 'Lavrio', to: 'Kea', depart: '08:00', prices: { economy: 15 }, stops: [] },
    ],
    customers: [
      { _id: 'anna', name: 'Anna', address: { city: 'Athens', street: 'Ermou 5' }, bookings: [{ trip: 1, day: '2027-07-04', seats: 2 }, { trip: 4, day: '2027-08-01', seats: 1 }] },
      { _id: 'ben', name: 'Ben', address: { city: 'Volos' }, bookings: [] },
      { _id: 'chloe', name: 'Chloe', phones: ['210 555 0101', '694 555 0102'], address: { city: 'Athens' }, bookings: [{ trip: 1, day: '2027-07-04', seats: 4 }] },
    ],
    reviews: [
      { _id: 101, trip: 1, stars: 5, text: 'On time!' },
      { _id: 102, trip: 1, stars: 4, text: 'Good coffee.' },
      { _id: 103, trip: 5, stars: 3, text: 'Long.' },
      { _id: 104, trip: 4, stars: 2, text: 'Too windy.' },
      { _id: 105, trip: 1, stars: 3, text: 'Crowded.' },
    ],
  },
};
/* Other documents of the same form, so that an answer cannot simply repeat what it sees */
function mgOther(data) {
  const d = structuredClone(data);
  if (d.trips) {
    d.trips.shift(); d.trips.forEach((t, i) => { if (t.prices) t.prices.economy += i * 11 % 17; });
    d.trips.push({ _id: 11, from: 'Rafina', to: 'Naxos', depart: '17:10', prices: { economy: 33, vip: 70 }, stops: ['Paros'] }, { _id: 12, from: 'Lavrio', to: 'Naxos', depart: '06:30', prices: { economy: 28 }, stops: ['Kea', 'Syros'], cars: true });
  }
  if (d.customers) d.customers.push({ _id: 'dora', name: 'Dora', address: { city: 'Volos' }, bookings: [{ trip: 11, day: '2027-07-05', seats: 3 }, { trip: 12, day: '2027-07-04', seats: 5 }] });
  if (d.reviews) d.reviews.push({ _id: 106, trip: 11, stars: 5, text: 'Lovely.' }, { _id: 107, trip: 11, stars: 4, text: 'Fine.' }, { _id: 108, trip: 5, stars: 5, text: 'What a view!' });
  return d;
}

function mgRun(code, data, probe) {
  return new Promise((done) => {
    const w = new Worker('databases/mongo-worker.js');
    const stop = (r) => { clearTimeout(clock); w.terminate(); done(r); };
    let clock = setTimeout(() => stop({ error: 'The library could not be loaded. Are you offline?' }), 20000);
    w.onmessage = (e) => stop(e.data);
    w.onerror = (e) => { e.preventDefault(); stop({ error: 'The library could not be loaded. Are you offline?' }); };
    w.postMessage({ code: 'undefined', data: {}, ping: true });
    w.onmessage = () => {
      w.onmessage = (e) => stop(e.data);
      clearTimeout(clock); clock = setTimeout(() => stop({ error: 'This took more than 3 seconds, so I have stopped it. Is there a loop without an end?' }), 3000);
      w.postMessage({ code, data, probe });
    };
  });
}
const mgData = (b) => (typeof b.data === 'string' ? MG_DATA[b.data] : b.data);
const mgOut = (r) => (r.error
  ? `<div class="sq-err"><b>ERROR</b><span>${esc(r.error)}</span></div>`
  : `${r.prints.length ? `<pre class="code" tabindex="0"><code>${esc(r.prints.join('\n'))}</code></pre>` : ''}${r.text ? `<pre class="code" tabindex="0"><code>${highlightJS(r.text)}</code></pre>` : r.prints.length ? '' : '<p>No result.</p>'}${r.count === null || r.count === undefined ? '' : `<p>${r.count} ${r.count === 1 ? 'result' : 'results'}</p>`}`);
const mgDocs = (data) => `<details class="fd-more gr-tables"><summary>Documents</summary>${Object.entries(data).map(([n, docs]) => `<p><code>db.${esc(n)}</code></p><pre class="code" tabindex="0"><code>${highlightJS(docs.map(mgLine).join('\n'))}</code></pre>`).join('')}</details>`;
/* One document on one line, as in a list */
const mgLine = (v) => (Array.isArray(v) ? `[${v.map(mgLine).join(', ')}]` : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${mgLine(x)}`).join(', ')} }` : typeof v === 'string' ? `'${v}'` : String(v));

function mountMongoLab(el, b) {
  const data = mgData(b);
  el.innerHTML = `<div class="cw-head"><span class="hd-title">🍃 ${esc(b.title)}</span></div>
    ${b.examples ? `<div class="sq-ex" role="group" aria-label="Examples">${b.examples.map((x, i) => `<button type="button" class="small-btn" data-ex="${i}">${esc(x[0])}</button>`).join('')}</div>` : ''}
    <div class="sq-in fd-in"></div>${mgDocs(data)}<div class="cw-bar"><button type="button" class="btn mg-run">Run</button></div><div class="ra-out fd-out" aria-live="polite"></div>`;
  const out = $('.fd-out', el);
  const run = async () => { out.innerHTML = '<p>Working…</p>'; out.innerHTML = mgOut(await mgRun(ed.get(), data)); };
  const ed = mgEditor($('.fd-in', el), run);
  ed.set(b.text);
  $('.mg-run', el).addEventListener('click', run);
  el.querySelectorAll('[data-ex]').forEach((x) => x.addEventListener('click', () => { ed.set(b.examples[+x.dataset.ex][1]); run(); }));
}
/* The editor of the SQL pages, without the colours of SQL */
function mgEditor(box, run) { const ed = sqlEditor(box, 'Commands', run); $('textarea', box).classList.add('ra-edit'); return ed; }

const mgSame = (ordered) => { const tidy = (v) => (Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? (v.$oid ? 'id' : Object.fromEntries(Object.keys(v).sort().map((k) => [k, tidy(v[k])]))) : typeof v === 'number' ? +v.toFixed(6) : v); return (text) => { const v = tidy(JSON.parse(text ?? 'null')); return JSON.stringify(Array.isArray(v) && !ordered ? v.map((x) => JSON.stringify(x)).sort() : v); }; };
function mountMongoExercise(el, b) {
  const data = mgData(b);
  let last = '';
  const check = async (_, text) => {
    const key = mgSame(b.ordered), one = async (d) => { const [a, s] = await Promise.all([mgRun(text, d, b.probe), mgRun(b.solution, d, b.probe)]); return { a, ok: !a.error && (b.probe ? key(a.probe) === key(s.probe) : key(a.value) === key(s.value)) }; };
    const here = await one(data);
    last = `<details class="fd-more tx-show" open><summary>What your command gives</summary><div class="fd-out">${mgOut(here.a)}</div></details>`;
    if (here.a.error) return [{ ok: false, msg: 'Your command runs without an error.' }];
    const there = here.ok ? await one(mgOther(data)) : { ok: false };
    const code = text.replace(/\/\/[^\n]*/g, '');
    return [{ ok: true, msg: 'Your command runs without an error.' }, { ok: here.ok, msg: b.probeMsg || 'The result is right.' }, { ok: there.ok, msg: 'It is also right for other documents.' }, ...(b.need || []).map(([re, msg]) => ({ ok: re.test(code), msg }))];
  };
  mountFdExercise(el, { ...b, ask: 'design', label: 'Commands', check, extra: mgDocs(data), show: () => last });
}
