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
          ['1', 'The design: an ER diagram', 'In this page', '1½', '119, 120, 122'],
          ['2', 'Tables that refuse wrong data', 'In this page', '1', '51, 53, 121, 129'],
          ['3', '<code>store.js</code>: search, book, cancel, and never sell a seat twice', 'On your computer', '2', '93, 94'],
          ['4', 'The API, with a good answer to every mistake', 'On your computer', '2½', '89 to 92'],
          ['5', 'The page, for a phone in the sun and for a keyboard', 'In this page', '3½', '40, 42, 48, 58, 71, 76'],
          ['6', 'Everything in one server, safe, in Git', 'On your computer', '1½', '96, 97, 98'],
          ['7', 'Online, on your own phone', 'Checklist', '1', '95, 98'],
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
        { type: 'trap', title: 'The number of free seats is not in the model', html: 'It would be tempting to write <code>seats_left</code> into DEPARTURE. But it can be calculated from the seats and the bookings, so it would be a second copy of the same fact, and one day the two would disagree. In step 3 you will calculate it in the query. (<a href="#db09">Chapter 129</a>)' },

        { type: 'h', text: 'Step 2 · The tables' },
        { type: 'p', html: 'Now make tables from the diagram. Companies, ports and departures get a number as their key, because short keys are good to point at. The real keys do not disappear: they become <code>UNIQUE</code>. The booking keeps its code as the key. It never changes, and people ask for it.' },
        { type: 'exercise', lang: 'sql', id: 'p11-s2', kind: 'project', db: 'empty', title: 'Step 2 · Tables that refuse wrong data',
          task: '<p>Create five tables:</p><ul><li><code>companies</code> (id, name)</li><li><code>ports</code> (id, name)</li><li><code>routes</code> (id, company_id, from_id, to_id, depart, minutes, price)</li><li><code>departures</code> (id, route_id, day, seats)</li><li><code>bookings</code> (code, departure_id, name, email, seats, price, booked_at, cancelled_at)</li></ul><p>Times and days are texts: <code>\'07:25\'</code>, <code>\'2027-08-15\'</code> and <code>\'2027-08-01 18:30\'</code>. Written like this, they sort correctly. The check puts in good rows and bad ones, and looks at what your tables say.</p>',
          sql: 'CREATE TABLE companies (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE\n) STRICT;\n',
          solution: schema, tries,
          hint: 'Go through the client’s words, table by table. “A route never leaves twice on one day” is a <code>UNIQUE</code> with two columns. “One to nine seats” is a <code>CHECK</code>. A route from Kea to Kea can be refused by a <code>CHECK</code> over two columns, at the end of the table. For the name of only spaces, <code>trim(name)</code> helps.',
          explain: 'Which rule is missing? “Not more seats sold than there are” is a rule about many rows, and a <code>CHECK</code> sees only one. A trigger could do it (<a href="#db26">chapter 127</a>). Here the transaction in <code>store.js</code> will do it, because it must also tell the visitor how many seats are left. The last line, the index, is not a rule. It makes the counting of the seats fast.' },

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
      ],
    },
  });
})();
