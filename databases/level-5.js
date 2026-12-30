/* SQL chapter of Level 5: what is in the file of a database, and how an index finds a row.
   Its animation and warm-up are in guided/level-5.js. */
{
  const LIB = '<script src="vendor/sql-wasm.js"></' + 'script>';
  const LOOK = 'body { font-family: system-ui, sans-serif; }\npre { background: #eef3f8; border-radius: 8px; padding: 0.75rem; overflow-x: auto; }\n.pages { display: flex; flex-wrap: wrap; gap: 0.3rem; padding: 0; list-style: none; }\n.pages li { padding: 0.4rem 0.6rem; border-radius: 6px; background: #dbe6f5; }\n.pages .index { background: #ffe2b8; }\n.pages .inner { outline: 2px solid #33507a; }';
  const OPEN = `async function databaseBytes() {
  const SQL = await initSqlJs({ locateFile: (file) => 'vendor/' + file });
  const db = new SQL.Database();
  db.run(await (await fetch('data/kaiki.sql')).text());
  return db.export();      // the whole file, as a Uint8Array
}
`;

  Object.assign(window.DB_CHAPTERS, {
    sql10: {
      sub: 'Read the first bytes of a database file, follow a search down the tree of an index, and see what SQLite plans to do with your query',
      blocks: [
        { type: 'lead', html: 'You ask for one row out of a million, and the answer is there in less than a thousandth of a second. SQLite has not read a million rows. It has read four small pieces of a file. In this chapter you open that file, byte by byte, as you opened a TCP segment in <a href="#net04">chapter 111</a>. Then you see the clever part: how the pieces are arranged, so that four are enough.' },

        { type: 'h', text: 'A file made of pages' },
        { type: 'p', html: 'A disk does not read single bytes. It reads blocks. So SQLite divides its file into <b>pages</b> of the same size, normally 4096 bytes, and reads and writes only whole pages. Page 1 begins with a header of 100 bytes, which describes the whole file:' },
        { type: 'table', head: ['Byte', 'What stands there', 'In our file'], rows: [
          ['0 to 15', 'The words <code>SQLite format 3</code> and a zero byte. Programs recognise the file by them.', '53 51 4c 69 …'],
          ['16 and 17', 'The size of a page. The number 1 means 65 536, which does not fit into two bytes.', '10 00 = 4096'],
          ['18 and 19', '1 for a normal journal, 2 for the WAL of <a href="#sql09">chapter 102</a>', '01 01'],
          ['28 to 31', 'The number of pages', '00 00 00 09 = 9'],
          ['56 to 59', 'How text is written: 1 means UTF-8', '1'],
          ['60 to 63', '<code>PRAGMA user_version</code>, your own number from <a href="#sql07">chapter 87</a>', '0'],
        ] },
        { type: 'p', html: 'The first byte of a number is the big one, as in the headers of the network. So <code>10 00</code> is 16 × 256 = 4096. In JavaScript, a <code>DataView</code> reads such numbers for you: <code>getUint16(16)</code> takes two bytes from place 16.' },
        { type: 'playground', title: 'the first bytes of Kaiki', tab: 'js', height: 330,
          html: '<p>The first 64 bytes:</p>\n<pre id="hex">Loading…</pre>\n<p>The pages of the file:</p>\n<ul class="pages" id="pages"></ul>\n' + LIB, css: LOOK,
          js: OPEN + "\n// The first byte of a page says what it holds. On page 1, the header of the file comes first.\nconst KINDS = { 13: 'table', 5: 'table, inner', 10: 'index', 2: 'index, inner' };\n\ndatabaseBytes().then((bytes) => {\n  const lines = [];\n  for (let i = 0; i < 64; i += 16) {\n    const part = [...bytes.slice(i, i + 16)];\n    const hex = part.map((b) => b.toString(16).padStart(2, '0')).join(' ');\n    const text = part.map((b) => (b > 31 && b < 127 ? String.fromCharCode(b) : '.')).join('');\n    lines.push(hex + '   ' + text);\n  }\n  document.querySelector('#hex').textContent = lines.join('\\n');\n\n  const pageSize = new DataView(bytes.buffer, bytes.byteOffset).getUint16(16);\n  for (let page = 1; page <= bytes.length / pageSize; page++) {\n    const start = (page - 1) * pageSize + (page === 1 ? 100 : 0);\n    const kind = KINDS[bytes[start]] || 'other';\n    const li = document.createElement('li');\n    li.textContent = page + ': ' + kind;\n    li.className = kind.replace(',', '');\n    document.querySelector('#pages').append(li);\n  }\n});\n" },
        { type: 'p', html: 'Nine pages: five tables, three indexes, and page 1. Page 1 holds a table that SQLite keeps about your tables, <code>sqlite_schema</code>. It says on which page each of them begins, its <code>rootpage</code>:' },
        { type: 'sqllab', db: 'kaiki', title: 'The table of tables', sql: 'SELECT type, name, rootpage\nFROM sqlite_schema;', examples: [
          ['Where does it begin?', 'SELECT type, name, rootpage\nFROM sqlite_schema;'],
          ['The text of a table', "SELECT sql FROM sqlite_schema\nWHERE name = 'bookings';"],
          ['Page size and pages', 'PRAGMA page_size;\nPRAGMA page_count;'],
        ] },
        { type: 'p', html: 'Three indexes, although you never made one? They belong to the three columns with <code>UNIQUE</code>. To know whether an email address is new, SQLite must find it fast.' },
        { type: 'p', html: '(The boxes of this course use small pages of 1024 bytes, so that your own database takes less room. The playground above uses the normal size.)' },

        { type: 'h', text: 'A tree with very few floors' },
        { type: 'p', html: 'A big table does not fit into one page. So SQLite arranges the pages as a tree, called a <b>B-tree</b>. At the bottom are the <b>leaves</b>, with the rows, sorted by their <code>id</code>. Above them are <b>inner pages</b>, which hold no rows. They only show the way: “everything up to 4 100 is on that page, up to 8 300 on this one”.' },
        { type: 'p', html: 'You start at the top page, the <b>root</b>, and go down. On each floor, you read one page and choose one way. The secret is how wide the tree is. A page of 4096 bytes has room for several hundred signposts. Say it is 300. Then one floor of signposts leads to 300 leaves, two floors to 90 000, and three to 27 million. If 30 rows fit on a leaf, that is 800 million rows, and you read four pages.' },
        { type: 'p', html: 'Compare it with <code>getElementById</code>, or with looking up a word in a paper dictionary: you never read all the pages before it.' },

        { type: 'h', text: 'An index is a second tree' },
        { type: 'p', html: 'The table is sorted by <code>id</code>. If you search for a day, that order does not help, and SQLite must read every leaf. This is a <b>full scan</b>. An <b>index</b> is a second B-tree, sorted by another column:' },
        { type: 'code', lang: 'sql', code: 'CREATE INDEX tickets_day ON tickets (day);' },
        { type: 'p', html: 'Each of its entries is a day and the <code>id</code> of the row, nothing else. A search goes down this tree first, finds the ids, and then goes down the table once for each id. Two trips instead of one, but still only a few pages. You see it step by step in the animation.' },

        { type: 'h', text: 'Ask SQLite what it is going to do' },
        { type: 'p', html: 'SQL says <b>what</b> you want, and not how to find it. The database makes the plan. With <code>EXPLAIN QUERY PLAN</code> before a query, it shows you the plan and does not run the query. This box has a table with 20 000 tickets, and no index yet:' },
        { type: 'sqllab', db: 'tickets', title: 'Two plans for one question', sql: "EXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE day = '2027-07-04';", examples: [
          ['1 · No index', "EXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE day = '2027-07-04';"],
          ['2 · By id', 'EXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE id = 5;'],
          ['3 · With an index', "CREATE INDEX IF NOT EXISTS tickets_day ON tickets (day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE day = '2027-07-04';"],
          ['4 · A function around the column', "CREATE INDEX IF NOT EXISTS tickets_day ON tickets (day);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE substr(day, 1, 7) = '2027-07';"],
          ['5 · Only the index', "CREATE INDEX IF NOT EXISTS tickets_day ON tickets (day);\n\nEXPLAIN QUERY PLAN\nSELECT COUNT(*) FROM tickets WHERE day = '2027-07-04';"],
          ['6 · Sorting', "CREATE INDEX IF NOT EXISTS tickets_island ON tickets (island, price);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM tickets WHERE island = 'Kea' ORDER BY price LIMIT 3;"],
        ] },
        { type: 'table', head: ['In the column <code>detail</code>', 'It means'], rows: [
          ['<code>SCAN tickets</code>', 'Read the whole table, row by row'],
          ['<code>SEARCH … USING INTEGER PRIMARY KEY</code>', 'Go down the tree of the table'],
          ['<code>SEARCH … USING INDEX tickets_day (day=?)</code>', 'Go down the index, then fetch each row from the table'],
          ['<code>… USING COVERING INDEX …</code>', 'Everything that you asked for is in the index, so the table is not needed at all'],
          ['<code>USE TEMP B-TREE FOR ORDER BY</code>', 'Collect all results first, then sort them'],
        ] },

        { type: 'h', text: 'When the index cannot help' },
        { type: 'p', html: 'An index is sorted by the value of the column, as a dictionary is sorted by the beginning of the word. What you cannot look up in a dictionary, you cannot look up in an index:' },
        { type: 'table', head: ['Query', 'Why the index does not help', 'Better'], rows: [
          ["<code>substr(day, 1, 7) = '2027-07'</code>", 'An index on <code>day</code> knows <code>day</code>, and not the result of the function', "<code>day &gt;= '2027-07-01' AND day &lt; '2027-08-01'</code>"],
          ["<code>name LIKE '%xos'</code>", 'The beginning is missing', 'Another kind of index (full text), or accept the scan'],
          ['<code>price = 20</code>', 'An index on <code>(island, price)</code> is sorted by island first. The prices are spread over all islands.', 'An index on <code>price</code>'],
          ['<code>seats &gt; 0</code>', 'It fits almost every row, so the way through the index is longer than reading everything', 'No index'],
        ] },
        { type: 'trap', title: 'Not an index for every column', html: 'Every index is another tree that must be changed with every <code>INSERT</code> and <code>DELETE</code>, and it takes room in the file. Make one for the questions that your app really asks often: the columns in <code>WHERE</code>, in <code>JOIN … ON</code> and in <code>ORDER BY</code>. Good candidates are <b>foreign keys</b>. SQLite and PostgreSQL do not make an index for them, although every join and every <code>DELETE</code> of a customer needs one. MySQL does.' },
        { type: 'p', html: 'How do you find out what is slow? Measure with a table of a realistic size. With twelve ferries, every plan is fast. Level 7 goes on from here: <a href="#db14">chapter 144</a> builds such a tree itself, and <a href="#db16">chapter 146</a> shows how a database chooses between plans.' },

        { type: 'h', text: 'Exercises' },
        { type: 'exercise', id: 'sql10-e1', kind: 'practice', tab: 'js', title: 'Read the header', height: 200,
          task: '<p>Write <code>readHeader(bytes)</code>. It returns an object with four values from the first 100 bytes:</p><ul><li><code>valid</code>: <code>true</code> if the first 15 bytes are the text <b>SQLite format 3</b></li><li><code>pageSize</code>: two bytes from place 16; the number 1 means <b>65536</b></li><li><code>pages</code>: four bytes from place 28</li><li><code>version</code>: four bytes from place 60</li></ul>',
          html: '<pre id="out">Loading…</pre>\n' + LIB, css: 'pre { font-size: 1rem; white-space: pre-wrap; }',
          js: OPEN + "\nfunction readHeader(bytes) {\n  const view = new DataView(bytes.buffer, bytes.byteOffset);\n  // Your code here\n  return { valid: false, pageSize: 0, pages: 0, version: 0 };\n}\n\ndatabaseBytes().then((bytes) => {\n  document.querySelector('#out').textContent = JSON.stringify(readHeader(bytes), null, 2);\n});\n",
          hint: '<code>view.getUint16(16)</code> and <code>view.getUint32(28)</code>. For the text: <code>String.fromCharCode(...bytes.slice(0, 15))</code>.',
          solution: { js: OPEN + "\nfunction readHeader(bytes) {\n  const view = new DataView(bytes.buffer, bytes.byteOffset);\n  const size = view.getUint16(16);\n  return {\n    valid: String.fromCharCode(...bytes.slice(0, 15)) === 'SQLite format 3',\n    pageSize: size === 1 ? 65536 : size,\n    pages: view.getUint32(28),\n    version: view.getUint32(60),\n  };\n}\n\ndatabaseBytes().then((bytes) => {\n  document.querySelector('#out').textContent = JSON.stringify(readHeader(bytes), null, 2);\n});\n" },
          checks: [
            { t: (d) => CK.until(() => { try { const h = JSON.parse(d.querySelector('#out').textContent); return h.valid === true && h.pageSize === 4096 && h.pages === 9 && h.version === 0; } catch (e) { return false; } }, 6000), msg: 'For Kaiki: a valid file, pages of 4096 bytes, 9 pages, version 0.' },
            { t: (d) => { const b = new d.defaultView.Uint8Array(200), v = new DataView(b.buffer); [...'SQLite format 3'].forEach((c, i) => { b[i] = c.charCodeAt(0); }); v.setUint16(16, 1); v.setUint32(28, 70000); v.setUint32(60, 7); const h = d.defaultView.readHeader(b); return h.valid === true && h.pageSize === 65536 && h.pages === 70000 && h.version === 7; }, msg: 'It is right for another file too: the largest page size, 70 000 pages, version 7.' },
            { t: (d) => d.defaultView.readHeader(new d.defaultView.Uint8Array(200)).valid === false, msg: 'A file full of zeros is not valid.' },
            { t: (d) => CK.errors(d).length === 0, msg: 'There are no errors in the console.' },
          ] },
        { type: 'exercise', id: 'sql10-e2', kind: 'practice', tab: 'js', title: 'Go down the tree', height: 200,
          task: '<p><code>pages</code> is a small B-tree of days. An inner page has <code>keys</code> and <code>children</code>: <code>children[i]</code> leads to all days up to and including <code>keys[i]</code>, and the last child to all days after the last key. A leaf has <code>rows</code>, sorted, each with a day and an id.</p><p>Write <code>find(day)</code>. It starts at page <b>1</b> and returns <code>{ id, read }</code>: the id, or <code>null</code> if there is no such day, and the <b>numbers of the pages</b> that it has read, in this order. It must not look at any other page.</p>',
          html: '<ul id="log"></ul>', css: 'body { font-family: system-ui, sans-serif; }',
          js: "const pages = {\n  1: { keys: ['2027-07-08'], children: [2, 3] },\n  2: { keys: ['2027-07-02', '2027-07-05'], children: [4, 5, 6] },\n  3: { keys: ['2027-07-11'], children: [7, 8] },\n  4: { rows: [['2027-07-01', 31], ['2027-07-02', 7]] },\n  5: { rows: [['2027-07-03', 12], ['2027-07-05', 40]] },\n  6: { rows: [['2027-07-06', 3], ['2027-07-08', 25]] },\n  7: { rows: [['2027-07-09', 18], ['2027-07-11', 2]] },\n  8: { rows: [['2027-07-12', 9], ['2027-07-14', 33]] },\n};\n\nfunction find(day) {\n  const read = [];\n  // Your code here\n  return { id: null, read };\n}\n\nfor (const day of ['2027-07-05', '2027-07-12', '2027-07-04']) {\n  const li = document.createElement('li');\n  li.textContent = day + ' → ' + JSON.stringify(find(day));\n  document.querySelector('#log').append(li);\n}\n",
          hint: 'A loop: read the page and remember its number. If it has <code>rows</code>, look for the day and return. If not, <code>const i = page.keys.findIndex((key) =&gt; day &lt;= key)</code> gives the way, and <code>-1</code> means the last child: <code>page.children.at(i)</code> does both. Days written like this can be compared as text.',
          solution: { js: "const pages = {\n  1: { keys: ['2027-07-08'], children: [2, 3] },\n  2: { keys: ['2027-07-02', '2027-07-05'], children: [4, 5, 6] },\n  3: { keys: ['2027-07-11'], children: [7, 8] },\n  4: { rows: [['2027-07-01', 31], ['2027-07-02', 7]] },\n  5: { rows: [['2027-07-03', 12], ['2027-07-05', 40]] },\n  6: { rows: [['2027-07-06', 3], ['2027-07-08', 25]] },\n  7: { rows: [['2027-07-09', 18], ['2027-07-11', 2]] },\n  8: { rows: [['2027-07-12', 9], ['2027-07-14', 33]] },\n};\n\nfunction find(day) {\n  const read = [];\n  let number = 1;\n  for (;;) {\n    read.push(number);\n    const page = pages[number];\n    if (page.rows) {\n      const row = page.rows.find(([value]) => value === day);\n      return { id: row ? row[1] : null, read };\n    }\n    const i = page.keys.findIndex((key) => day <= key);\n    number = page.children.at(i);      // -1, not found, is the last child\n  }\n}\n\nfor (const day of ['2027-07-05', '2027-07-12', '2027-07-04']) {\n  const li = document.createElement('li');\n  li.textContent = day + ' → ' + JSON.stringify(find(day));\n  document.querySelector('#log').append(li);\n}\n" },
          explain: 'Three pages for every day, also for the day that does not exist. That is the promise of a B-tree: all leaves are on the same floor. A real page has hundreds of keys, so there the database also halves the keys again and again (<i>binary search</i>) instead of looking at them one by one.',
          checks: [
            { t: (d) => { const r = d.defaultView.find('2027-07-05'); return r.id === 40 && [...r.read].join() === '1,2,5'; }, msg: 'For 2027-07-05: the id is 40, after the pages 1, 2 and 5.' },
            { t: (d) => { const r = d.defaultView.find('2027-07-12'); return r.id === 9 && [...r.read].join() === '1,3,8'; }, msg: 'For 2027-07-12: the last child each time, the id 9, after the pages 1, 3 and 8.' },
            { t: (d) => { const r = d.defaultView.find('2027-07-04'); return r.id === null && [...r.read].join() === '1,2,5'; }, msg: 'For 2027-07-04, which does not exist: <code>null</code>, after the same three pages as for the 5th.' },
            { t: (d) => [['2027-07-01', 31, '1,2,4'], ['2027-07-02', 7, '1,2,4'], ['2027-07-08', 25, '1,2,6'], ['2027-07-09', 18, '1,3,7'], ['2027-12-24', null, '1,3,8']].every(([day, id, read]) => { const r = d.defaultView.find(day); return r.id === id && [...r.read].join() === read; }), msg: 'All other days are right too, also those that are themselves a key.' },
            { t: (d) => CK.errors(d).length === 0, msg: 'There are no errors in the console.' },
          ] },
        { type: 'exercise', lang: 'sql', id: 'sql10-e3', kind: 'practice', title: 'An index for the busiest question', db: 'tickets',
          task: "<p>The page of an island shows its three cheapest tickets, all day long:</p><p><code>SELECT id, price FROM tickets WHERE island = 'Kea' ORDER BY price LIMIT 3</code></p><p>Make <b>one</b> index with the name <code>tickets_island</code>, so that SQLite finds the island in it <b>and</b> needs no sorting. The check looks at the plan.</p>",
          sql: '-- Your index\n',
          solution: 'CREATE INDEX tickets_island ON tickets (island, price);',
          probe: "EXPLAIN QUERY PLAN SELECT id, price FROM tickets WHERE island = 'Kea' ORDER BY price LIMIT 3",
          probeMsg: 'The plan is one search in the index, without a TEMP B-TREE for the sorting.',
          hint: 'An index can have two columns. Then it is sorted by the first one, and rows with the same first value by the second one. Which must be first, so that all tickets to Kea stand together?',
          explain: 'With <code>(island, price)</code>, all tickets to Kea stand side by side, the cheapest first. SQLite goes down once and reads three entries. The <code>id</code> is in every index anyway, so it does not even need the table: a covering index.' },
        { type: 'exercise', lang: 'sql', id: 'sql10-e4', kind: 'fix', title: 'Let the index work', db: 'tickets',
          setup: 'CREATE INDEX tickets_day ON tickets (day);',
          task: '<p>There is an index on <code>day</code>, but this query about July 2027 cannot use it. Write the condition in another way. The result stays the same.</p>',
          sql: "SELECT COUNT(*) AS bookings, SUM(seats) AS seats\nFROM tickets\nWHERE strftime('%Y-%m', day) = '2027-07';",
          solution: "SELECT COUNT(*) AS bookings, SUM(seats) AS seats\nFROM tickets\nWHERE day >= '2027-07-01' AND day < '2027-08-01';",
          need: [[/^(?![\s\S]*(strftime|substr|like|instr|date)\s*\()(?![\s\S]*\blike\b)[\s\S]*\bday\s*(>|between|<)/i, 'The column <code>day</code> stands alone, without a function, and you compare it with the borders of the month.']],
          hint: 'All days of July stand together in the index. Say where they begin and where they end.',
          explain: 'The upper border is <b>before</b> the first of August. With <code>&lt;=</code> and the last day of the month, you must know how many days it has, and it goes wrong as soon as the column also holds a time.' },

        { type: 'quiz', questions: [
          { q: 'Why does SQLite read whole pages, and not single rows?', options: ['Disks work in blocks, so a few bytes cost as much as a page', 'A row must always fill exactly one page', 'Only so can it encrypt the file'], a: 0,
            why: 'The number of pages that must be read is what makes a query fast or slow.' },
          { q: 'A table grows from one million rows to a hundred million. What happens to a search by <code>id</code>?', options: ['It takes about a hundred times as long', 'It reads about one page more', 'It needs an index first'], a: 1,
            why: 'Each floor of the tree has room for hundreds of times more rows. The table is itself a tree, sorted by its id.' },
          { q: 'What stands in an entry of the index on <code>day</code>?', options: ['The day and the whole row', 'The day and the id of the row', 'The day and the number of tickets on it'], a: 1,
            why: 'With the id, SQLite finds the row in the table. If you ask only for the day, it does not even need that.' },
          { q: 'The plan says <code>SCAN tickets</code>. Is this always bad?', options: ['Yes, there must be an index for every query', 'No: for a small table, or when you need most of the rows, it is the best way', 'Yes, SCAN means that the index is broken'], a: 1,
            why: 'To add up all prices, you must read all rows. Then the way through an index is only longer.' },
          { q: 'Which query can use the index on <code>(island, price)</code> to jump to the right place?', options: ['<code>WHERE price &lt; 20</code>', "<code>WHERE upper(island) = 'KEA'</code>", "<code>WHERE island = 'Kea' AND price &lt; 20</code>"], a: 2,
            why: 'It is sorted by island first. Without the island, or with a function around it, there is no place to jump to.' },
        ] },
        { type: 'takeaways', items: [
          'A SQLite file consists of pages of the same size. The first 100 bytes describe it.',
          'Tables are B-trees, sorted by the id. The tree is wide and low, so a few pages are enough for millions of rows.',
          'An index is a second tree, sorted by other columns, that leads to the id.',
          '<code>EXPLAIN QUERY PLAN</code> shows SCAN or SEARCH before you wonder why something is slow.',
          'Let the column stand alone in the condition, and make indexes for the questions that you really ask.',
        ] },
        { type: 'tip', title: 'Where this goes on', html: 'You have seen the pages from outside. Level 7 goes in: <a href="#db13">chapter 143</a> shows how a page holds its rows, and <a href="#db14">chapter 144</a> how the tree grows.' },
      ],
    },
  });
}
