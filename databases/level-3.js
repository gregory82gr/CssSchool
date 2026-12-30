/* SQL chapters of Level 3: sql.js in the learner's own pages. The previews load vendor/sql-wasm.js and
   data/kaiki.sql by themselves. Animations and warm-ups are in guided/level-3.js. */
{
  const LIB = '<script src="vendor/sql-wasm.js"></' + 'script>';
  const LOOK = 'body { font-family: system-ui, sans-serif; }\nlabel { display: block; font-weight: 600; }\ninput, select, button { font: inherit; min-height: 44px; padding: 0 0.6rem; }\nul { padding: 0; list-style: none; display: grid; gap: 0.4rem; }\nli { background: #eef3f8; border-radius: 8px; padding: 0.5rem 0.75rem; }';

  /* The first lines of every page in chapter 86 */
  const OPEN = `async function openDatabase() {
  const SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });
  const response = await fetch('data/kaiki.sql');
  const db = new SQL.Database();
  db.run(await response.text());
  return db;
}
`;
  const ROWS = `// All rows of a query, as objects
function all(sql, params = []) {
  const statement = db.prepare(sql, params);
  const rows = [];
  while (statement.step()) rows.push(statement.getAsObject());
  statement.free();
  return rows;
}
`;
  /* The first lines of every page in chapter 87 */
  const KEEP = `// localStorage keeps only text, so the bytes are written as letters (Base64) and back
function toText(bytes) {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}
function toBytes(text) {
  return Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
}
`;
  const LIST_HTML = '<form id="add">\n  <label for="thing">What do you pack?</label>\n  <input id="thing" name="thing" required autocomplete="off">\n  <button>Add</button>\n</form>\n<ul id="list"></ul>\n<p id="status" role="status"></p>\n' + LIB;

  Object.assign(window.DB_CHAPTERS, {
    sql06: {
      sub: 'Open a real database on your own page, show the results, and never let a visitor write your SQL',
      blocks: [
        { type: 'lead', html: 'Until now you typed SQL into a box of this course. A visitor of your site will not do that. They choose an island from a list and expect ferries. In between stands your JavaScript: it sends the query, gets rows back and draws them. The database runs in the page itself, with the same free library that this course uses. The most important lesson of this chapter is about one little quotation mark, because it has cost many companies their customers’ data.' },

        { type: 'h', text: 'SQLite inside your page' },
        { type: 'p', html: 'SQLite is written in the language C. The project <b>sql.js</b> has translated it into <b>WebAssembly</b>, a compact format that browsers can run at high speed. You need two files next to your page: <code>sql-wasm.js</code>, which you load with a <code>&lt;script&gt;</code>, and <code>sql-wasm.wasm</code>, which the first one fetches by itself. Both come from the <a href="https://github.com/sql-js/sql.js/releases" target="_blank" rel="noopener">releases of sql.js</a>.' },
        { type: 'code', lang: 'js', code: "const SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\nconst db = new SQL.Database();          // empty, in memory\n\ndb.run(\"CREATE TABLE islands (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT\");\ndb.run(\"INSERT INTO islands (name) VALUES ('Naxos'), ('Paros')\");\n\nconst result = db.exec('SELECT id, name FROM islands');\n// [{ columns: ['id', 'name'], values: [[1, 'Naxos'], [2, 'Paros']] }]" },
        { type: 'table', head: ['Command', 'What it does'], rows: [
          ['<code>initSqlJs({ locateFile })</code>', 'Loads SQLite. <code>locateFile</code> says in which folder the <code>.wasm</code> file is. This takes a moment, so you <code>await</code> it.'],
          ['<code>new SQL.Database()</code>', 'An empty database in memory'],
          ['<code>db.run(sql, params)</code>', 'Runs commands that change something'],
          ['<code>db.exec(sql, params)</code>', 'Runs commands and gives a list with one result for each query that found rows. No rows: an empty list.'],
          ['<code>db.prepare(sql, params)</code>', 'Prepares one query, so that you can take its rows one by one'],
        ] },
        { type: 'p', html: 'Apart from loading, nothing here needs <code>await</code>. SQLite works inside your page and answers at once. There is another side to that: while a long query runs, the page is frozen. For large databases, move it into a <b>Web Worker</b>, a second JavaScript thread. The SQL boxes of this course do that.' },

        { type: 'h', text: 'From rows to a page' },
        { type: 'p', html: 'In the result of <code>exec</code>, each row is an array: <code>row[1]</code>. Objects are easier to read: <code>row.name</code>. This small function makes them, and it is the only one you need for reading:' },
        { type: 'code', lang: 'js', code: ROWS.trim() },
        { type: 'p', html: '<code>step()</code> goes to the next row and says whether there was one. <code>getAsObject()</code> gives that row, with the names of the columns as keys. <code>free()</code> gives the memory back. After that, it is an array of objects like any other, and you draw it as in <a href="#js15">chapter 79</a>.' },
        { type: 'buildalong', title: 'Ferries to one island', jsMode: true, height: 400,
          html: '<label for="island">Where to?</label>\n<select id="island"></select>\n<ul id="ferries"></ul>\n<p id="status" role="status">Loading…</p>\n' + LIB, css: LOOK,
          steps: [
            { title: 'Open the database', text: 'The page loads SQLite and a file with the tables of our ferry office, <code>data/kaiki.sql</code>. Look at the Console: the tables are there.', js: OPEN + "\nopenDatabase().then((db) => {\n  const result = db.exec('SELECT name FROM islands ORDER BY name');\n  console.log(result[0].values);\n});\n" },
            { title: 'Fill the list of islands', text: 'The options do not stand in the HTML. They come from the table, so a new island needs no change in the page. The value of an option is the <code>id</code>.', js: "let db;\nconst select = document.querySelector('#island');\nconst status = document.querySelector('#status');\n\n" + OPEN + '\n' + ROWS + "\nasync function start() {\n  db = await openDatabase();\n  for (const island of all('SELECT id, name FROM islands ORDER BY name')) {\n    select.append(new Option(island.name, island.id));\n  }\n  status.textContent = 'Choose an island.';\n}\nstart();\n" },
            { title: 'Ask for the ferries', text: 'The question mark in the query is a <b>parameter</b>. Its value comes separately, in the array. The next section explains why this matters so much.', js: "let db;\nconst select = document.querySelector('#island');\nconst status = document.querySelector('#status');\nconst list = document.querySelector('#ferries');\n\n" + OPEN + '\n' + ROWS + "\nfunction show(islandId) {\n  const ferries = all(`\n    SELECT r.depart, r.from_port, r.price, c.name AS company\n    FROM routes AS r\n    JOIN companies AS c ON c.id = r.company_id\n    WHERE r.island_id = ?\n    ORDER BY r.price`, [islandId]);\n\n  list.replaceChildren();\n  for (const f of ferries) {\n    const li = document.createElement('li');\n    li.textContent = `${f.depart} from ${f.from_port} · ${f.company} · €${f.price}`;\n    list.append(li);\n  }\n  status.textContent = ferries.length ? `${ferries.length} found` : 'No ferry goes there yet.';\n}\n\nasync function start() {\n  db = await openDatabase();\n  for (const island of all('SELECT id, name FROM islands ORDER BY name')) {\n    select.append(new Option(island.name, island.id));\n  }\n  select.addEventListener('change', () => show(Number(select.value)));\n  show(Number(select.value));\n}\nstart();\n" },
          ] },
        { type: 'p', html: 'Notice who does what. The database chooses, joins and sorts. JavaScript only draws. You could also load everything and use <code>filter</code> and <code>sort</code>, but the query is shorter, and it works the same way with a million rows on a server.' },

        { type: 'h', text: 'The quotation mark that opens the door' },
        { type: 'p', html: 'A visitor types an email address, and the page shows the bookings. The obvious way is to put the text into the query:' },
        { type: 'code', lang: 'js', code: "// Never do this\nconst sql = \"SELECT * FROM customers WHERE email = '\" + typed + \"'\";" },
        { type: 'p', html: "It works for <code>eleni@example.com</code>. Now somebody types <code>' OR '1'='1</code>. The first quotation mark closes your text, and the rest becomes part of your SQL:" },
        { type: 'code', lang: 'sql', code: "SELECT * FROM customers WHERE email = '' OR '1'='1'" },
        { type: 'p', html: "The second condition is always true, so the visitor sees <b>all</b> customers. This is <b>SQL injection</b>. A visitor has written a part of your program. With <code>'; DELETE FROM bookings; --</code> they can do even more. Try both below." },
        { type: 'playground', title: 'a page with a hole', tab: 'js', height: 330,
          html: '<form id="search">\n  <label for="email">Your email</label>\n  <input id="email" value="eleni@example.com" autocomplete="off">\n  <button>Show my bookings</button>\n</form>\n<ul id="result"></ul>\n<p id="status" role="status"></p>\n' + LIB, css: LOOK,
          js: "let db;\nconst list = document.querySelector('#result');\n\n" + OPEN + "\n// Type one of these into the page:\n//   ' OR '1'='1\n//   '; DELETE FROM bookings; --\nfunction show(typed) {\n  const sql = `SELECT c.name, b.day, b.seats\n    FROM bookings AS b JOIN customers AS c ON c.id = b.customer_id\n    WHERE c.email = '` + typed + `'`;\n  console.log(sql);\n  const [result] = db.exec(sql);\n\n  list.replaceChildren();\n  for (const [name, day, seats] of result ? result.values : []) {\n    const li = document.createElement('li');\n    li.textContent = `${name} · ${day} · ${seats} seats`;\n    list.append(li);\n  }\n  const [[left]] = db.exec('SELECT COUNT(*) FROM bookings')[0].values;\n  document.querySelector('#status').textContent = `Bookings in the table: ${left}`;\n}\n\ndocument.querySelector('#search').addEventListener('submit', (event) => {\n  event.preventDefault();\n  show(document.querySelector('#email').value);\n});\n\nopenDatabase().then((opened) => {\n  db = opened;\n  show(document.querySelector('#email').value);\n});\n" },
        { type: 'p', html: 'In this page, visitors can only damage a copy in their own browser. On a server, the same line gives away the data of everybody. That is why you learn it here, where it costs nothing.' },

        { type: 'h', text: 'Parameters' },
        { type: 'p', html: 'The answer is not to search for “bad” letters. O’Brien is a real name. The answer is to send the command and the value <b>separately</b>. Write a question mark where the value belongs, <b>without</b> quotation marks around it, and give the values in an array:' },
        { type: 'code', lang: 'js', code: "all('SELECT * FROM customers WHERE email = ?', [typed]);\n\ndb.run('INSERT INTO customers (name, email) VALUES (?, ?)', [name, email]);" },
        { type: 'p', html: "SQLite reads the command first and knows what it means. Only then does the value come in, and it can be nothing but a value. For <code>' OR '1'='1</code> it looks for a customer with exactly this strange email, and finds nobody. The rule is simple: <b>a value never becomes part of the text of a query</b>. Not even a number, and not even a value that you think is safe." },
        { type: 'table', head: ['With a parameter', 'Not possible with a parameter'], rows: [
          ['A value to compare with: <code>WHERE price &lt; ?</code>', 'The name of a table or a column: <code>ORDER BY ?</code> sorts by a fixed value, so not at all'],
          ['A value to store: <code>VALUES (?, ?)</code>', 'A word of SQL, such as <code>DESC</code>'],
          ['How many rows: <code>LIMIT ?</code>', ''],
        ] },
        { type: 'p', html: 'If visitors may choose how to sort, let them choose from a list that <b>you</b> wrote, and never put their text into the query:' },
        { type: 'code', lang: 'js', code: "const ORDER = { price: 'r.price', time: 'r.depart', duration: 'r.hours' };\nconst orderBy = Object.hasOwn(ORDER, chosen) ? ORDER[chosen] : ORDER.price;\n\nall(`SELECT r.depart, r.price FROM routes AS r ORDER BY ${orderBy}`);" },
        { type: 'trap', title: 'Two different doors', html: 'Parameters protect the <b>database</b>. They do not protect the <b>page</b>: if a name in the table is <code>&lt;img src=x onerror=…&gt;</code> and you put it on the page with <code>innerHTML</code>, it runs. So use <code>textContent</code> for everything that comes from a database, as in all examples here. <a href="#sh03">Chapter 105</a> comes back to both.' },

        { type: 'h', text: 'When is this a good idea?' },
        { type: 'table', head: ['Database in the page', 'Database on a server'], rows: [
          ['Your own notes, a trip planner, a timetable that works offline', 'Bookings, accounts, a shop: everything that several people share'],
          ['Everybody has their own copy', 'There is one truth for all'],
          ['The visitor can read and change all of it', 'The visitor sees only what your server sends'],
          ['The file with SQLite is about 700 KB, and a good server sends about half of that', 'The page stays small'],
        ] },
        { type: 'p', html: 'Never put anything secret into a database in the page: everybody can open the developer tools. The database on a server comes in <a href="#nd01">Level 4</a>, with the same SQL.' },

        { type: 'h', text: 'Exercises' },
        { type: 'exercise', id: 'sql06-e1', kind: 'practice', tab: 'js', title: 'How many, and from what price?', height: 160,
          task: '<p>The database is open. Ask it how many ferries there are and what the cheapest one costs. Show it in <code>#facts</code> like this: <b>12 ferries, from €13</b>. Both numbers must come from the database.</p>',
          html: '<p id="facts">Loading…</p>\n' + LIB,
          js: OPEN + "\nasync function start() {\n  const db = await openDatabase();\n  // Your code here\n}\nstart();\n",
          hint: 'One query is enough: <code>SELECT COUNT(*), MIN(price) FROM routes</code>. In <code>exec</code>, the first row of the first result is <code>result[0].values[0]</code>, an array with your two numbers.',
          solution: { js: OPEN + "\nasync function start() {\n  const db = await openDatabase();\n  const result = db.exec('SELECT COUNT(*), MIN(price) FROM routes');\n  const [count, price] = result[0].values[0];\n  document.querySelector('#facts').textContent = `${count} ferries, from €${price}`;\n}\nstart();\n" },
          checks: [
            { t: (d) => CK.until(() => CK.text(d.querySelector('#facts')) === '12 ferries, from €13', 6000), msg: 'The page says “12 ferries, from €13”.' },
            { t: (d) => /count\s*\(/i.test(CK.js(d)) && /min\s*\(|order\s+by/i.test(CK.js(d)) && !/12 ferries|€13/.test(CK.js(d)), msg: 'The two numbers come from a query.' },
            { t: (d) => CK.errors(d).length === 0, msg: 'There are no errors in the console.' },
          ] },
        { type: 'exercise', id: 'sql06-e2', kind: 'target', tab: 'js', title: 'Not more than I can pay', height: 360,
          task: '<p>Finish the function <code>show(max)</code>. It lists all ferries that cost <code>max</code> euros or less, the cheapest first, one <code>li</code> each, like <b>Kea · 08:00 · €13</b>. The name of the island is in another table. Send <code>max</code> as a parameter.</p><p>The field and the first call are ready. Try 20, 40 and 5.</p>',
          html: '<label for="max">My budget in euros</label>\n<input id="max" type="number" value="35" min="0">\n<ul id="ferries"></ul>\n' + LIB, css: LOOK,
          js: "let db;\nconst list = document.querySelector('#ferries');\nconst field = document.querySelector('#max');\n\n" + OPEN + '\n' + ROWS + "\nfunction show(max) {\n  list.replaceChildren();\n  // Your code here\n}\n\nfield.addEventListener('input', () => show(Number(field.value)));\nopenDatabase().then((opened) => {\n  db = opened;\n  show(Number(field.value));\n});\n",
          hint: "Join <code>islands</code>, and write <code>WHERE r.price &lt;= ?</code>. The call is <code>all('SELECT …', [max])</code>, and it gives you objects such as <code>{ name, depart, price }</code>.",
          solution: { js: "let db;\nconst list = document.querySelector('#ferries');\nconst field = document.querySelector('#max');\n\n" + OPEN + '\n' + ROWS + "\nfunction show(max) {\n  list.replaceChildren();\n  const ferries = all(`\n    SELECT i.name, r.depart, r.price\n    FROM routes AS r\n    JOIN islands AS i ON i.id = r.island_id\n    WHERE r.price <= ?\n    ORDER BY r.price`, [max]);\n  for (const f of ferries) {\n    const li = document.createElement('li');\n    li.textContent = `${f.name} · ${f.depart} · €${f.price}`;\n    list.append(li);\n  }\n}\n\nfield.addEventListener('input', () => show(Number(field.value)));\nopenDatabase().then((opened) => {\n  db = opened;\n  show(Number(field.value));\n});\n" },
          checks: [
            { t: (d) => CK.until(() => [...d.querySelectorAll('#ferries li')].map(CK.text).join('|') === 'Kea · 08:00 · €13|Andros · 07:45 · €19|Syros · 08:00 · €31|Tinos · 07:45 · €32', 6000), msg: 'With 35 €, there are four ferries, from Kea to Tinos, in the order of their price.' },
            { t: async (d) => { await CK.type(d.querySelector('#max'), '19'); return [...d.querySelectorAll('#ferries li')].map(CK.text).join('|') === 'Kea · 08:00 · €13|Andros · 07:45 · €19'; }, msg: 'With 19 €, the ferry for exactly 19 € is still there.' },
            { t: async (d) => { await CK.type(d.querySelector('#max'), '5'); return d.querySelectorAll('#ferries li').length === 0 && CK.errors(d).length === 0; }, msg: 'With 5 €, the list is empty, and there is no error.' },
            { t: (d) => { const js = CK.js(d); return /<=\s*[?:$]/.test(js) && !/<=\s*(\$\{|['"`]\s*\+)/.test(js); }, msg: '<code>max</code> goes to the query as a parameter, and not as a part of its text.' },
          ] },
        { type: 'exercise', id: 'sql06-e3', kind: 'fix', tab: 'js', title: 'Close the hole', height: 260,
          task: "<p>Customers can look for their bookings by name. But <code>' OR '1'='1</code> shows the bookings of everybody, and a customer with the name <b>O'Brien</b> gets an error. Repair the page. Everything else stays as it is.</p>",
          html: '<form id="search">\n  <label for="name">Your name</label>\n  <input id="name" value="Eleni Pappa" autocomplete="off">\n  <button>Show my bookings</button>\n</form>\n<ul id="result"></ul>\n' + LIB, css: LOOK,
          js: "let db;\nconst list = document.querySelector('#result');\n\n" + OPEN + '\n' + ROWS + "\nfunction show(name) {\n  const rows = all(`SELECT b.day, b.seats\n    FROM bookings AS b JOIN customers AS c ON c.id = b.customer_id\n    WHERE c.name = '${name}'\n    ORDER BY b.day`);\n  list.innerHTML = rows.map((r) => `<li>${r.day} · ${r.seats} seats</li>`).join('') || `<li>No bookings for ${name}</li>`;\n}\n\ndocument.querySelector('#search').addEventListener('submit', (event) => {\n  event.preventDefault();\n  show(document.querySelector('#name').value);\n});\nopenDatabase().then((opened) => {\n  db = opened;\n  show(document.querySelector('#name').value);\n});\n",
          hint: "There are two holes. In the query, write <code>c.name = ?</code> without quotation marks and pass <code>[name]</code>. On the page, the typed name goes into <code>innerHTML</code>: make the <code>li</code> with <code>createElement</code> and use <code>textContent</code>.",
          solution: { js: "let db;\nconst list = document.querySelector('#result');\n\n" + OPEN + '\n' + ROWS + "\nfunction addLine(text) {\n  const li = document.createElement('li');\n  li.textContent = text;\n  list.append(li);\n}\n\nfunction show(name) {\n  const rows = all(`SELECT b.day, b.seats\n    FROM bookings AS b JOIN customers AS c ON c.id = b.customer_id\n    WHERE c.name = ?\n    ORDER BY b.day`, [name]);\n  list.replaceChildren();\n  for (const r of rows) addLine(`${r.day} · ${r.seats} seats`);\n  if (rows.length === 0) addLine(`No bookings for ${name}`);\n}\n\ndocument.querySelector('#search').addEventListener('submit', (event) => {\n  event.preventDefault();\n  show(document.querySelector('#name').value);\n});\nopenDatabase().then((opened) => {\n  db = opened;\n  show(document.querySelector('#name').value);\n});\n" },
          explain: 'The second hole is easy to miss. The same text goes to two places, into the query and onto the page, and each place needs its own protection.',
          checks: [
            { t: (d) => CK.until(() => [...d.querySelectorAll('#result li')].map(CK.text).join('|') === '2027-07-02 · 2 seats|2027-07-04 · 2 seats|2027-07-06 · 2 seats', 6000), msg: 'Eleni Pappa still sees her three bookings.' },
            { t: async (d) => { await CK.type(d.querySelector('#name'), "' OR '1'='1"); await CK.submit(d.querySelector('#search')); return d.querySelectorAll('#result li').length === 1 && /^No bookings/.test(CK.text(d.querySelector('#result li'))); }, msg: "The text <code>' OR '1'='1</code> finds no bookings." },
            { t: async (d) => { await CK.type(d.querySelector('#name'), "O'Brien"); await CK.submit(d.querySelector('#search')); return CK.text(d.querySelector('#result')) === "No bookings for O'Brien" && CK.errors(d).length === 0; }, msg: "O'Brien gets the answer “No bookings for O'Brien”, and no error." },
            { t: async (d) => { await CK.type(d.querySelector('#name'), '<b class="in">Hi</b>'); await CK.submit(d.querySelector('#search')); return !d.querySelector('#result .in') && /<b class="in">/.test(d.querySelector('#result').textContent); }, msg: 'A name with HTML in it is shown as text.' },
          ] },

        { type: 'quiz', questions: [
          { q: "A visitor types <code>x' OR '1'='1</code>, and your page uses <code>WHERE email = ?</code> with a parameter. What happens?", options: ['The database looks for a customer with exactly this text as email', 'The visitor sees all customers', 'The query stops with a syntax error'], a: 0,
            why: 'The value comes after the command has been read. It can only be compared, and it cannot change the command.' },
          { q: 'Which line is right?', options: ["<code>all(\"… WHERE name = '?'\", [name])</code>", "<code>all('… WHERE name = ?', [name])</code>", "<code>all('… WHERE name = ' + name)</code>"], a: 1,
            why: 'Between quotation marks, the question mark is only a text with one character. A parameter stands without them.' },
          { q: 'What does <code>db.exec(…)</code> give when no row fits?', options: ['<code>null</code>', 'An error', 'An empty list, so <code>result[0]</code> is <code>undefined</code>'], a: 2,
            why: 'Look at this case, or use a function like <code>all</code>, which gives an empty array of rows.' },
          { q: 'Visitors may sort the list by price or by time. How do you do it safely?', options: ['Choose the name of the column from a list in your own code', 'Send the name of the column as a parameter', 'Put the chosen text into the query, because it comes from a <code>&lt;select&gt;</code>'], a: 0,
            why: 'A parameter cannot be a column name. And a <code>&lt;select&gt;</code> protects nothing: anybody can change the page or send another value.' },
          { q: 'You want to sell the last seats of a ferry. Can the database live in the page of each visitor?', options: ['Yes, if you use parameters', 'Yes, SQLite is a real database', 'No, each visitor would have their own copy'], a: 2,
            why: 'The seats are shared, so there must be one database for all, on a server.' },
        ] },
        { type: 'takeaways', items: [
          'sql.js is SQLite for the browser: load it once with <code>await initSqlJs(…)</code>, and then it answers at once.',
          'Let the database choose, join and sort. Let JavaScript draw, with <code>textContent</code>.',
          'A value never becomes part of the text of a query. Write <code>?</code> and pass the value separately.',
          'Names of columns cannot be parameters. Take them from a list that you wrote.',
          'A database in the page is a private copy. Shared or secret data belongs on a server.',
        ] },
        { type: 'tip', title: 'Next: it should still be there tomorrow', html: 'Reload the page, and your database is gone: it lived in memory. <a href="#sql07">Chapter 87</a> saves it in the browser, with the <code>localStorage</code> that you know from <a href="#js12">chapter 56</a>.' },
      ],
    },

    sql07: {
      sub: 'Save the database between visits, choose between localStorage and IndexedDB, and change its tables later without losing data',
      blocks: [
        { type: 'lead', html: 'The database of the last chapter lives in the memory of the page. Close the tab, and it is gone. That is fine for a timetable that you load again anyway, but not for a list that somebody wrote. In this chapter you save it in the browser and open it on the next visit. Then comes the question that every real app meets one day: what happens to the old databases of your visitors when your new version needs one more column?' },

        { type: 'h', text: 'A database is a row of bytes' },
        { type: 'p', html: '<code>db.export()</code> gives you the whole database as bytes, in a <code>Uint8Array</code>. It is exactly the file that SQLite would write to a disk. <code>new SQL.Database(bytes)</code> opens it again. So saving a database means saving these bytes.' },
        { type: 'code', lang: 'js', code: "const bytes = db.export();              // everything: tables, rows, rules\nconst copy = new SQL.Database(bytes);   // the same database again" },
        { type: 'trap', title: 'export() starts the connection anew', html: 'After <code>export()</code>, settings such as <code>PRAGMA foreign_keys = ON</code> are back to normal, and an open transaction is lost. Set the PRAGMA again each time, best inside the function that saves.' },

        { type: 'h', text: 'Into localStorage' },
        { type: 'p', html: 'You know <code>localStorage</code> from <a href="#js12">chapter 56</a>. It keeps only text, and bytes are not text. <b>Base64</b> writes any bytes with 64 harmless characters, so three bytes become four characters. The browser has <code>btoa</code> and <code>atob</code> for it:' },
        { type: 'code', lang: 'js', code: KEEP.trim() },
        { type: 'playground', title: 'a packing list that stays', tab: 'js', height: 330, html: LIST_HTML, css: LOOK,
          js: "let SQL, db;\nconst list = document.querySelector('#list');\nconst status = document.querySelector('#status');\n\n" + KEEP + "\nfunction save() {\n  try {\n    const text = toText(db.export());\n    localStorage.setItem('packing', text);\n    status.textContent = `Saved: ${text.length} characters`;\n  } catch (error) {\n    status.textContent = 'This browser could not save your list.';\n  }\n}\n\nfunction draw() {\n  list.replaceChildren();\n  const [result] = db.exec('SELECT name FROM things ORDER BY id');\n  for (const [name] of result ? result.values : []) {\n    const li = document.createElement('li');\n    li.textContent = name;\n    list.append(li);\n  }\n}\n\nasync function start() {\n  SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const saved = localStorage.getItem('packing');\n  if (saved) {\n    db = new SQL.Database(toBytes(saved));\n  } else {\n    db = new SQL.Database();\n    db.run('CREATE TABLE things (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT');\n  }\n  draw();\n}\nstart();\n\ndocument.querySelector('#add').addEventListener('submit', (event) => {\n  event.preventDefault();\n  db.run('INSERT INTO things (name) VALUES (?)', [event.target.thing.value]);\n  save();\n  draw();\n  event.target.reset();\n});\n" },
        { type: 'p', html: 'Add two things. Then change something small in the code, for example a word: the preview starts again, as on a new visit, and your things are still there. The order matters: first change the database, then save, then draw.' },

        { type: 'h', text: 'How much fits?' },
        { type: 'p', html: 'All pages of one address together get about 5 MB in <code>localStorage</code>. An empty SQLite database with one table has 8 KB, because SQLite works in <b>pages</b> of 4096 bytes and every table needs at least one. For many small tables, <code>PRAGMA page_size = 1024</code> makes the file smaller. It must come first, before the first table.' },
        { type: 'p', html: 'When there is no room, <code>setItem</code> throws a <code>QuotaExceededError</code>. In some private windows it can fail as well. So put it in <code>try</code>, and tell the visitor that the list was <b>not</b> saved. Silence is the worst answer.' },

        { type: 'h', text: 'IndexedDB: more room, and no letters' },
        { type: 'table', head: ['', '<code>localStorage</code>', '<code>IndexedDB</code>'], rows: [
          ['Keeps', 'Text', 'Almost everything, also bytes'],
          ['Room', 'About 5 MB', 'Much more, depending on the free space of the device'],
          ['Speed', 'The page waits while it writes', 'Works in the background, with events'],
          ['Code', 'One line', 'About twenty lines, which you write once'],
          ['Good for', 'Settings, a small database', 'A database of several megabytes'],
        ] },
        { type: 'p', html: 'IndexedDB is itself a database in every browser, but not a relational one: it keeps objects under keys, and knows no SQL. Here it is only a large drawer for our one file. Its commands are old and answer with events, so you wrap them in a promise once:' },
        { type: 'code', lang: 'js', code: "function drawer(mode, work) {\n  return new Promise((resolve, reject) => {\n    const opening = indexedDB.open('my-app', 1);\n    opening.onupgradeneeded = () => opening.result.createObjectStore('files');\n    opening.onerror = () => reject(opening.error);\n    opening.onsuccess = () => {\n      const box = opening.result;\n      const change = box.transaction('files', mode);\n      const request = work(change.objectStore('files'));\n      change.oncomplete = () => { box.close(); resolve(request.result); };\n      change.onabort = () => { box.close(); reject(change.error); };\n    };\n  });\n}\n\nconst saveBytes = (bytes) => drawer('readwrite', (files) => files.put(bytes, 'packing'));\nconst loadBytes = () => drawer('readonly', (files) => files.get('packing'));" },
        { type: 'p', html: 'Then <code>await saveBytes(db.export())</code> takes the place of <code>localStorage.setItem</code>, and no Base64 is needed. <code>loadBytes()</code> gives <code>undefined</code> on a first visit.' },
        { type: 'trap', title: 'Two tabs, one drawer', html: 'If the app is open in two tabs, each has its own copy of the database in memory. Whoever saves last wins, and the changes of the other tab are lost. That is the story of the two clerks from <a href="#sql01">chapter 17</a> again. The event <code>storage</code> on <code>window</code> tells the other tabs that something new is in <code>localStorage</code>, so that they can load it again. Larger apps keep a real database file in the browser instead (the <b>Origin Private File System</b>, for which SQLite has its own official build).' },

        { type: 'h', text: 'Your app changes, the old data stays' },
        { type: 'p', html: 'Next month you want a tick for everything that is packed, so the table needs a column <code>done</code>. Your own computer is quickly repaired. But hundreds of visitors have a database of the old kind in their browsers. Your new code will open it, and <code>SELECT done</code> will fail.' },
        { type: 'p', html: 'You need a <b>migration</b>: a step that turns an old database into a new one. SQLite has a place for the version, a number that belongs to the file: <code>PRAGMA user_version</code>. In a new database it is 0.' },
        { type: 'code', lang: 'js', code: "const STEPS = [\n  // from version 0 to 1\n  'CREATE TABLE things (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT',\n  // from version 1 to 2\n  'ALTER TABLE things ADD COLUMN done INTEGER NOT NULL DEFAULT 0',\n];\n\nfunction migrate(db) {\n  let [[version]] = db.exec('PRAGMA user_version')[0].values;\n  for (; version < STEPS.length; version++) {\n    db.run(`BEGIN; ${STEPS[version]}; PRAGMA user_version = ${version + 1}; COMMIT;`);\n  }\n}" },
        { type: 'p', html: 'A new visitor goes through all steps, an old one only through those that are missing. So there is one way to the newest version, from wherever you start. Two rules make it work for years: <b>never change a step that is already online</b>, only add new ones at the end; and test with an old database, not only with an empty one.' },
        { type: 'p', html: '<code>BEGIN</code> and <code>COMMIT</code> make one unit of the change and the new number: both happen, or neither. That is a <b>transaction</b>, and <a href="#sql09">chapter 102</a> is about it.' },

        { type: 'h', text: 'A copy for the visitor' },
        { type: 'p', html: 'What is in a browser can disappear: people clear their data, or get a new phone. Give them a button to download the file. It is a normal SQLite database that other programs can open:' },
        { type: 'code', lang: 'js', code: "const file = new Blob([db.export()], { type: 'application/vnd.sqlite3' });\nconst link = document.createElement('a');\nlink.href = URL.createObjectURL(file);\nlink.download = 'packing.sqlite';\nlink.click();" },
        { type: 'p', html: 'The way back is a <code>&lt;input type="file"&gt;</code> and <code>new Uint8Array(await file.arrayBuffer())</code>. Your own database in this course has the same two halves: it is saved after every change, and you can download it.' },

        { type: 'h', text: 'Exercises' },
        { type: 'exercise', id: 'sql07-e1', kind: 'practice', tab: 'js', title: 'Remember my islands', height: 280,
          task: '<p>The page collects islands that you want to see. It works, but on the next visit the list is empty. Finish two places:</p><ul><li><code>save()</code> puts the database into <code>localStorage</code>, under the key <code>wishes</code>;</li><li><code>start()</code> opens the saved database if there is one.</li></ul>',
          html: '<form id="add">\n  <label for="island">An island for the summer</label>\n  <input id="island" name="island" required autocomplete="off">\n  <button>Add</button>\n</form>\n<ul id="list"></ul>\n' + LIB, css: LOOK,
          js: "let SQL, db;\nconst list = document.querySelector('#list');\n\n" + KEEP + "\nfunction save() {\n  // 1. Your code here\n}\n\nasync function start() {\n  SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  // 2. Open the saved database if there is one\n  db = new SQL.Database();\n  db.run('CREATE TABLE wishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT');\n  draw();\n}\n\nfunction draw() {\n  list.replaceChildren();\n  const [result] = db.exec('SELECT name FROM wishes ORDER BY id');\n  for (const [name] of result ? result.values : []) {\n    const li = document.createElement('li');\n    li.textContent = name;\n    list.append(li);\n  }\n}\n\ndocument.querySelector('#add').addEventListener('submit', (event) => {\n  event.preventDefault();\n  db.run('INSERT INTO wishes (name) VALUES (?)', [event.target.island.value]);\n  save();\n  draw();\n});\nstart();\n",
          hint: "<code>localStorage.setItem('wishes', toText(db.export()));</code> On the way back, <code>getItem</code> gives <code>null</code> on a first visit. Only then do you need the empty database and <code>CREATE TABLE</code>.",
          solution: { js: "let SQL, db;\nconst list = document.querySelector('#list');\n\n" + KEEP + "\nfunction save() {\n  localStorage.setItem('wishes', toText(db.export()));\n}\n\nasync function start() {\n  SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const saved = localStorage.getItem('wishes');\n  if (saved) {\n    db = new SQL.Database(toBytes(saved));\n  } else {\n    db = new SQL.Database();\n    db.run('CREATE TABLE wishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT');\n  }\n  draw();\n}\n\nfunction draw() {\n  list.replaceChildren();\n  const [result] = db.exec('SELECT name FROM wishes ORDER BY id');\n  for (const [name] of result ? result.values : []) {\n    const li = document.createElement('li');\n    li.textContent = name;\n    list.append(li);\n  }\n}\n\ndocument.querySelector('#add').addEventListener('submit', (event) => {\n  event.preventDefault();\n  db.run('INSERT INTO wishes (name) VALUES (?)', [event.target.island.value]);\n  save();\n  draw();\n});\nstart();\n" },
          checks: [
            { t: async (d) => { await CK.until(() => CK.val(d, 'Boolean(db)'), 6000); const f = d.querySelector('#add'); await CK.type(d.querySelector('#island'), 'Naxos'); await CK.submit(f); await CK.type(d.querySelector('#island'), 'Ikaria'); await CK.submit(f); return [...d.querySelectorAll('#list li')].map(CK.text).join() === 'Naxos,Ikaria'; }, msg: 'Naxos and Ikaria appear in the list when they are added.' },
            { t: (d) => atob(d.defaultView.localStorage.getItem('wishes') || '').startsWith('SQLite format 3'), msg: 'The key <code>wishes</code> holds a whole SQLite database.' },
            { t: async (d) => { const d2 = await CK.revisit(d); return CK.until(() => [...d2.querySelectorAll('#list li')].map(CK.text).join() === 'Naxos,Ikaria' && CK.errors(d2).length === 0, 3500); }, msg: 'On the next visit, both are still there.' },
            { t: (d) => CK.errors(d).length === 0, msg: 'There are no errors in the console.' },
          ] },
        { type: 'exercise', id: 'sql07-e2', kind: 'practice', tab: 'js', title: 'One more column for everybody', height: 200,
          task: '<p>Version 1 of the app had a table <code>wishes</code> with an <code>id</code> and a <code>name</code>. Now each wish gets <code>stars</code>: a whole number that must be there, and is <b>3</b> for all old wishes. Add the step to <code>STEPS</code>, and finish <code>migrate</code>, so that a new database and a database of version 1 both arrive at version 2, and no wish is lost.</p>',
          html: '<p id="out">Loading…</p>\n' + LIB,
          js: "const STEPS = [\n  // from version 0 to 1\n  'CREATE TABLE wishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT',\n  // from version 1 to 2: your step\n];\n\nfunction migrate(db) {\n  let [[version]] = db.exec('PRAGMA user_version')[0].values;\n  // Your code here: run the missing steps, and raise the version\n}\n\nlet SQL;\nasync function start() {\n  SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const db = new SQL.Database();\n  migrate(db);\n  const [[version]] = db.exec('PRAGMA user_version')[0].values;\n  document.querySelector('#out').textContent = 'Version ' + version;\n}\nstart();\n",
          hint: 'The step is an <code>ALTER TABLE … ADD COLUMN</code> with <code>NOT NULL DEFAULT 3</code>. The loop starts at the version that the database has, not at 0.',
          solution: { js: "const STEPS = [\n  // from version 0 to 1\n  'CREATE TABLE wishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT',\n  // from version 1 to 2\n  'ALTER TABLE wishes ADD COLUMN stars INTEGER NOT NULL DEFAULT 3',\n];\n\nfunction migrate(db) {\n  let [[version]] = db.exec('PRAGMA user_version')[0].values;\n  for (; version < STEPS.length; version++) {\n    db.run(`BEGIN; ${STEPS[version]}; PRAGMA user_version = ${version + 1}; COMMIT;`);\n  }\n}\n\nlet SQL;\nasync function start() {\n  SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const db = new SQL.Database();\n  migrate(db);\n  const [[version]] = db.exec('PRAGMA user_version')[0].values;\n  document.querySelector('#out').textContent = 'Version ' + version;\n}\nstart();\n" },
          checks: [
            { t: (d) => CK.until(() => CK.text(d.querySelector('#out')) === 'Version 2', 6000), msg: 'A new database arrives at version 2.' },
            { t: (d) => CK.val(d, "(() => { const x = new SQL.Database(); x.run(\"CREATE TABLE wishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT; INSERT INTO wishes (name) VALUES ('Naxos'), ('Kea'); PRAGMA user_version = 1\"); migrate(x); return JSON.stringify(x.exec('SELECT name, stars FROM wishes ORDER BY id')[0].values) + x.exec('PRAGMA user_version')[0].values; })()") === '[["Naxos",3],["Kea",3]]2', msg: 'A database of version 1 keeps its wishes. Each one gets 3 stars, and the version is 2.' },
            { t: (d) => CK.val(d, "(() => { const x = new SQL.Database(); migrate(x); x.run(\"INSERT INTO wishes (name, stars) VALUES ('Ios', 5)\"); migrate(x); return String(x.exec('SELECT stars FROM wishes')[0].values); })()") === '5', msg: 'If <code>migrate</code> runs again on a new database, nothing changes.' },
            { t: (d) => CK.val(d, "(() => { const x = new SQL.Database(); migrate(x); try { x.run(\"INSERT INTO wishes (name, stars) VALUES ('Ios', NULL)\"); return false; } catch (e) { return true; } })()"), msg: 'A wish without stars is refused.' },
          ] },
        { type: 'exercise', id: 'sql07-e3', kind: 'fix', tab: 'js', title: 'It works only once', height: 240,
          task: '<p>On the first visit, the counter works. On the second, the page stops with an error, and the last click is always missing. Find the two mistakes.</p><p>To test a second visit, make a small change in the code: the preview starts again.</p>',
          html: '<p>Trips so far: <b id="count">…</b></p>\n<button type="button" id="trip">I took a ferry</button>\n' + LIB, css: 'button { font: inherit; min-height: 44px; padding: 0 1rem; }',
          js: "let db;\nconst out = document.querySelector('#count');\n\n" + KEEP + "\nfunction draw() {\n  const [[count]] = db.exec('SELECT COUNT(*) FROM trips')[0].values;\n  out.textContent = count;\n}\n\nasync function start() {\n  const SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const saved = localStorage.getItem('trips');\n  db = saved ? new SQL.Database(toBytes(saved)) : new SQL.Database();\n  db.run('CREATE TABLE trips (id INTEGER PRIMARY KEY, day TEXT NOT NULL) STRICT');\n  draw();\n}\nstart();\n\ndocument.querySelector('#trip').addEventListener('click', () => {\n  localStorage.setItem('trips', toText(db.export()));\n  db.run('INSERT INTO trips (day) VALUES (?)', [new Date().toISOString().slice(0, 10)]);\n  draw();\n});\n",
          hint: 'What does the database say if you create a table that is already there? And in the listener: what is saved, the state before the click or after it?',
          solution: { js: "let db;\nconst out = document.querySelector('#count');\n\n" + KEEP + "\nfunction draw() {\n  const [[count]] = db.exec('SELECT COUNT(*) FROM trips')[0].values;\n  out.textContent = count;\n}\n\nasync function start() {\n  const SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });\n  const saved = localStorage.getItem('trips');\n  db = saved ? new SQL.Database(toBytes(saved)) : new SQL.Database();\n  db.run('CREATE TABLE IF NOT EXISTS trips (id INTEGER PRIMARY KEY, day TEXT NOT NULL) STRICT');\n  draw();\n}\nstart();\n\ndocument.querySelector('#trip').addEventListener('click', () => {\n  db.run('INSERT INTO trips (day) VALUES (?)', [new Date().toISOString().slice(0, 10)]);\n  localStorage.setItem('trips', toText(db.export()));\n  draw();\n});\n" },
          checks: [
            { t: (d) => CK.until(() => CK.text(d.querySelector('#count')) === '0', 6000), msg: 'A first visit starts with 0.' },
            { t: async (d) => { await CK.click(d.querySelector('#trip')); await CK.click(d.querySelector('#trip')); return CK.text(d.querySelector('#count')) === '2'; }, msg: 'Two clicks make 2.' },
            { t: async (d) => { const d2 = await CK.revisit(d); return await CK.until(() => CK.text(d2.querySelector('#count')) === '2', 3500) && CK.errors(d2).length === 0; }, msg: 'The next visit starts with 2, without an error.' },
          ] },

        { type: 'quiz', questions: [
          { q: 'Why can you not put the result of <code>db.export()</code> into <code>localStorage</code> directly?', options: ['It is too large for every browser', '<code>localStorage</code> keeps only text, and these are bytes', 'It must be encrypted first'], a: 1,
            why: 'The bytes would become a long text of numbers with commas. Base64 is made for this, and is much shorter.' },
          { q: 'A database has 300 KB. About how many characters are they in Base64?', options: ['300 000', '225 000', '400 000'], a: 2,
            why: 'Three bytes become four characters, so it grows by a third.' },
          { q: 'Your new version needs a column more. What about visitors with an old database?', options: ['A migration adds the column when they open the app', 'Their list is deleted, and they start again', 'Nothing, SQLite adds missing columns by itself'], a: 0,
            why: 'The number in <code>user_version</code> says which steps are still missing.' },
          { q: 'Step 1 of your migrations has been online for a year, and you find a better way to write it. What do you do?', options: ['Change step 1', 'Leave step 1 as it is, and add a new step at the end', 'Remove step 1, because everybody has it already'], a: 1,
            why: 'Old visitors have already done step 1 and will never run it again. New visitors would get another table than the old ones.' },
          { q: 'When is IndexedDB the better drawer?', options: ['For the theme, dark or light', 'For a database of 20 MB', 'When you want to write SQL without a library'], a: 1,
            why: 'It has room, takes bytes as they are, and does not make the page wait. It does not understand SQL.' },
        ] },
        { type: 'takeaways', items: [
          '<code>db.export()</code> gives the whole database as bytes, and <code>new SQL.Database(bytes)</code> opens it.',
          '<code>localStorage</code> needs Base64 and has about 5 MB. IndexedDB takes bytes and has much more room.',
          'Change first, then save. Say so when saving did not work.',
          'Keep a version in <code>PRAGMA user_version</code>, and bring old databases up to date step by step. Never change a step that is online.',
          'What is in a browser can be lost, so offer a download.',
        ] },
        { type: 'tip', title: 'Next: one database for everybody', html: 'This database belongs to one visitor. If all visitors should see the same data, it must move to a server. After you have built one with Node.js, <a href="#sql08">chapter 101</a> puts SQLite behind it.' },
      ],
    },
  });
}
