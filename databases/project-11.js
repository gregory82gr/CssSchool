/* Project 11, "Kaiki, from an empty folder": the end of the course, after both halves of Level 7.
   Steps 1, 2 and 5 are done in the page, steps 3, 4 and 6 in the folder p11-kaiki of the exercises
   download, and step 7 is a checklist. */
(() => {
  /* Step 2: some good rows, and after them one more statement that must work, or must not */
  const rows = "INSERT INTO companies (id, name) VALUES (1, 'Kea Lines'), (2, 'Blue Star'); INSERT INTO ports (id, name) VALUES (1, 'Lavrio'), (2, 'Kea'), (3, 'Naxos'); INSERT INTO routes (id, company_id, from_id, to_id, depart, minutes, price) VALUES (1, 1, 1, 2, '08:00', 60, 13), (2, 1, 2, 1, '18:00', 60, 13); INSERT INTO departures (id, route_id, day, seats) VALUES (1, 1, '2027-08-15', 6), (2, 1, '2027-08-16', 6); INSERT INTO bookings (code, departure_id, name, email, seats, price, booked_at) VALUES ('K7QF2MXR', 1, 'Maria Kosta', 'maria@example.com', 2, 13, '2027-08-01 18:30'); ";
  const booking = (code, departure, name, email, seats, price, at) => `INSERT INTO bookings (code, departure_id, name, email, seats, price, booked_at) VALUES (${code}, ${departure}, ${name}, ${email}, ${seats}, ${price}, ${at})`;
  const tries = [
    ['', true, 'Two companies, three ports, two routes, two departures and a booking fit into your tables.'],
    ["INSERT INTO companies (name) VALUES ('Kea Lines')", false, 'Two companies cannot have the same name.'],
    ["INSERT INTO ports (name) VALUES ('Naxos')", false, 'Two ports cannot have the same name.'],
    ["INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (1, 1, 2, '19:30', 60, 13)", true, 'A second ferry on the same way, later in the day, is fine.'],
    ["INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (1, 1, 9, '19:30', 60, 13)", false, 'A route ends in a port that exists.'],
    ["INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (1, 2, 2, '19:30', 60, 13)", false, 'No ferry goes from Kea to Kea.'],
    ["INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (1, 1, 2, '19:30', 0, 13)", false, 'No trip takes 0 minutes.'],
    ["INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (1, 1, 2, '19:30', 60, -1)", false, 'No price is below 0.'],
    ["INSERT INTO departures (route_id, day, seats) VALUES (1, '2027-08-15', 6)", false, 'A route leaves at most once a day.'],
    ["INSERT INTO departures (route_id, day, seats) VALUES (2, '2027-08-15', 6)", true, 'Another route can leave on the same day.'],
    ["INSERT INTO departures (route_id, day, seats) VALUES (1, '2027-08-17', 0)", false, 'A departure without seats makes no sense.'],
    [booking("'AAAA2222'", 1, "'Nikos Kostas'", "'maria@example.com'", 1, 13, "'2027-08-02 09:00'"), true, 'A family can use one email address, with different names.'],
    [booking("'K7QF2MXR'", 2, "'Nikos'", "'nikos@example.com'", 1, 13, "'2027-08-02 09:00'"), false, 'Two bookings cannot have the same code.'],
    [booking("'AAAA2222'", 99, "'Nikos'", "'nikos@example.com'", 1, 13, "'2027-08-02 09:00'"), false, 'A booking needs a departure that exists.'],
    [booking("'AAAA2222'", 1, "'  '", "'nikos@example.com'", 1, 13, "'2027-08-02 09:00'"), false, 'A name of only spaces is not a name.'],
    [booking("'AAAA2222'", 1, "'Nikos'", 'NULL', 1, 13, "'2027-08-02 09:00'"), false, 'A booking needs an email address.'],
    [booking("'AAAA2222'", 1, "'Nikos'", "'nikos@example.com'", 0, 13, "'2027-08-02 09:00'"), false, 'Nobody books 0 seats.'],
    [booking("'AAAA2222'", 1, "'Nikos'", "'nikos@example.com'", 10, 13, "'2027-08-02 09:00'"), false, 'Ten seats are too many for one booking.'],
    [booking("'AAAA2222'", 1, "'Nikos'", "'nikos@example.com'", "'two'", 13, "'2027-08-02 09:00'"), false, 'The number of seats is a number, and not a text. (<code>STRICT</code>)'],
    ["UPDATE bookings SET cancelled_at = '2027-08-03 10:00' WHERE code = 'K7QF2MXR'", true, 'A booking can be cancelled, and it stays in the table.'],
    ['DELETE FROM departures WHERE id = 1', false, 'A departure with bookings cannot be deleted.'],
    ['UPDATE routes SET price = 15 WHERE id = 1; INSERT INTO companies (name) SELECT \'price stays\' FROM bookings WHERE price = 13; INSERT INTO companies (id, name) VALUES (50, \'x\'); INSERT INTO ports (id, name) SELECT 50, name FROM companies WHERE name = \'price stays\'; INSERT INTO routes (company_id, from_id, to_id, depart, minutes, price) VALUES (50, 1, 50, \'10:00\', 5, 5)', true, 'When a route gets more expensive, the old booking keeps its price.'],
  ].map(([sql, allowed, msg]) => [rows + sql, allowed, msg]);

  const er = `entity COMPANY
  name key

entity PORT
  name key

entity ROUTE
  id key
  depart
  minutes integer
  price integer

weak entity DEPARTURE
  day partial
  seats integer

entity BOOKING
  code key
  name
  email
  seats integer
  price integer
  booked_at
  cancelled_at optional

relationship RUNS: COMPANY 1, ROUTE N total
relationship STARTS_IN: PORT 1, ROUTE N total
relationship GOES_TO: PORT 1, ROUTE N total
identifying relationship ON_DAY: ROUTE 1, DEPARTURE N total
relationship FOR: DEPARTURE 1, BOOKING N total`;

  const schema = `CREATE TABLE companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE ports (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies (id),
  from_id INTEGER NOT NULL REFERENCES ports (id),
  to_id INTEGER NOT NULL REFERENCES ports (id),
  depart TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  price INTEGER NOT NULL CHECK (price >= 0),
  CHECK (from_id <> to_id)
) STRICT;
CREATE TABLE departures (
  id INTEGER PRIMARY KEY,
  route_id INTEGER NOT NULL REFERENCES routes (id),
  day TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats > 0),
  UNIQUE (route_id, day)
) STRICT;
CREATE TABLE bookings (
  code TEXT PRIMARY KEY,
  departure_id INTEGER NOT NULL REFERENCES departures (id),
  name TEXT NOT NULL CHECK (trim(name) <> ''),
  email TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 9),
  price INTEGER NOT NULL CHECK (price >= 0),
  booked_at TEXT NOT NULL,
  cancelled_at TEXT
) STRICT;
CREATE INDEX bookings_by_departure ON bookings (departure_id);`;

  /* The solutions, from node-exercises-solutions/p11-kaiki (tools/build-project-11.mjs) */
  const code = window.P11_CODE;
  const code4 = '// check.js\n' + code['check.js'] + '\n// server.js\n' + code['server.step4.js'];

  /* Step 5: an API to practise with, inside the page. It keeps the rules of the server of step 4. */
  const api = `// A practice API inside this page. It answers like your server of step 4, after a short wait.
// It forgets everything when the page is loaded again.
${code['check.js'].replace(/^\/\/.*\n/, '').replace(/export /g, '')}
const ROUTES = [ // from, to, depart, minutes, price, company, seats
  ['Piraeus', 'Naxos', '07:25', 330, 39, 'Blue Star', 900],
  ['Piraeus', 'Naxos', '15:30', 210, 72, 'SeaJets', 400],
  ['Piraeus', 'Paros', '07:25', 240, 36, 'Blue Star', 900],
  ['Piraeus', 'Crete', '21:00', 540, 40, 'ANEK', 1200],
  ['Rafina', 'Mykonos', '09:00', 150, 68, 'SeaJets', 400],
  ['Lavrio', 'Kea', '08:00', 60, 13, 'Kea Lines', 6],
  ['Lavrio', 'Kea', '19:30', 60, 13, 'Kea Lines', 6], // always full
  ['Naxos', 'Piraeus', '16:00', 330, 39, 'Blue Star', 900],
  ['Kea', 'Lavrio', '18:00', 60, 13, 'Kea Lines', 6],
];
const FULL = 6;
const now = () => new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Athens' }).slice(0, 16);
const dayNumber = (day) => Date.parse(day + 'T00:00:00Z') / 86400000;
const dayOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
const bookings = [];

function ferry(id) {
  const day = dayOf(Math.floor(id / 100)), n = id % 100;
  if (!ROUTES[n] || day < now().slice(0, 10)) return null;
  const [from, to, depart, minutes, price, company, seats] = ROUTES[n];
  const sold = bookings.filter((b) => b.departureId === id && !b.cancelled).reduce((sum, b) => sum + b.seats, 0);
  return { id, from, to, day, depart, minutes, price, company, seatsLeft: n === FULL ? 0 : seats - sold };
}
function add(code, departureId, name, email, seats) {
  bookings.push({ code, departureId, name, email, seats, price: ferry(departureId).price, cancelled: false });
}
const show = ({ departureId, ...booking }) => {
  const { from, to, day, depart, minutes, company } = ferry(departureId);
  return { ...booking, from, to, day, depart, minutes, company };
};
const left = (f) => f.day + ' ' + f.depart <= now();
// Two bookings to look at, for the day after tomorrow
const later = (dayNumber(now().slice(0, 10)) + 2) * 100;
add('DEMK2222', later + 5, 'Maria Kosta', 'maria@example.com', 2);
add('DEMK3333', later + 0, 'Nikos <b>the captain</b>', 'nikos@example.com', 1);

function answer(status, data, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}
function handle(method, url, body) {
  const { pathname } = url;
  if (pathname === '/api/ports' && method === 'GET') {
    const names = (i) => [...new Set(ROUTES.map((r) => r[i]))].sort();
    return answer(200, { from: names(0), to: names(1) });
  }
  if (pathname === '/api/departures' && method === 'GET') {
    const query = Object.fromEntries(url.searchParams), errors = checkSearch(query);
    if (Object.keys(errors).length > 0) return answer(400, { error: 'Please check your search.', errors });
    const list = ROUTES.map((r, n) => ferry(dayNumber(query.day) * 100 + n))
      .filter((f) => f && f.from === query.from && f.to === query.to && !left(f))
      .sort((a, b) => a.depart.localeCompare(b.depart));
    return answer(200, list);
  }
  if (pathname === '/api/bookings' && method === 'POST') {
    let data;
    try { data = JSON.parse(body || '{}') ?? {}; } catch { return answer(400, { error: 'The body is not valid JSON.' }); }
    const errors = checkBooking(data);
    if (Object.keys(errors).length > 0) return answer(400, { error: 'Please check the form.', errors });
    const f = ferry(data.departureId);
    if (!f) return answer(404, { error: 'There is no such ferry.' });
    if (left(f)) return answer(409, { error: 'This ferry has left.' });
    if (data.seats > f.seatsLeft) return answer(409, { error: f.seatsLeft === 0 ? 'This ferry is full.' : 'Only ' + f.seatsLeft + (f.seatsLeft === 1 ? ' seat is' : ' seats are') + ' left on this ferry.', left: f.seatsLeft });
    const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = [...crypto.getRandomValues(new Uint32Array(8))].map((n) => letters[n % letters.length]).join('');
    add(code, f.id, data.name.trim(), data.email.trim(), data.seats);
    return answer(201, show(bookings.at(-1)), { Location: '/api/bookings/' + code });
  }
  const one = pathname.match(/^\\/api\\/bookings\\/([^/]+)$/);
  if (one && ['GET', 'DELETE'].includes(method)) {
    const booking = bookings.find((b) => b.code === decodeURIComponent(one[1]).trim().toUpperCase());
    if (!booking) return answer(404, { error: 'There is no booking with this code.' });
    if (method === 'DELETE' && !booking.cancelled) {
      if (left(ferry(booking.departureId))) return answer(409, { error: 'This ferry has left.' });
      booking.cancelled = true;
    }
    return answer(200, show(booking));
  }
  return answer(404, { error: 'Not found.' });
}

// For the checks of the exercise: what was asked, how long an answer takes, and a lost connection
window.__api = { requests: [], delays: [], offline: false };
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  if (!String(input).startsWith('/api/')) return realFetch(input, init);
  const url = new URL(String(input), 'http://localhost'), method = (init.method || 'GET').toUpperCase();
  const type = new Headers(init.headers).get('Content-Type') || '';
  window.__api.requests.push({ method, path: url.pathname + url.search, type, body: init.body });
  const offline = window.__api.offline;
  await new Promise((resolve, reject) => {
    setTimeout(resolve, window.__api.delays.shift() ?? 150);
    init.signal?.addEventListener('abort', () => reject(init.signal.reason));
  });
  if (offline || !navigator.onLine) throw new TypeError('Failed to fetch');
  return handle(method, url, init.body);
};
`;

  /* The pages of step 5: the finished files, cut where each part begins. The two lines that load
     the CSS and the JavaScript come in step 6, because here the page puts them in by itself. */
  const samples = [['07:25 → 12:55', 'Blue Star · 5 h 30 min', '€39 · 900 seats left', 'Book'], ['15:30 → 19:00', 'SeaJets · 3 h 30 min', '€72 · 1 seat left', 'Book'], ['18:00 → 23:30', 'Blue Star · 5 h 30 min', '€39 · full', 'Full']]
    .map(([time, info, price, button]) => `        <li class="ferry">
          <h3>${time}</h3>
          <p>${info}</p>
          <p class="ferry__price">${price}</p>
          <button type="button" aria-label="${button}, ${time.slice(0, 5)} to Naxos"${button === 'Full' ? ' disabled' : ''}>${button}</button>
        </li>`).join('\n');
  const html = code['public/index.html'].replace(/ {2}<link rel="stylesheet".*\n {2}<script.*\n/, '');
  const htmlWithSamples = html.replace('class="ferries">\n', 'class="ferries">\n' + samples + '\n');
  const css = code['public/style.css'];
  const app = code['public/app.js'], cut = (mark) => app.slice(0, app.indexOf('/* ---------- ' + mark));
  const top = "import './api.js'; // the practice API: step 6 takes this line away\n\n";
  const js3 = top + cut('Book').trimEnd() + '\n';
  const js4start = js3 + `
/* ---------- My booking ---------- */
// Shows a message, and in the next step the booking, too
function showBooking(booking, message) {
  $('#mine-status').textContent = message;
}

/* ---------- Book ---------- */
// Your code here
`;
  const js4 = js4start.replace(/\/\* -+ Book -+ \*\/\n\/\/ Your code here\n/, app.slice(app.indexOf('/* ---------- Book'), app.indexOf('/* ---------- My booking')).trimEnd() + '\n');
  const js5start = top + cut('My booking') + `/* ---------- My booking ---------- */
// booking: what the API gave, or null
function showBooking(booking, message) {
  $('#mine-status').textContent = message;
  // Your code here
}
`;
  const files = { 'api.js': api };

  /* Helpers for the checks */
  const T = {
    q: (d, s) => d.querySelector(s),
    named: (d, el) => !!el && (el.labels?.length > 0 && CK.text(el.labels[0]).length > 0 || !!el.getAttribute('aria-label')),
    api: (d) => d.defaultView.__api,
    day: (n) => { const x = new Date(Date.now() + n * 86400000); return x.toLocaleDateString('sv-SE', { timeZone: 'Europe/Athens' }); },
    cards: (d) => [...d.querySelectorAll('#results > li')],
    ready: (d) => CK.until(() => d.querySelector('#search [name="from"]').options.length > 5),
    async search(d, from, to, day = T.day(1)) {
      await T.ready(d);
      const f = d.querySelector('#search');
      await CK.type(f.elements.from, from); await CK.type(f.elements.to, to); await CK.type(f.elements.day, day);
      const before = T.api(d).requests.length;
      CK.submit(f);
      await CK.until(() => T.api(d).requests.length > before, 1000);
      return CK.wait(230);
    },
    async open(d, time = '08:00') {
      if (!T.q(d, '#book-dialog').open) {
        await T.search(d, 'Lavrio', 'Kea');
        await CK.click(T.cards(d).find((c) => CK.text(c).includes(time)).querySelector('button'));
      }
      return T.q(d, '#book');
    },
    async send(d, name, email, seats) {
      const f = await T.open(d);
      await CK.type(f.elements.name, name); await CK.type(f.elements.email, email); await CK.type(f.elements.seats, String(seats));
      CK.submit(f);
      return CK.wait(260);
    },
    posts: (d) => T.api(d).requests.filter((r) => r.method === 'POST'),
    async find(d, value) { await CK.type(T.q(d, '#code'), value); CK.submit(T.q(d, '#find')); return CK.wait(260); },
    button: (d, name) => [...d.querySelectorAll('#mine button')].find((b) => name.test(CK.text(b)) && !b.disabled),
    /* the same page, as if the system was dark */
    dark: (d) => {
      if (d.querySelector('#as-dark')) return;
      const rules = CK.rules(d).filter((r) => /prefers-color-scheme:\s*dark/.test(r.conditionText || '')).flatMap((r) => [...r.cssRules]).map((r) => r.cssText);
      const s = d.createElement('style');
      s.id = 'as-dark'; s.textContent = rules.join('\n') + '\n:root { color-scheme: dark; }';
      d.body.append(s);
    },
    /* the texts that people must be able to read */
    texts: (d) => [...d.querySelectorAll('h1, h2, h3, p, label, a, button:not(:disabled), input, select')].filter((x) => x.getClientRects().length && (CK.text(x) || x.matches('input, select'))),
    fields: (d) => [...d.querySelectorAll('input, select, button')].filter((x) => x.getClientRects().length),
    clean: [
      { t: (d) => !/\.innerHTML\s*\+?=|insertAdjacentHTML|outerHTML\s*=/.test(CK.js(d)), msg: 'Nothing from the API is put into the page as HTML.' },
      { t: (d) => CK.errors(d).length === 0, msg: 'There are no errors in the console.' },
    ],
  };
  const noScroll = [320, 768, 1280].map((w) => ({ w, t: (d) => CK.noSideScroll(d), msg: `No sideways scrolling at ${w}px.` }));


  Object.assign(window.DB_CHAPTERS, {
    p11: {
      sub: 'One page of a client’s words, and an empty folder. You deliver the database, the API and the page, and you put it online',
      blocks: [
        { type: 'lead', html: 'This is the last project, and it is different from the others. Until now, much was there when you began: a design, a page, half of a server. Now you get what you would get in real life: a client who talks. You have done every single part of this work before. What is new is that nobody tells you which part comes next to which. Plan about 13 hours, over one or two weeks.' },

        { type: 'h', text: 'The client' },
        { type: 'p', html: 'Kaiki has a new owner. She has thrown the old system away, and wants to begin again. You meet her at the harbour, and write down what she says:' },
        { type: 'ul', items: [
          '“We sell seats on <b>ferries</b>. The ferries are not ours. Each <b>company</b> has several routes. No two companies have the same name.”',
          '“A <b>route</b> goes from one <b>port</b> to another. It leaves at a certain time, takes a certain number of minutes, and has a price for one seat. Sometimes one company has two routes between the same ports, one in the morning and one in the evening.”',
          '“Not every route runs every day. Each <b>departure</b> has its own seats, because the company may send a smaller ship on a Tuesday. A route never leaves twice on one day.”',
          '“People look for a ferry: from, to, and the day. They want to see the time, the price and how many seats are free. Then they <b>book</b>, one to nine seats, with a name and an email. Families often use one email address for everybody, with different names.”',
          '“Prices change every week. But if you have booked, you pay the price of the day on which you booked. I do not want to discuss this on the phone.”',
          '“No passwords! Nobody remembers them. They get a <b>code</b> and write it down. Whoever has the code can see the booking and cancel it. Whoever does not have it sees nothing.”',
          '“If somebody cancels, the seats are free again. But never throw a booking away. I want to know when it was made and when it was cancelled.”',
          '“We sell until the ferry leaves. After that, nobody can book, and nobody can cancel.”',
          '“And please: last summer we sold the last seat to two people. <b>Never again.</b>”',
          '“Most of them stand at the harbour with a phone in the sun. Some of them use it at night. Some of them do not see well.”',
        ] },

        { type: 'h', text: 'The plan' },
        { type: 'table', head: ['Step', 'You deliver', 'Where', 'Hours', 'Chapters'], rows: [
          ['1', 'The design: an ER diagram', 'In this page', '1½', '128, 129, 131'],
          ['2', 'Tables that refuse wrong data', 'In this page', '1', '58, 60, 130, 138'],
          ['3', '<code>store.js</code>: search, book, cancel, and never sell a seat twice', 'On your computer', '2', '101, 102'],
          ['4', 'The API, with a good answer to every mistake', 'On your computer', '2½', '97 to 100'],
          ['5', 'The page, for a phone in the sun and for a keyboard', 'In this page', '3½', '46, 48, 54, 65, 78, 84'],
          ['6', 'Everything in one server, safe, in Git', 'On your computer', '1½', '104, 105, 106'],
          ['7', 'Online, on your own phone', 'Checklist', '1', '103, 106'],
        ] },
        { type: 'p', html: 'You do not need the second half of Level 7, about the inside of a database. If you have come straight from <a href="#p9">Project 9</a>, you have everything.' },
        { type: 'tip', title: 'If you are stuck in one step', html: 'Every step has a hint and a solution, and every step can begin from <b>our</b> solution of the one before. So nothing stops you for good. But first give each step an honest evening. The checks look at what your work <b>does</b>, and not at how you wrote it. There are many right answers.' },
        { type: 'tip', title: 'Before you scroll', html: 'Take paper. Read the client’s words again and underline the nouns, the numbers and the word “never”. Write down three questions that you would ask her.' },

        { type: 'h', text: 'Step 1 · The design' },
        { type: 'exercise', lang: 'er', id: 'p11-s1', kind: 'project', title: 'Step 1 · Draw Kaiki',
          task: '<p>Model the office. So that the page can compare, use these names: the entities <code>COMPANY</code> (name), <code>PORT</code> (name), <code>ROUTE</code> (id, depart, minutes, price), <code>DEPARTURE</code> (day, seats) and <code>BOOKING</code> (code, name, email, seats, price, booked_at, cancelled_at). You find the relationships, the keys, and who must take part. One entity is weak, and one attribute can be empty.</p>',
          text: 'entity COMPANY\n  name key\n\nentity ROUTE\n  id key\n  depart\n',
          solution: er,
          hint: 'A departure is “this route on this day”: without the route, the day says nothing. A route and a port meet in <b>two</b> relationships, because it starts in one port and goes to another. A booking that is still valid has no <code>cancelled_at</code>, so this attribute is <code>optional</code>.',
          explain: 'Two attributes look like a mistake, and are none. The <b>price</b> is in ROUTE and in BOOKING, but these are two different facts: what a seat costs today, and what this person agreed to pay. And there is no entity CUSTOMER, because the email address does not decide the name: a family shares one. If the client later wants a list of regular customers, this is the first thing to talk about.' },
        { type: 'trap', title: 'The number of free seats is not in the model', html: 'It would be tempting to write <code>seats_left</code> into DEPARTURE. But it can be calculated from the seats and the bookings, so it would be a second copy of the same fact, and one day the two would disagree. In step 3 you will calculate it in the query. (<a href="#db09">Chapter 138</a>)' },

        { type: 'h', text: 'Step 2 · The tables' },
        { type: 'p', html: 'Now make tables from the diagram. Companies, ports and departures get a number as their key, because short keys are good to point at. The real keys do not disappear: they become <code>UNIQUE</code>. The booking keeps its code as the key. It never changes, and people ask for it.' },
        { type: 'exercise', lang: 'sql', id: 'p11-s2', kind: 'project', db: 'empty', title: 'Step 2 · Tables that refuse wrong data',
          task: '<p>Create five tables:</p><ul><li><code>companies</code> (id, name)</li><li><code>ports</code> (id, name)</li><li><code>routes</code> (id, company_id, from_id, to_id, depart, minutes, price)</li><li><code>departures</code> (id, route_id, day, seats)</li><li><code>bookings</code> (code, departure_id, name, email, seats, price, booked_at, cancelled_at)</li></ul><p>Times and days are texts: <code>\'07:25\'</code>, <code>\'2027-08-15\'</code> and <code>\'2027-08-01 18:30\'</code>. Written like this, they sort correctly. The check puts in good rows and bad ones, and looks at what your tables say.</p>',
          sql: 'CREATE TABLE companies (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE\n) STRICT;\n',
          solution: schema, tries,
          hint: 'Go through the client’s words, table by table. “A route never leaves twice on one day” is a <code>UNIQUE</code> with two columns. “One to nine seats” is a <code>CHECK</code>. A route from Kea to Kea can be refused by a <code>CHECK</code> over two columns, at the end of the table. For the name of only spaces, <code>trim(name)</code> helps.',
          explain: 'Which rule is missing? “Not more seats sold than there are” is a rule about many rows, and a <code>CHECK</code> sees only one. A trigger could do it (<a href="#db26">chapter 136</a>). Here the transaction in <code>store.js</code> will do it, because it must also tell the visitor how many seats are left. The last line, the index, is not a rule. It makes the counting of the seats fast.' },

        { type: 'h', text: 'Step 3 · The store' },
        { type: 'p', html: 'Now to your computer. Download the exercises (<a href="#node-setup">Set up your computer</a>), copy the folder <code>p11-kaiki</code> to a place of your own, and read its <code>README.md</code>. The tables of step 2 are in <code>schema.sql</code>, and <code>seed.js</code> fills them with ferries.' },
        { type: 'p', html: 'In <code>store.js</code>, five functions are waiting for you. This is the only file that knows SQL. The server of step 4 will ask <code>store.book(…)</code>, and will never see a table. If you change a table one day, you change one file.' },
        { type: 'code', lang: 'js', code: "const store = openStore(db);\n\nconst [ferry] = store.search({ from: 'Lavrio', to: 'Kea', day: '2027-08-15' });\n// { id: 26, from: 'Lavrio', to: 'Kea', day: '2027-08-15', depart: '08:00',\n//   minutes: 60, price: 13, company: 'Kea Lines', seatsLeft: 6 }\n\nconst booking = store.book({ departureId: ferry.id, name: 'Maria Kosta', email: 'maria@example.com', seats: 2 });\nbooking.code;               // 'K7QF2MXR'\n\nstore.find('k7qf2mxr');     // the same booking\nstore.cancel('K7QF2MXR');   // the booking, now with cancelled: true" },
        { type: 'p', html: 'Three things can go wrong while somebody books. The store cannot answer the visitor itself, so it throws an error with a <code>code</code> that the server will understand:' },
        { type: 'table', head: ['<code>err.code</code>', 'When'], rows: [
          ['<code>NO_FERRY</code>', 'There is no departure with this id.'],
          ['<code>GONE</code>', 'The ferry has left. <code>cancel</code> throws it, too.'],
          ['<code>FULL</code>', 'More seats than are free. The error also has <code>left</code>, the number of free seats.'],
        ] },
        { type: 'local', id: 'p11-s3', kind: 'project', title: 'Step 3 · store.js', folder: 'p11-kaiki',
          task: '<p>Write <code>ports</code>, <code>search</code>, <code>book</code>, <code>find</code> and <code>cancel</code>. The comments in the file say what each gives back. Check with <code>node --test step3-store.test.js</code>.</p><ul><li>The code of a booking has 8 capital letters and digits, all chosen at random with <code>randomInt</code> from <code>node:crypto</code>. Leave out those that look alike, such as 0 and O.</li><li>Ask the clock with <code>now()</code>, and never with <code>new Date()</code>. So the tests can choose the time, and your server works in Greek time, wherever it stands.</li><li><code>cancel</code> deletes nothing: it fills in <code>cancelled_at</code>. Cancelled seats are free again.</li><li>In the last test, another program books in the middle of your <code>book()</code>.</li></ul>',
          hint: 'A ferry has left when <code>day || \' \' || depart</code> is not larger than <code>now()</code>. The free seats are <code>d.seats - (SELECT COALESCE(SUM(seats), 0) FROM bookings WHERE departure_id = d.id AND cancelled_at IS NULL)</code>. In <code>book</code>, begin with <code>BEGIN IMMEDIATE</code>, count, insert, <code>COMMIT</code>, and in a <code>catch</code> <code>ROLLBACK</code> and throw the error on. <code>search</code> and <code>find</code> need nearly the same joins, so write them once.',
          solution: { file: 'store.js', code: code['store.js'] },
          explain: 'Why a random code, and not the number of the booking? Whoever has booking 21 can guess that there is a booking 20. In Project 5, anybody could cancel it. With 31 characters and 8 places there are more than 850 billion codes. That two bookings get the same one is so unlikely that the <code>PRIMARY KEY</code> is a good enough answer: it would refuse the second one, and the visitor would press the button again.' },

        { type: 'h', text: 'Step 4 · The API' },
        { type: 'p', html: 'The page of step 5 will speak HTTP, and your store speaks JavaScript. The API translates between them. Write it in <code>server.js</code>, in the same folder. <code>npm run dev</code> starts it, and starts it again whenever you save.' },
        { type: 'table', head: ['Request', 'Good answer', 'Other answers'], rows: [
          ['<code>GET /api/ports</code>', '200, the names for the menus', ''],
          ['<code>GET /api/departures?from=…&amp;to=…&amp;day=…</code>', '200, a list. No ferry is an empty list, and not an error.', '400: something is missing, or the day is no real day'],
          ['<code>POST /api/bookings</code> with <code>departureId</code>, <code>name</code>, <code>email</code>, <code>seats</code>', '201, the booking, and its address in <code>Location</code>', '400: wrong fields. 404: no such ferry. 409: it has left, or not enough seats, with <code>left</code>'],
          ['<code>GET /api/bookings/K7QF2MXR</code>', '200, the booking', '404'],
          ['<code>DELETE /api/bookings/K7QF2MXR</code>', '200, the booking, now cancelled. A second time as well.', '404, or 409: the ferry has left'],
        ] },
        { type: 'p', html: 'Every error is JSON with a text for people: <code>{ "error": "…" }</code>. If the fields are wrong, it has also <code>errors</code>, with one message for each field, as in <a href="#nd06">chapter 99</a>.' },
        { type: 'local', id: 'p11-s4', kind: 'project', title: 'Step 4 · The API', folder: 'p11-kaiki',
          task: '<p>Write <code>createApp({ store })</code> in <code>server.js</code>. You can add files, for example one for the rules of the fields. Check with <code>node --test step4-api.test.js</code>.</p><ul><li>Never trust the body: it can be empty, <code>null</code>, a list, or broken JSON. The answer is then 400, and never 500.</li><li>A known address with a wrong method answers 405, with the right methods in the header <code>Allow</code>. An unknown one answers 404.</li><li>If your own code breaks, the visitor gets 500 and a short text. The details go to your log.</li></ul>',
          hint: 'Begin with one <code>send(res, status, data, headers)</code> and one <code>readJson(req)</code>, as in Project 5. Put a <code>try</code> around everything: a <code>SyntaxError</code> from <code>JSON.parse</code> becomes 400, and the codes <code>FULL</code>, <code>GONE</code> and <code>NO_FERRY</code> of the store become 409 and 404. For the day, <code>2027-02-30</code> looks right and is wrong: make a <code>Date</code> from it, and see if <code>toISOString()</code> still begins with the same text.',
          solution: { file: 'server.js and check.js', code: code4 },
          explain: 'The server knows no SQL, and the store knows no HTTP. So each can be tested alone, and each can be replaced. The list of addresses at the top of <code>createApp</code> is what a framework such as Express gives you.' },

        { type: 'h', text: 'Step 5 · The page' },
        { type: 'p', html: 'Back to this page. You make the front of Kaiki here, in five parts: HTML, CSS, and three times JavaScript. Think of the client’s last sentence: a phone in the sun, a phone at night, and people who do not see well. In the JavaScript parts, a small <b>practice API</b> is in the tab <code>api.js</code>. It answers like your server. In step 6, you put the page and your real server together.' },
        { type: 'p', html: 'From one part to the next, the page gives you our solution. If you like yours better, paste it in. The names in the HTML must be the same, because the JavaScript looks for them:' },
        { type: 'table', head: ['Name', 'What it is'], rows: [
          ['<code>form#search</code>', 'Two menus <code>from</code> and <code>to</code>, a date <code>day</code>, and a button'],
          ['<code>p#status</code>, <code>ul#results</code>', 'What the search says, and one <code>li</code> for each ferry'],
          ['<code>dialog#book-dialog</code>', 'In it <code>p#book-ferry</code>, and <code>form#book</code> with <code>name</code>, <code>email</code>, <code>seats</code> and a place for the error of each: <code>#name-error</code>, <code>#email-error</code>, <code>#seats-error</code>. Also <code>p#book-status</code> and a button <code>#book-close</code>'],
          ['<code>form#find</code>', 'One field <code>#code</code>, and a button'],
          ['<code>p#mine-status</code>, <code>div#mine</code>', 'What we say about the booking, and the booking itself. The heading above them is <code>#mine-title</code>.'],
        ] },
        { type: 'exercise', id: 'p11-s5a', kind: 'project', full: true, target: 'One possible version · yours may look different', tab: 'html', title: 'Step 5a · The HTML', height: 520,
          task: '<p>Write the whole page, with the names of the table. No CSS and no JavaScript yet.</p><ul><li>A title with the name Kaiki, a description, the language, and the <code>viewport</code> line for phones.</li><li>One <code>h1</code>, and an <code>h2</code> for each part.</li><li>Every field has a <code>label</code>. The browser can fill in name and email by itself, and shows the right keyboard.</li><li>Messages are read aloud when they change: <code>role="status"</code> for the two status lines, and <code>role="alert"</code> in the dialog.</li><li>Each error text belongs to its field, with <code>aria-describedby</code>. The dialog has a name.</li></ul>',
          html: '<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title></title>\n</head>\n<body>\n  <!-- Kaiki. Where do you want to go? From, to, day, search. Ferries. My booking: your booking code, show. -->\n</body>\n</html>\n',
          css: '/* No CSS in this part */\n',
          hint: 'Begin with the two forms outside the dialog, then the dialog. <code>autocomplete="name"</code> and <code>type="email" autocomplete="email"</code> help with typing. For the code, the browser must not help: <code>autocomplete="off"</code>. A dialog gets its name with <code>aria-labelledby</code> and the <code>id</code> of its heading. The closing button is <code>type="button"</code>, or it would send the form.',
          solution: { html, css: '/* No CSS in this part */\n' },
          checks: [
            { t: (d) => /kaiki/i.test(d.title) && d.title.trim().length >= 12 && (d.head.querySelector('meta[name="description"]')?.content.trim().length || 0) >= 50, msg: 'A real title with the name Kaiki, and a description of at least 50 characters.' },
            { t: (d) => /^en/.test(d.documentElement.lang) && /width\s*=\s*device-width/.test(d.head.querySelector('meta[name="viewport"]')?.content || ''), msg: 'The page says its language, and it has the <code>viewport</code> line.' },
            { t: (d) => d.querySelectorAll('h1').length === 1 && !!d.querySelector('main h1') && d.querySelectorAll('main h2').length >= 2 && !!d.querySelector('header'), msg: 'A <code>header</code> and a <code>main</code>, with one h1 and an h2 for each part.' },
            { t: (d) => { const f = T.q(d, 'form#search'); return !!f && f.elements.from?.tagName === 'SELECT' && f.elements.to?.tagName === 'SELECT' && f.elements.day?.type === 'date' && [...f.elements].some((b) => b.type === 'submit'); }, msg: 'The search has two menus, a date and a button that sends it.' },
            { t: (d) => T.q(d, 'p#status')?.getAttribute('role') === 'status' && !!T.q(d, 'ul#results') && T.q(d, '#mine-status')?.getAttribute('role') === 'status' && !!T.q(d, '#mine') && /^H[23]$/.test(T.q(d, '#mine-title')?.tagName || ''), msg: 'Two status lines with <code>role="status"</code>, the list, and the place for the booking under its heading.' },
            { t: (d) => { const f = T.q(d, 'form#find'), c = T.q(d, 'form#find #code'); return !!f && !!c && c.getAttribute('autocomplete') === 'off' && [...f.elements].some((b) => b.type === 'submit'); }, msg: 'The second form asks for the code, and the browser does not suggest old ones.' },
            { t: (d) => { const g = T.q(d, 'dialog#book-dialog'); return !!g && !g.open && (!!g.getAttribute('aria-label') || !!CK.text(d.getElementById(g.getAttribute('aria-labelledby')))) && !!g.querySelector('#book-ferry') && g.querySelector('#book-status')?.getAttribute('role') === 'alert' && g.querySelector('button#book-close')?.type === 'button'; }, msg: 'The dialog is closed, has a name, a line for the ferry, a line with <code>role="alert"</code> and a button to close it.' },
            { t: (d) => { const f = T.q(d, 'dialog form#book'); return !!f && f.elements.name?.autocomplete === 'name' && f.elements.email?.type === 'email' && f.elements.email?.autocomplete === 'email' && !!f.elements.seats && [...f.elements].some((b) => b.type === 'submit'); }, msg: 'The booking form has name, email and seats, and the browser can fill in the first two.' },
            { t: (d) => ['name', 'email', 'seats'].every((n) => { const x = T.q(d, '#book')?.elements[n]; return !!x && (x.getAttribute('aria-describedby') || '').split(/\s+/).includes(n + '-error') && !!d.getElementById(n + '-error'); }), msg: 'Each field of the dialog points at its error text.' },
            { t: (d) => { const all = [...d.querySelectorAll('input, select')]; return all.length >= 7 && all.every((x) => T.named(d, x)); }, msg: 'Every field has a label.' },
          ] },
        { type: 'exercise', id: 'p11-s5b', kind: 'project', full: true, target: 'One possible version · yours may look different', tab: 'css', title: 'Step 5b · The CSS', height: 560,
          task: '<p>Now make it look like something you would trust with your holiday. The list has three example cards, so that you can see them. The colours and the shapes are yours. The check only looks for what people need:</p><ul><li>nothing goes out of the screen, from 320px on;</li><li>every field and button is at least 44px high, with letters of at least 16px. With smaller ones, an iPhone zooms in;</li><li>on a phone the search is one column, and on a desktop one row;</li><li>on a desktop the content is not wider than 80rem, and in the middle;</li><li>all texts have a contrast of 4.5 or more, in light <b>and</b> in dark. For the sun, more is better;</li><li>people with a keyboard see where they are.</li></ul>',
          html: htmlWithSamples, css: '/* Tokens first: colours for light and dark. Then the phone, then the wider screens */\n',
          hint: 'Colours as variables on <code>:root</code>, a second set in <code>@media (prefers-color-scheme: dark)</code>, and <code>color-scheme: light dark</code> for the parts that the browser draws. Give <code>input, select, button</code> together <code>font: inherit</code> and <code>min-height: 3rem</code>. The search is a grid: one column at first, and from <code>48rem</code> on <code>1fr 1fr 1fr auto</code>, with <code>align-items: end</code>. Look at the dialog, too: write <code>open</code> into its tag for a moment.',
          solution: { css },
          checks: [
            { w: 360, t: (d) => T.fields(d).every((x) => x.getBoundingClientRect().height >= 44 && parseFloat(CK.cs(x, 'font-size')) >= 16), msg: 'On a phone, every field and button is at least 44px high, with letters of at least 16px.' },
            { w: 360, t: (d) => { const f = [...d.querySelectorAll('#search select, #search input')].map((x) => x.getBoundingClientRect()); return f[0].bottom <= f[1].top && f[1].bottom <= f[2].top && f.every((r) => r.width >= 240); }, msg: 'On a phone, the fields of the search are one below the other, and use the width.' },
            { w: 1280, t: (d) => { const f = [...d.querySelectorAll('#search select, #search input, #search button')].map((x) => x.getBoundingClientRect()); return f.every((r) => Math.abs(r.bottom - f[0].bottom) < 3) && f.every((r, i) => i === 0 || r.left >= f[i - 1].right); }, msg: 'On a desktop, the search is one row.' },
            { w: 1280, t: (d) => { const s = T.q(d, '#search').getBoundingClientRect(), l = T.q(d, '#results').getBoundingClientRect(); return [s, l].every((r) => r.width <= 1280.5 - 16 && r.width >= 480) && Math.abs(s.left - (d.documentElement.clientWidth - s.right)) < 3; }, msg: 'On a desktop, the content stands in the middle, with space at the sides.' },
            { w: 1600, t: (d) => T.q(d, '#search').getBoundingClientRect().width <= 1280.5, msg: 'On a very wide screen, it is not wider than 80rem.' },
            { t: (d) => CK.cs(T.q(d, '#results'), 'list-style-type') === 'none' && T.cards(d).every((c) => { const r = c.getBoundingClientRect(); return parseFloat(CK.cs(c, 'border-top-width')) > 0 || CK.cs(c, 'box-shadow') !== 'none' || CK.cs(c, 'background-color') !== 'rgba(0, 0, 0, 0)' && r.height > 0; }), msg: 'The ferries are cards, without the points of a list.' },
            { t: (d) => !CK.rules(d).some((r) => r.style && /focus/.test(r.selectorText || '') && /^(none|0(px)?)$/.test(r.style.outline || r.style.outlineStyle) && !r.style.boxShadow) && CK.rules(d).some((r) => /:focus-visible/.test(r.selectorText || '')), msg: 'There is a visible ring for the keyboard: <code>:focus-visible</code>.' },
            { w: 360, t: (d) => { const g = T.q(d, '#book-dialog'); g.showModal(); const r = g.getBoundingClientRect(), ok = r.left >= 0 && r.right <= 360.5 && r.width >= 260 && T.fields(d).every((x) => x.getBoundingClientRect().height >= 44) && T.texts(d).filter((x) => g.contains(x)).every((x) => CK.contrast(x) >= 4.5); g.close(); return ok; }, msg: 'The dialog fits on a phone, and it is as easy to use as the rest.' },
            { t: (d) => T.texts(d).every((x) => CK.contrast(x) >= 4.5), msg: 'Light: every text has a contrast of at least 4.5.' },
            { w: 361, t: (d) => { T.dark(d); const [r, g, b] = (CK.cs(d.body, 'background-color').match(/[\d.]+/g) || []).map(Number); return r + g + b < 240 && T.texts(d).every((x) => CK.contrast(x) >= 4.5); }, msg: 'Dark: the background is dark, and every text has a contrast of at least 4.5.' },
            ...noScroll,
          ] },
        { type: 'exercise', id: 'p11-s5c', kind: 'project', full: true, target: 'One possible version · yours may look different', tab: 'js', title: 'Step 5c · Find a ferry', height: 560,
          task: '<p>The first JavaScript. Open the tab <code>api.js</code> for a moment and see what is there. Then:</p><ul><li>fill the two menus from <code>GET /api/ports</code>. The day is today, in Greece, and earlier days cannot be chosen;</li><li>when the form is sent, ask <code>GET /api/departures</code>, and say in <code>#status</code> that you are looking;</li><li>show each ferry as an <code>li</code> in <code>#results</code>: when it leaves and when it arrives, the company, the price, the free seats, and a <code>button</code>. A night ferry arrives on the <b>next day</b>: say so;</li><li>a ferry without free seats says <b>full</b>, and its button is disabled;</li><li>if there are no ferries, or no connection, <code>#status</code> says it in plain words;</li><li>if somebody searches again before the answer is there, only the <b>last</b> search counts.</li></ul>',
          html, css, js: top + '// Your code here\n', files,
          hint: 'Write a function <code>ask(path)</code> that does <code>fetch</code> and <code>response.json()</code> in a <code>try</code>, and always gives back something like <code>{ ok, data }</code>. Then no other place needs a <code>catch</code>. For old answers: count the searches, remember your own number, and after the <code>await</code> compare it with the newest. Today in Greece is <code>new Date().toLocaleDateString(\'sv-SE\', { timeZone: \'Europe/Athens\' })</code>, because Swedish dates look like 2027-08-15.',
          solution: { js: js3 },
          explain: 'The button of each card has a longer name for screen readers, for example “Book, 07:25 to Naxos”. Someone who jumps from button to button would only hear “Book, Book, Book”.',
          checks: [
            { t: async (d) => { await T.ready(d); const names = (s) => [...T.q(d, s).options].map((o) => o.value); return ['Kea', 'Lavrio', 'Naxos', 'Piraeus', 'Rafina'].every((n) => names('#from').includes(n)) && ['Crete', 'Kea', 'Mykonos', 'Naxos', 'Paros'].every((n) => names('#to').includes(n)); }, msg: 'The two menus have the names from the API.' },
            { t: async (d) => { await T.ready(d); return T.q(d, '#day').value === T.day(0) && T.q(d, '#day').min === T.day(0); }, msg: 'The day begins with today, and earlier days cannot be chosen.' },
            { t: async (d) => { await T.search(d, 'Piraeus', 'Naxos'); const c = T.cards(d).map((x) => CK.text(x)); return c.length === 2 && ['07:25', '12:55', '39', '900', 'Blue Star'].every((x) => c[0].includes(x)) && ['15:30', '19:00', '72', '400', 'SeaJets'].every((x) => c[1].includes(x)) && /2/.test(CK.text(T.q(d, '#status'))); }, msg: 'From Piraeus to Naxos tomorrow: two ferries, with both times, company, price and free seats. The status says how many.' },
            { t: async (d) => { await T.search(d, 'Piraeus', 'Crete'); const c = T.cards(d).map((x) => CK.text(x)); return c.length === 1 && c[0].includes('06:00') && /next day/i.test(c[0]); }, msg: 'The night ferry to Crete arrives at 06:00, and the card says “next day”.' },
            { t: async (d) => { await T.search(d, 'Lavrio', 'Kea'); const [a, b] = T.cards(d); return !a.querySelector('button').disabled && [...b.querySelectorAll('button')].every((x) => x.disabled) && /full/i.test(CK.text(b)); }, msg: 'The evening ferry to Kea is full: it says so, and nobody can press its button.' },
            { t: async (d) => { await T.search(d, 'Kea', 'Naxos'); const s = CK.text(T.q(d, '#status')); return T.cards(d).length === 0 && /\bno\b|sorry/i.test(s); }, msg: 'No ferry from Kea to Naxos: an empty list and a clear sentence.' },
            { t: async (d) => { await T.search(d, 'Lavrio', 'Kea'); T.api(d).delays = [500, 60]; const f = T.q(d, '#search'), before = CK.text(T.q(d, '#status')); await CK.type(f.elements.from, 'Piraeus'); await CK.type(f.elements.to, 'Naxos'); CK.submit(f); await CK.wait(20); const waiting = CK.text(T.q(d, '#status')); await CK.type(f.elements.to, 'Crete'); CK.submit(f); await CK.wait(750); T.api(d).delays = []; return waiting !== before && waiting !== '' && T.cards(d).length === 1 && CK.text(T.cards(d)[0]).includes('21:00'); }, msg: 'While it is looking, the status says so. And a slow answer to an old search does not replace the new one.' },
            { t: async (d) => { T.api(d).offline = true; await T.search(d, 'Piraeus', 'Naxos'); const s = CK.text(T.q(d, '#status')), n = T.cards(d).length; T.api(d).offline = false; await T.search(d, 'Piraeus', 'Naxos'); return n === 0 && /connect|internet|offline|network|try again/i.test(s) && T.cards(d).length === 2; }, msg: 'Without a connection, the status says so. When it is back, the next search works.' },
            ...T.clean,
          ] },
        { type: 'exercise', id: 'p11-s5d', kind: 'project', full: true, target: 'One possible version · yours may look different', tab: 'js', title: 'Step 5d · Book', height: 560,
          task: '<ul><li>A press on <b>Book</b> opens the dialog with <code>showModal()</code>, and <code>#book-ferry</code> says which ferry it is. <code>#book-close</code> closes it.</li><li>Send the form to <code>POST /api/bookings</code> as JSON. <code>departureId</code> and <code>seats</code> are numbers.</li><li>400: show each message of <code>errors</code> at its field, with <code>aria-invalid="true"</code>, and move the focus to the first wrong field.</li><li>Other errors, or no connection: say it in <code>#book-status</code>. The dialog stays open, and nothing that was typed is lost.</li><li>201: close the dialog, and show the <b>code</b> with <code>showBooking(data, message)</code>. It is ready at the end of the file. Then search again, because the free seats have changed.</li><li>Two quick presses make <b>one</b> booking.</li></ul>',
          html, css, js: js4start, files,
          hint: 'The cards come and go, so put one listener on <code>#results</code>, and ask <code>event.target.closest(\'button\')</code>. Remember the chosen ferry in a variable. Against two bookings: disable the button before you <code>await</code>, stop at once if it is already disabled, and enable it again afterwards.',
          solution: { js: js4 },
          explain: 'The page does not check the fields itself. The server must do it anyway, and its messages come back in a moment. With more fields, or a slow connection, checking in the page as well would be kinder. (Chapter 85)',
          checks: [
            { t: async (d) => { await T.open(d); const g = T.q(d, '#book-dialog'), s = CK.text(T.q(d, '#book-ferry')); return g.open && g.matches(':modal') && s.includes('Kea') && s.includes('08:00'); }, msg: 'The button of the ferry to Kea opens the dialog, and the dialog says which ferry it is.' },
            { t: async (d) => { await T.open(d); await CK.click(T.q(d, '#book-close')); return !T.q(d, '#book-dialog').open; }, msg: 'The dialog can be closed.' },
            { t: async (d) => { await T.send(d, '', 'maria@', 1); const f = T.q(d, '#book'); return T.q(d, '#book-dialog').open && CK.text(T.q(d, '#name-error')) !== '' && CK.text(T.q(d, '#email-error')) !== '' && CK.text(T.q(d, '#seats-error')) === '' && f.elements.name.getAttribute('aria-invalid') === 'true' && f.elements.seats.getAttribute('aria-invalid') !== 'true' && d.activeElement === f.elements.name; }, msg: 'Wrong fields: a message at each of them, <code>aria-invalid</code>, and the focus is on the first one.' },
            { t: async (d) => { T.api(d).offline = true; await T.send(d, 'Maria Kosta', 'maria@example.com', 2); T.api(d).offline = false; const f = T.q(d, '#book'); return T.q(d, '#book-dialog').open && CK.text(T.q(d, '#book-status')) !== '' && f.elements.name.value === 'Maria Kosta' && CK.text(T.q(d, '#name-error')) === ''; }, msg: 'Without a connection, the dialog says so and keeps what was typed. The old messages at the fields are gone.' },
            { t: async (d) => { const f = await T.open(d), n = T.posts(d).length; await CK.type(f.elements.name, 'Maria Kosta'); await CK.type(f.elements.email, 'maria@example.com'); await CK.type(f.elements.seats, '2'); CK.submit(f); CK.submit(f); await CK.wait(500); const p = T.posts(d).slice(n), b = JSON.parse(p[0].body); return p.length === 1 && /application\/json/.test(p[0].type) && typeof b.departureId === 'number' && b.seats === 2; }, msg: 'Two quick presses send one request, as JSON, with numbers for the ferry and the seats.' },
            { t: async (d) => { await CK.wait(100); return !T.q(d, '#book-dialog').open && /\b[A-HJKMNP-Z2-9]{8}\b/.test(CK.text(T.q(d, '#mine-status'))) && CK.text(T.cards(d)[0]).includes('4'); }, msg: 'After the booking: the dialog is closed, the code is on the page, and the list shows 4 free seats.' },
            { t: async (d) => { await T.send(d, 'Nikos', 'nikos@example.com', 6); return T.q(d, '#book-dialog').open && /4/.test(CK.text(T.q(d, '#book-status'))); }, msg: 'Six seats are too many now. The dialog stays open and says that only 4 are left.' },
            { t: async (d) => { await T.send(d, 'Nikos', 'nikos@example.com', 4); await CK.wait(250); return !T.q(d, '#book-dialog').open && /full/i.test(CK.text(T.cards(d)[0])); }, msg: 'Four fit, and then this ferry is full, too.' },
            ...T.clean,
          ] },
        { type: 'exercise', id: 'p11-s5e', kind: 'project', full: true, target: 'One possible version · yours may look different', tab: 'js', title: 'Step 5e · My booking', height: 560,
          task: '<p>The code is the key to a booking. Two are there for you to try: <code>DEMK2222</code> and <code>DEMK3333</code>.</p><ul><li><code>form#find</code> asks <code>GET /api/bookings/…</code>. A wrong code gets a message, and <code>#mine</code> is empty then.</li><li><code>showBooking(booking, message)</code> shows in <code>#mine</code> the code, the ferry, the day and the time, the name, the seats and the price for <b>all</b> seats.</li><li>If it is not cancelled, there is a button <b>Cancel this booking</b>. The first press only asks. Then there are two buttons, <b>Yes, cancel it</b> and <b>No, keep it</b>.</li><li><b>Yes</b> sends <code>DELETE</code>, and the page says that the booking is cancelled.</li><li>A booking that you just made is shown here, too. The last step already calls your function.</li></ul>',
          html, css, js: js5start, files,
          hint: 'The API gives the price of one seat. Codes go into an address, so use <code>encodeURIComponent</code>. A <code>dl</code> is made for pairs such as “Leaves” and “08:00”. When a button disappears, the focus is lost: move it to the button <b>No</b>, and at the end to <code>#mine-title</code>. The name of the second booking is a trap for <code>innerHTML</code>.',
          solution: { js: top + app },
          checks: [
            { t: async (d) => { await T.find(d, ' demk2222 '); const s = CK.text(T.q(d, '#mine')); return ['DEMK2222', 'Lavrio', 'Kea', '08:00', T.day(2), 'Maria Kosta', '26'].every((x) => s.includes(x)); }, msg: 'The code <code>DEMK2222</code> shows Maria’s two seats to Kea, for €26 together. Small letters and spaces are fine.' },
            { t: async (d) => { await T.find(d, 'AAAAAAAA'); return CK.text(T.q(d, '#mine')) === '' && CK.text(T.q(d, '#mine-status')).length > 5; }, msg: 'A wrong code gets a message, and the old booking is gone from the page.' },
            { t: async (d) => { await T.find(d, 'DEMK3333'); return CK.text(T.q(d, '#mine')).includes('Nikos <b>the captain</b>'); }, msg: 'A name with HTML in it is shown as text, letter by letter.' },
            { t: async (d) => { await T.find(d, 'DEMK2222'); const n = T.api(d).requests.length; await CK.click(T.button(d, /^cancel this booking$/i)); const yes = T.button(d, /^yes/i), no = T.button(d, /^no/i); if (!yes || !no) return false; await CK.click(no); return T.api(d).requests.length === n && !!T.button(d, /^cancel this booking$/i) && !T.button(d, /^yes/i); }, msg: 'The first press only asks, and “No, keep it” goes back. Nothing has been sent.' },
            { t: async (d) => { await CK.click(T.button(d, /^cancel this booking$/i)); await CK.click(T.button(d, /^yes/i)); await CK.wait(260); const r = T.api(d).requests.filter((x) => x.method === 'DELETE'); return r.length === 1 && /cancelled/i.test(CK.text(T.q(d, '#mine-status'))) && !T.button(d, /cancel/i) && d.activeElement !== d.body; }, msg: '“Yes, cancel it” sends one <code>DELETE</code>. The page says it, the button is gone, and the focus is not lost.' },
            { t: async (d) => { await T.find(d, 'DEMK2222'); return /cancelled/i.test(CK.text(T.q(d, '#mine-status')) + CK.text(T.q(d, '#mine'))) && !T.button(d, /cancel/i); }, msg: 'If you look for it again, it is still there, as cancelled.' },
            { t: async (d) => { await T.send(d, 'Eleni Pappa', 'eleni@example.com', 3); const s = CK.text(T.q(d, '#mine')); return s.includes('Eleni Pappa') && s.includes('39') && !!T.button(d, /^cancel this booking$/i); }, msg: 'A new booking of three seats to Kea is shown at once, with €39.' },
            ...T.clean,
          ] },

        { type: 'h', text: 'Step 6 · Everything together' },
        { type: 'p', html: 'Your page and your server have never met. Bring them together: make a folder <code>public</code> in <code>p11-kaiki</code>, and save the three tabs of step 5 there as <code>index.html</code>, <code>style.css</code> and <code>app.js</code>. Three small things are different now:' },
        { type: 'ul', items: [
          'In <code>app.js</code>, take away the first line, the import of the practice API.',
          'In the head of <code>index.html</code>, load the two other files. In this page, the preview did that for you.',
          'Your server must send these files, too.',
        ] },
        { type: 'code', lang: 'html', code: '<link rel="stylesheet" href="style.css">\n<script type="module" src="app.js"></' + 'script>' },
        { type: 'local', id: 'p11-s6', kind: 'project', title: 'Step 6 · One server for everything', folder: 'p11-kaiki',
          task: '<p>Make it ready for strangers. Check with <code>node --test step6-live.test.js</code>, and at the end run all tests with <code>node --test</code>.</p><ul><li><b>The page:</b> the server sends the files of <code>public/</code>, and no others.</li><li><b>Safety:</b> every answer has <code>X-Content-Type-Options: nosniff</code> and <code>Content-Security-Policy: default-src \'self\'</code>. A body of more than 10,000 bytes gets 413.</li><li><b>The data:</b> <code>start.js</code> keeps the database in the file <code>kaiki.db</code>, in the folder <code>DATA_DIR</code>, or in <code>data</code> if it is not set. After a restart, all bookings are still there.</li><li><b>The host:</b> <code>GET /health</code> answers 200 with <code>{ "status": "ok" }</code>, and <code>SIGTERM</code> closes the server and the database.</li><li><b>Git:</b> a repository in this folder. The database, <code>.env</code> and <code>node_modules/</code> stay out.</li></ul>',
          hint: 'Do one point after the other, and run the tests after each. A new file has no tables: ask <code>sqlite_schema</code> if <code>bookings</code> is there, and run <code>schema.sql</code> only if not. <code>fill()</code> can run at every start. For the files, <code>join()</code> works out every <code>..</code>. Then the path must still begin with your folder <code>public</code>. You have written most of this in chapters 105 and 106.',
          solution: { file: 'server.js and start.js', code: '// server.js\n' + code['server.js'] + '\n// start.js\n' + code['start.js'] + '\n// .gitignore\n// node_modules/\n// .env\n// data/\n' },
          explain: 'The <code>Content-Security-Policy</code> is a second lock. If some text became HTML after all, the browser would refuse to run a script inside it. It works so easily here because the page has no inline script and no inline style.' },
        { type: 'p', html: 'Now play the client. Run <code>npm start</code> and open <code>http://localhost:3000</code>. Find the 08:00 ferry from Lavrio to Kea, book five of the six seats, and then open a second window and try to book two more. Cancel, and try again. Then stop the server in the middle, start it, and look for your code.' },

        { type: 'h', text: 'Step 7 · Online' },
        { type: 'p', html: 'You did this once in <a href="#p6">Project 6</a>. This time, no text tells you what to press. Here is only what must be true at the end:' },
        { type: 'ul', items: [
          'The repository is on GitHub, and there is no database and no secret in it.',
          'The host runs <code>npm start</code>, and asks <code>/health</code>.',
          'On your own phone, with mobile data, you can find a ferry, book it, and cancel it with the code.',
          'You have tried it with the keyboard alone, in dark mode, and with the text at 200%.',
          'Lighthouse has looked at the live address (<a href="#sh01">chapter 103</a>), and you have read what it says about accessibility.',
          'Somebody who has never seen it has booked a ferry <b>while you said nothing</b>. This is the hardest point, and the one that teaches most.',
        ] },
        { type: 'trap', title: 'What happens to the bookings on a free plan', html: 'On the free plan of Render, the files of your server disappear when it sleeps or starts again. Kaiki then fills itself with new ferries, and all bookings are gone. For showing your work this is fine. A real office needs a disk that stays, which costs money, or a database server such as PostgreSQL. In both cases you change <code>start.js</code> and <code>store.js</code>, and nothing else.' },
        { type: 'local', id: 'p11-s7', kind: 'project', title: 'Step 7 · Kaiki is open', folder: 'p11-kaiki',
          task: '<p>If all points of the list are true, press <b>Mark as done</b>. If you do not want accounts at GitHub and Render, let somebody try it on your own computer instead. That counts, too.</p>',
          hint: 'The deploy fails? Read the first error in the log of the host. It is often a file that was never committed: compare with <code>git ls-files</code>. An error about <code>node:sqlite</code> means that the Node.js of the host is too old. The line <code>engines</code> in <code>package.json</code> tells it which one you need.',
          solution: { file: 'the terminal', lang: 'sh', code: '$ git remote add origin https://github.com/eleni/kaiki.git\n$ git push -u origin main\n  … Render: New → Web Service → kaiki\n    Build: npm install   Start: npm start   Instance: Free\n    Health Check Path: /health\n  … then open https://kaiki-xxxx.onrender.com on your phone' } },

        { type: 'h', text: 'Read the client’s words again' },
        { type: 'p', html: 'Go back to the top and read each sentence. Where in your work is it? Some are a line in a table, such as “never twice on one day”. Some are a line in the store, such as “after that, nobody can cancel”. The last one is in your CSS. If you can put your finger on every sentence, the project is finished.' },
        { type: 'p', html: 'If you want to go on, here are three ways. None of them has a check:' },
        { type: 'ul', items: [
          '<b>Ask Kaiki.</b> Give the assistant of <a href="#p8">Project 8</a> to this app. It needs a tool that calls <code>store.search</code>, and none that can book.',
          '<b>TypeScript.</b> Write <code>store.ts</code> with a type for a ferry and one for a booking (chapters 89 to 93). See how many places the compiler finds.',
          '<b>The office.</b> The client wants a list of all passengers of one departure. Who may see it? Write down the answer before the code.',
        ] },

        { type: 'h', text: 'You finished Web School' },
        { type: 'p', html: 'Look back at the whole road. You wrote your first tag, made pages that fit every screen, gave them behaviour in JavaScript and safety in TypeScript. You wrote a server, put it in Git, made it safe and put it online. You followed one visit all the way down, to the bytes on the wire. You can work with AI without giving the decisions away. You can design data so that it cannot contradict itself. And now you have done all of it <b>at once</b>, for somebody who only told you what she needs. That is the job. <b>Congratulations, and thank you for learning with Web School!</b>' },
        { type: 'p', html: 'Where to go next: try a server framework such as Express or Fastify, a front-end framework such as React, Vue or Svelte, and a database server such as PostgreSQL. They will feel familiar, because they are built on everything you learnt here. If you have not opened it yet, <a href="#db13">Databases II</a> shows what happens below your tables. But the best next step is a page that somebody around you needs. Listen, write down what they say, and begin.' },
        { type: 'takeaways', items: [
          'Begin with the client’s words. Every rule of the app is in one of the sentences.',
          'A fact stands in one place. What can be calculated is not stored.',
          'What must never happen belongs into the database: constraints first, then transactions.',
          'Store, API and page know as little as possible of each other. So each can be tested, and each can be changed.',
          'Every mistake needs an answer that helps the person who made it.',
          'Finished means that a stranger can use it while you say nothing.',
        ] },
      ],
    },
  });
})();
