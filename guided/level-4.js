/* Guided parts of the Level 4 chapters: one animation and one warm-up per chapter.
   The format is described at the top of level-1.js. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part O · Node.js ---------- */
  nd01: {
    motion: {
      title: 'One language, two surroundings', before: 'The terminal',
      html: `<div class="cd1 mv-out">2 + 3</div><div class="rts"><div class="rt0 r1"><b>🌐 Browser</b><span class="an a1">…</span></div><div class="rt0 r2"><b>⬢ Node.js</b><span class="an a2">…</span></div></div>`,
      css: `.cd1 { text-align: center; font: 700 .95rem var(--mono); margin-bottom: 1rem; } .rts { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; } .rt0 { display: grid; gap: .6rem; justify-items: center; align-content: start; text-align: center; min-height: 8rem; padding: .9rem .5rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); } .an { font: 600 .88rem/1.45 var(--mono); overflow-wrap: anywhere; }`,
      steps: [
        { say: 'Two programs that can run JavaScript. The plain language is the same in both.', text: { '.a1': '5', '.a2': '5' }, on: ['.cd1', '.a1', '.a2'] },
        { say: 'Some extra tools are in both places too, such as `console`, `fetch`, `URL` and `setTimeout`.', text: { '.cd1': "fetch('https://…')", '.a1': 'a promise', '.a2': 'a promise' }, on: ['.cd1'] },
        { say: '`document` belongs to the page. Node.js has no page, so it stops with an error.', text: { '.cd1': "document.querySelector('h1')", '.a1': 'the h1 element', '.a2': 'ReferenceError: document is not defined' }, on: ['.a2'] },
        { say: 'Files are the other way round. Node.js may read them. A web page may not read your disk freely, and that is good.', text: { '.cd1': "import … from 'node:fs'", '.a1': 'an error: there is no such module', '.a2': 'your files' }, on: ['.a1', '.a2'] },
        { say: 'The set of ready tools around the language is called the **runtime**. Two runtimes, one language.', text: { '.cd1': 'the runtime', '.a1': 'document, window, localStorage', '.a2': 'process, node:fs, node:http' }, on: ['.r1', '.r2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does it work?', task: 'In the browser, in Node.js, or in both?',
        groups: [['web', 'Only in the browser'], ['node', 'Only in Node.js'], ['both', 'In both']],
        items: [
          ['`localStorage.getItem(…)` for a visitor', 'web', 'It is the storage of a page.'],
          ['`process.argv`', 'node', 'The words you typed after the file name.'],
          ['`JSON.parse(text)`', 'both', 'It is a part of the language.'],
          ["`document.querySelector('p')`", 'web', 'It needs a page.'],
          ["`readFile` from `node:fs/promises`", 'node', 'Files on the computer.'],
          ['`[3, 1, 2].map(double)`', 'both', 'Arrays are the same everywhere.'],
        ] },
      { kind: 'order', title: 'From an idea to a result', task: 'You want to run a small program that greets Eleni.',
        items: [
          ['Save the code as `hello.js`', 'Node.js runs a file. You need one first.'],
          ['Open the terminal', 'You have a file. Where do you type commands?'],
          ['`cd` into the folder of the file', 'The terminal is always in one folder.'],
          ['Type `node hello.js Eleni`', 'Now it can find the file.'],
          ['Read what `console.log` printed', 'It ran. Where is the answer?'],
        ] },
    ],
  },

  nd02: {
    motion: {
      title: 'How Node.js finds an import', before: 'npm: code that other people share',
      html: `<div class="cd1 mv-out">import … from '?'</div><div class="tre0"><div class="n0 n1">📁 ferry-api</div><div class="n0 n2 in1">📄 app.js</div><div class="n0 n3 in1">📄 format.js</div><div class="n0 n4 in1">📁 node_modules</div><div class="n0 n5 in2">📁 dayjs</div></div><div class="n0 core">⬢ inside Node.js: fs, http, path …</div>`,
      css: `.cd1 { text-align: center; font: 700 .9rem var(--mono); margin-bottom: .9rem; } .tre0 { display: grid; gap: .3rem; padding: .7rem; margin-bottom: .6rem; border: 2px dashed var(--muted); border-radius: 12px; } .n0 { padding: .3rem .7rem; border-radius: 8px; background: var(--panel); border: 1px solid var(--line); font-weight: 600; font-size: .92rem; } .in1 { margin-left: 1.3rem; } .in2 { margin-left: 2.6rem; } .core { text-align: center; padding: .6rem; }`,
      steps: [
        { say: 'In `app.js` you write three imports. Node.js reads the beginning of each name to know where to look.', on: ['.n2'] },
        { say: '`./` means: a file beside this one. Write the full name, with `.js`.', text: { '.cd1': "import … from './format.js'" }, on: ['.cd1', '.n3'] },
        { say: '`node:` means: a module that comes with Node.js. There is nothing to install.', text: { '.cd1': "import … from 'node:fs'" }, on: ['.cd1', '.core'] },
        { say: 'A bare name means: a package. Node.js looks in the folder `node_modules` here, then in the folders above.', text: { '.cd1': "import … from 'dayjs'" }, on: ['.cd1', '.n4', '.n5'] },
        { say: 'If the package is not there, you get `ERR_MODULE_NOT_FOUND`. The cure is usually `npm install`.', set: { '.n4': 'opacity:.3', '.n5': 'opacity:.3' }, text: { '.cd1': 'ERR_MODULE_NOT_FOUND' }, on: ['.cd1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does npm install it?', task: 'In `package.json` you have `"dayjs": "^1.11.0"`. Which versions fit?',
        groups: [['yes', 'It fits'], ['no', 'It does not']],
        items: [
          ['`1.11.13`', 'yes', 'A newer patch: only bug fixes.'],
          ['`1.12.0`', 'yes', 'A newer minor: new features, nothing should break.'],
          ['`2.0.0`', 'no', 'A new major may break your code.'],
          ['`1.10.8`', 'no', 'It is older than 1.11.0.'],
        ] },
      { kind: 'gaps', title: 'The card of a project', task: 'The project uses `import`, and two short commands start it and test it.', lang: 'js',
        code: '{\n  "name": "ferry-api",\n  "[[type]]": "[[module]]",\n  "[[scripts]]": {\n    "start": "node server.js",\n    "test": "[[node --test]]"\n  }\n}', extra: ['commonjs', 'commands', 'dependencies'],
        hints: ['It says which kind of modules the `.js` files are.', 'The modern kind, with import and export.', 'Short names for long commands.', 'The test runner of Node.js itself.'] },
    ],
  },

  nd03: {
    motion: {
      title: 'Memory forgets, a file remembers', before: 'When it goes wrong: error codes',
      html: `<div class="pn1 mem"><small>The program’s memory</small><b class="m0">(not running)</b></div><div class="ar2">↕</div><div class="pn1 fil"><small>bookings.json on the disk</small><b class="f0">[ Eleni ]</b></div><div class="mv-out ru">…</div>`,
      css: `.pn1 { display: grid; gap: .3rem; text-align: center; padding: .8rem .5rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .pn1 b { font: 700 .98rem var(--mono); } .mem { border-style: dashed; } .ar2 { text-align: center; line-height: 1.8rem; font-size: 1.2rem; } .ru { margin-top: .9rem; text-align: center; }`,
      lang: 'js', code: "const bookings = JSON.parse(\n  await readFile(file, 'utf8'));\nbookings.push({ name: 'Nikos', seats: 3 });\nawait writeFile(file,\n  JSON.stringify(bookings, null, 2));",
      steps: [
        { say: 'The program starts. Its memory is empty, but the file is still there from yesterday.', text: { '.m0': '(empty)', '.ru': 'start' }, on: ['.mem'] },
        { say: '**Read:** the text of the file becomes an array in memory.', lines: [1, 2], text: { '.m0': '[ Eleni ]', '.ru': 'readFile + JSON.parse' }, on: ['.mem', '.fil'] },
        { say: '**Change:** add a booking. Only the memory changes. The file does not know about it yet.', lines: [3], text: { '.m0': '[ Eleni, Nikos ]', '.ru': 'push' }, on: ['.mem'] },
        { say: 'If the program stopped now, Nikos would be lost.', text: { '.ru': '⚠ not saved yet' }, on: ['.ru'] },
        { say: '**Write:** the whole array becomes text and replaces the old file.', lines: [4, 5], text: { '.f0': '[ Eleni, Nikos ]', '.ru': 'JSON.stringify + writeFile' }, on: ['.fil'] },
        { say: 'The program ends and its memory is gone. The file stays, ready for the next start.', text: { '.m0': '(not running)', '.ru': 'the data survives' }, on: ['.fil'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Read the error code', task: 'What went wrong?',
        groups: [['ent', 'ENOENT'], ['acc', 'EACCES'], ['dir', 'EISDIR'], ['ex', 'EEXIST']],
        items: [
          ['There is no such file', 'ent', 'No entry.'],
          ['You may not read this file', 'acc', 'Access is refused.'],
          ['You tried to read a folder as if it were a file', 'dir', 'It **is** a **dir**ectory.'],
          ['`mkdir` for a folder that is already there', 'ex', 'It exists. `recursive: true` avoids this error.'],
        ] },
      { kind: 'gaps', title: 'Only the error you expect', task: 'The first time, there is no file yet, so there are no bookings. Any other problem must be seen.', lang: 'js',
        code: "async function readBookings(file) {\n  try {\n    return [[JSON.parse]](await readFile(file, '[[utf8]]'));\n  } catch (err) {\n    if (err.code === '[[ENOENT]]') return [];\n    [[throw err]];\n  }\n}", extra: ['return []', 'JSON.stringify', 'EACCES'],
        hints: ['Text to array.', 'Bytes to text.', 'The code for a missing file.', 'Pass on what you did not expect.'] },
    ],
  },

  nd04: {
    motion: {
      title: 'A request finds its answer', before: 'Status codes and content types',
      html: `<div class="cli mv-out">🌐 GET /routes?to=Naxos</div><div class="ar2">↓</div><div class="srv"><small>server.js, port 3000</small><div class="q0 q1">path is “/” ?</div><div class="q0 q2">path is “/routes” ?</div><div class="q0 q3">anything else</div></div><div class="ar2">↓</div><div class="ans mv-out">…</div>`,
      css: `.cli, .ans { text-align: center; font: 700 .9rem var(--mono); } .ar2 { text-align: center; line-height: 1.7rem; } .srv { display: grid; gap: .4rem; padding: .7rem; border: 2px dashed var(--muted); border-radius: 12px; } .q0 { padding: .45rem .8rem; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); font-weight: 600; }`,
      lang: 'js', code: "createServer((req, res) => {\n  const url =\n    new URL(req.url, 'http://localhost');\n  if (url.pathname === '/') {\n    return send(res, 200, page);\n  }\n  if (url.pathname === '/routes') {\n    const to = url.searchParams.get('to');\n    return send(res, 200, find(to));\n  }\n  send(res, 404, 'Not found');\n}).listen(3000);",
      steps: [
        { say: 'The server waits. For every request, it runs your function once.', lines: [1, 12], on: ['.cli'] },
        { say: 'First take the address apart. The path is `/routes`. The part after `?` is extra information.', lines: [2, 3], on: ['.cli'] },
        { say: 'Is it the start page? No, so go on.', lines: [4], set: { '.q1': 'opacity:.4' }, on: ['.q1'] },
        { say: 'Is it `/routes`? Yes. Read `to` from the query string.', lines: [7, 8], on: ['.q2'] },
        { say: 'Send **one** answer: a status and the data. `return` makes sure that no other branch runs.', lines: [9], text: { '.ans': '200 OK · [ … ]' }, on: ['.ans'] },
        { say: 'And a path that nobody knows? It falls through to the last line, and gets an honest 404.', lines: [11], set: { '.q2': 'opacity:.4' }, text: { '.cli': '🌐 GET /hotels', '.ans': '404 Not Found' }, on: ['.q3', '.ans'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Whose fault is it?', task: 'The first digit tells the story.',
        groups: [['ok', '2xx: all is well'], ['cli', '4xx: the client’s mistake'], ['srv', '5xx: the server’s problem']],
        items: [
          ['The timetable was sent', 'ok', '200 OK.'],
          ['There is no page at this address', 'cli', '404 Not Found.'],
          ['Your code threw an error', 'srv', '500 Internal Server Error.'],
          ['The data in the request is not valid', 'cli', '400 Bad Request.'],
        ] },
      { kind: 'gaps', title: 'Your first server', task: 'It answers every request with a greeting, on port 3000.', lang: 'js',
        code: "import { [[createServer]] } from 'node:http';\n\nconst server = createServer(([[req]], res) => {\n  res.writeHead([[200]], { 'Content-Type': 'text/plain; charset=utf-8' });\n  res.[[end]]('Καλημέρα!');\n});\nserver.[[listen]](3000);", extra: ['404', 'start', 'fetch'],
        hints: ['The function that makes a server.', 'What the client sent. It comes first.', 'The status for “all is well”.', 'Send the body and finish.', 'Wait for requests on this port.'] },
    ],
  },

  nd05: {
    motion: {
      title: 'Five methods, one collection', before: 'Status codes of an API',
      html: `<div class="cd1 mv-out">…</div><div class="tb0"><div class="bk b1"><small>1</small><b class="t1">Eleni, 2 seats</b></div><div class="bk b2"><small>2</small><b class="t2">Nikos, 3 seats</b></div><div class="bk b3"><small>3</small><b>Maria, 1 seat</b></div></div><div class="mv-out ans">…</div>`,
      css: `.cd1, .ans { text-align: center; font: 700 .92rem var(--mono); } .tb0 { display: grid; gap: .45rem; height: 9.4rem; align-content: start; margin: .9rem 0; } .bk { display: flex; gap: .8rem; align-items: center; height: 2.8rem; padding: 0 .9rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .b3 { opacity: 0; }`,
      steps: [
        { say: 'The path names a **thing**, and the method says what to do with it. `GET` on the collection reads the list.', text: { '.cd1': 'GET /bookings', '.ans': '200 · [ 1, 2 ]' }, on: ['.b1', '.b2'] },
        { say: 'With a number, the same method reads one of them. Reading changes nothing.', text: { '.cd1': 'GET /bookings/2', '.ans': '200 · { id: 2 … }' }, on: ['.b2'] },
        { say: '`POST` to the collection creates a new one. The **server** chooses the number and says where it is.', set: { '.b3': 'opacity:1' }, text: { '.cd1': 'POST /bookings', '.ans': '201 · /bookings/3' }, on: ['.b3'] },
        { say: '`PATCH` changes only the fields that you send. `PUT` would replace the whole booking.', text: { '.cd1': 'PATCH /bookings/2 {seats: 4}', '.t2': 'Nikos, 4 seats', '.ans': '200 · { id: 2 … }' }, on: ['.b2'] },
        { say: '`DELETE` removes one. There is nothing to send back, so the answer is 204, with no body.', set: { '.b1': 'opacity:0;height:0;border-width:0;margin-bottom:-.45rem' }, text: { '.cd1': 'DELETE /bookings/1', '.ans': '204 No Content' }, on: ['.cd1'] },
        { say: 'Ask for it again, and it is not there. The other numbers do not change: an id is for ever.', text: { '.cd1': 'GET /bookings/1', '.ans': '404 Not Found' }, on: ['.ans'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Choose the method', task: 'The path is `/bookings` or `/bookings/7`.',
        groups: [['get', 'GET'], ['post', 'POST'], ['patch', 'PATCH'], ['del', 'DELETE']],
        items: [
          ['Show all my bookings', 'get', 'Only reading.'],
          ['Book two seats', 'post', 'Something new is created.'],
          ['Change three seats to two', 'patch', 'Only one field changes.'],
          ['Cancel booking 7', 'del', 'It goes away.'],
          ['Show booking 7', 'get', 'Reading one of them.'],
        ] },
      { kind: 'sort', title: 'Choose the status', task: 'Give the client an honest answer.',
        groups: [['201', '201'], ['400', '400'], ['404', '404'], ['409', '409']],
        items: [
          ['The booking was created', '201', 'Created, with a `Location` header.'],
          ['`"seats": "lots"`', '400', 'The request itself is wrong.'],
          ['There is no booking 99', '404', 'Not found.'],
          ['The request is fine, but the ferry is full', '409', 'A conflict with the state of the data.'],
        ] },
    ],
  },

  nd06: {
    motion: {
      title: 'The question before the request', before: 'The server checks the form again',
      html: `<div class="ends"><div class="en e1"><b>Page</b><small>localhost:5500</small></div><div class="en e2"><b>API</b><small>localhost:3000</small></div></div><div class="lane"><span class="pk">✉</span></div><div class="mv-out who">…</div><div class="mv-out ru">…</div>`,
      css: `.ends { display: flex; justify-content: space-between; } .en { display: grid; justify-items: center; min-width: 7rem; padding: .6rem .3rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .lane { position: relative; height: 2.6rem; margin: .6rem 2.6rem; border-bottom: 2px dashed var(--muted); } .pk { position: absolute; left: 0; bottom: .2rem; margin-left: -.8rem; font-size: 1.5rem; line-height: 1; } .who { text-align: center; font: 700 .88rem/1.5 var(--mono); margin-bottom: .6rem; min-height: 5rem; display: grid; place-items: center; white-space: pre-line; } .ru { text-align: center; }`,
      steps: [
        { say: 'The page and the API have different ports, so they are different **origins**. The page wants to send a booking as JSON.', text: { '.who': 'POST /bookings', '.ru': 'the browser holds it back' }, on: ['.e1', '.e2'] },
        { say: 'First, the browser itself asks a question with `OPTIONS`. This is the **preflight**.', set: { '.pk': 'left:100%' }, text: { '.who': 'OPTIONS /bookings\nOrigin: http://localhost:5500\nwants: POST, Content-Type', '.ru': 'may this origin send a POST with JSON?' }, on: ['.pk'] },
        { say: 'The server answers with headers that say who may do what. `Content-Type` must be on the list too, because the body is JSON.', set: { '.pk': 'left:0%' }, text: { '.who': '204 · Allow-Origin: …:5500\nAllow-Methods: POST\nAllow-Headers: Content-Type', '.ru': 'yes, it may' }, on: ['.e2', '.who'] },
        { say: 'Only now does the real request leave.', set: { '.pk': 'left:100%' }, text: { '.who': 'POST /bookings { … }', '.ru': 'the real request' }, on: ['.pk'] },
        { say: 'The answer needs the header `Access-Control-Allow-Origin` too. Then the browser lets the page read it.', set: { '.pk': 'left:0%' }, text: { '.who': '201 · Allow-Origin: …:5500', '.ru': '✓ the page gets the answer' }, on: ['.e1'] },
        { say: 'Without that header, the browser keeps the answer from the page. The rule lives in the browser, so `curl` never asks. CORS is not a lock on your API.', text: { '.who': '201 · (no header)', '.ru': '✗ blocked by CORS policy' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Same origin?', task: 'The page is at `http://localhost:3000`. An origin is protocol + host + port.',
        groups: [['same', 'Same origin'], ['other', 'Another origin']],
        items: [
          ['`http://localhost:3000/api/routes`', 'same', 'Only the path is different.'],
          ['`http://localhost:5500/`', 'other', 'Another port.'],
          ['`https://localhost:3000/`', 'other', 'Another protocol.'],
          ['`http://127.0.0.1:3000/`', 'other', 'The same computer, but another host name.'],
        ] },
      { kind: 'gaps', title: 'Send a booking', task: 'Create a booking from the page, and notice when the server says no.', lang: 'js',
        code: "const response = await fetch('/api/bookings', {\n  method: '[[POST]]',\n  headers: { '[[Content-Type]]': 'application/json' },\n  body: [[JSON.stringify]](booking),\n});\nif (![[response.ok]]) {\n  show('The booking did not work.');\n}", extra: ['GET', 'Accept', 'JSON.parse'],
        hints: ['Create something new.', 'It says what kind of body this is.', 'An object has to become text.', 'fetch does not throw an error for a 400.'] },
    ],
  },

  nd07: {
    motion: {
      title: 'A test at the edge finds the bug', before: 'Testing the API over HTTP',
      html: `<div class="cd1 mv-out">seats >= 4 → 10% off</div><div class="ax"><i class="pt p1">1</i><i class="pt p2">2</i><i class="pt p3">3</i><i class="pt p4">4</i><i class="pt p5">5</i><i class="pt p6">6</i></div><div class="tsl"><div class="ts0 t1">2 people pay the full price <b class="v1">?</b></div><div class="ts0 t2">6 people get 10% off <b class="v2">?</b></div><div class="ts0 t3">4 people get 10% off <b class="v3">?</b></div></div>`,
      css: `.cd1 { text-align: center; font: 700 .95rem var(--mono); } .ax { display: flex; justify-content: center; gap: .35rem; margin: 1rem 0; } .pt { width: 2.5rem; height: 2.5rem; display: grid; place-items: center; border-radius: 8px; border: 2px solid var(--line); background: var(--panel); font: 700 1rem var(--font); } .p4, .p5, .p6 { background: var(--accent-soft); } .tsl { display: grid; gap: .4rem; } .ts0 { display: flex; justify-content: space-between; padding: .45rem .8rem; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); font-size: .92rem; } .t3 { opacity: 0; }`,
      lang: 'js', code: "test('2 people pay the full price', () => {\n  assert.equal(groupPrice(10, 2), 20);\n});\ntest('6 people get 10% off', () => {\n  assert.equal(groupPrice(10, 6), 54);\n});\ntest('4 people get 10% off', () => {\n  assert.equal(groupPrice(10, 4), 36);\n});",
      steps: [
        { say: 'The rule: groups of four or more pay 10% less. In colour, the groups with a discount.', on: ['.cd1', '.ax'] },
        { say: 'Two tests, one on each side. Both pass, and it looks safe.', lines: [1, 2, 4, 5], text: { '.v1': '✔', '.v2': '✔' }, on: ['.p2', '.p6'] },
        { say: 'Now someone writes `>` instead of `>=` by mistake. Four people pay too much.', set: { '.p4': 'background:var(--panel);border-color:#d0453b' }, text: { '.cd1': 'seats > 4 → 10% off' }, on: ['.cd1', '.p4'] },
        { say: 'Run the tests again: still green! They look at 2 and 6, but the mistake sits at the **edge**.', lines: [2, 5], on: ['.v1', '.v2'] },
        { say: 'Add a test exactly at the edge. This one fails, and tells you what it got and what it expected.', lines: [7, 8], set: { '.t3': 'opacity:1' }, text: { '.v3': '✖ 40, not 36' }, on: ['.t3'] },
        { say: 'Fix the code, and all is green. Now the green means something.', set: { '.p4': 'background:var(--accent-soft);border-color:var(--line)' }, text: { '.cd1': 'seats >= 4 → 10% off', '.v3': '✔' }, on: ['.cd1', '.v3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'In the code or outside?', task: 'What changes between your computer and the host belongs in environment variables.',
        groups: [['env', 'Environment variable'], ['code', 'In the code']],
        items: [
          ['The port', 'env', 'The host chooses it.'],
          ['The password of the database', 'env', 'A secret must never be in the code or in Git.'],
          ['“A booking has 1 to 9 seats”', 'code', 'A rule of the app, the same everywhere.'],
          ['The folder where the data is kept', 'env', 'Different on every machine.'],
        ] },
      { kind: 'gaps', title: 'A test for the API', task: 'Start a copy of the server on a free port, and ask for a booking that does not exist.', lang: 'js',
        code: "[[before]](async () => {\n  server = createApp();\n  await new Promise((r) => server.listen([[0]], r));\n  base = 'http://localhost:' + server.address().port;\n});\n\ntest('an unknown booking gives 404', async () => {\n  const res = [[await]] fetch(base + '/bookings/99');\n  assert.[[equal]](res.status, [[404]]);\n});", extra: ['3000', '200', 'after'],
        hints: ['It runs once, before the tests.', 'With this number, the system picks a free port.', 'The answer takes time.', 'The two values must be the same.', 'Not found.'] },
    ],
  },

  /* ---------- Part P · Ship it ---------- */
  sh01: {
    motion: {
      title: 'An empty list: where is the bug?', before: 'Which tool for which question',
      html: `<div class="mv-screen scr"><b>Ferries today</b><span class="msg">Sorry, no timetable.</span></div><div class="tabs0"><i class="ta c1">Console</i><i class="ta c2">Network</i><i class="ta c3">Elements</i></div><div class="pane">…</div>`,
      css: `.scr { display: grid; gap: .3rem; width: 15rem; max-width: 100%; height: 6rem; align-content: start; margin: 0 auto .9rem; padding: .7rem .9rem; } .tabs0 { display: flex; gap: .3rem; } .ta { flex: 1; text-align: center; padding: .4rem 0; border: 1px solid var(--line); border-bottom: 0; border-radius: 8px 8px 0 0; background: var(--panel); font: 600 .86rem var(--font); } .ta.is-on { background: var(--accent-soft); outline: 0; box-shadow: none; } .pane { min-height: 6.4rem; padding: .7rem .8rem; border-radius: 0 0 10px 10px; background: #1b1f2a; color: #e6e9ef; font: 600 .86rem/1.55 var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; }`,
      steps: [
        { say: 'The page says “Sorry”. That is kind to visitors, but it does not tell you why. Open DevTools.', text: { '.pane': 'F12  or  Cmd+Option+I' }, on: ['.scr'] },
        { say: '**Console:** is there an error? Yes, your `console.error` in the `catch` says that the answer was not ok.', text: { '.pane': '✖ Error: Server said 404\n    at load (app.js:14)' }, on: ['.c1'] },
        { say: '**Network:** which request failed? One line is red. Look at its address closely.', text: { '.pane': '200  app.js\n200  style.css\n404  data/timetabel.json' }, on: ['.c2'] },
        { say: 'There it is: `timetabel` instead of `timetable`. The server was right, the address was wrong.', text: { '.pane': "app.js:12\nfetch('data/timetabel.json')\n            ~~~~~~~~~" }, on: ['.pane'] },
        { say: 'Fix one thing, load again, and look again. The request is 200, and the list is there.', text: { '.pane': '200  data/timetable.json', '.msg': '07:25 Naxos · 08:00 Paros · 09:30 Milos' }, on: ['.c2', '.scr'] },
        { say: '**Elements** would have been the tool if the list were there but looked wrong. First ask the question, then choose the tool.', text: { '.pane': 'Which rule wins?\nHow big is this box?' }, on: ['.c3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which tab?', task: 'Every question has its tool.',
        groups: [['el', 'Elements'], ['con', 'Console'], ['src', 'Sources'], ['net', 'Network'], ['app', 'Application']],
        items: [
          ['Why is my text not blue?', 'el', 'The Styles pane shows which rule won.'],
          ['What did the API answer?', 'net', 'Click the request and open Response.'],
          ['Which value has `total` in line 20?', 'src', 'Stop there with a breakpoint.'],
          ['What is saved in localStorage?', 'app', 'You can edit and delete it there.'],
          ['How many `li` are on the page now?', 'con', 'Type one line and see.'],
        ] },
      { kind: 'order', title: 'Stop and look', task: 'The total is NaN. Use a breakpoint.',
        items: [
          ['Open the file in Sources', 'Where is the code?'],
          ['Click the number of the line that calculates', 'You see the code. Where should it stop?'],
          ['Do what runs that line, such as pressing the button', 'The breakpoint is set, but nothing runs yet.'],
          ['Read the variables in Scope', 'It has stopped. What are the values now?'],
          ["Find `'10%'` where a number should be", 'One of the values is not what you expect.'],
        ] },
    ],
  },

  sh02: {
    motion: {
      title: 'The guard at the door of main', before: 'Protect main',
      html: `<div class="ci-r"><div class="mv-box ci-y">👩‍💻<small>You</small><b class="ci-c">…</b></div><div class="mv-box ci-g">🖥️<small>GitHub Actions</small><b class="ci-s">sleeps</b></div><div class="mv-box ci-m">🚪<small>main</small><b class="ci-v">1.0.0</b></div></div><div class="ci-l"><span class="ci-1">npm ci</span><span class="ci-2">npm test</span></div><div class="mv-out ci-o">Pull request #12</div>`,
      css: `.ci-r { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; } .ci-r > * { min-width: 0; padding-inline: .3rem; } .ci-r b { font-size: .84rem; min-height: 2.4rem; overflow-wrap: anywhere; } .ci-l { display: flex; justify-content: center; gap: .6rem; margin: .7rem 0; } .ci-l span { padding: .3rem .7rem; border: 2px solid var(--line); border-radius: 8px; font: 700 .86rem var(--mono); opacity: .35; } .ci-o { text-align: center; }`,
      steps: [
        { say: 'You push a branch and open a pull request. `main` is closed for direct pushes.', text: { '.ci-c': 'price.js' }, on: ['.ci-y'] },
        { say: 'GitHub takes a fresh computer, clones the branch, and installs exactly the packages of the lock file.', set: { '.ci-1': 'opacity:1' }, text: { '.ci-s': 'works' }, on: ['.ci-g', '.ci-1'] },
        { say: 'It runs your tests. One fails: 10 people pay the full price. The door stays closed.', set: { '.ci-2': 'opacity:1;border-color:#c62828' }, text: { '.ci-s': '✗ red', '.ci-o': 'The merge button is grey' }, on: ['.ci-2', '.ci-m'] },
        { say: 'You correct it and push. The check starts again by itself, on a new computer.', set: { '.ci-1': 'opacity:.35', '.ci-2': 'opacity:.35;border-color:var(--line)' }, text: { '.ci-c': 'price.js, corrected', '.ci-s': 'works', '.ci-o': 'git push' }, on: ['.ci-y'] },
        { say: 'All tests pass, somebody has approved it, and the door opens.', set: { '.ci-1': 'opacity:1', '.ci-2': 'opacity:1;border-color:#2e8b57' }, text: { '.ci-s': '✓ green', '.ci-o': 'Merge pull request' }, on: ['.ci-g', '.ci-m'] },
        { say: 'This state is good. It gets a name that does not move any more: the tag `v1.1.0`.', text: { '.ci-v': '1.1.0', '.ci-o': 'git tag -a v1.1.0' }, on: ['.ci-m'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Into Git or not?', task: 'What belongs in the repository of a server?',
        groups: [['in', 'Commit it'], ['out', 'Put it in .gitignore']],
        items: [
          ['`price.test.js`', 'in', 'Without the tests, GitHub cannot check anything.'],
          ['`node_modules/`', 'out', '`npm ci` makes it again.'],
          ['`.env`', 'out', 'It holds passwords and keys.'],
          ['`package-lock.json`', 'in', 'So everybody gets the same versions.'],
          ['`.env.example`', 'in', 'Only the names of the settings, no values.'],
          ['`data/kaiki.db`', 'out', 'Data is not code, and it changes all the time.'],
        ] },
      { kind: 'sort', title: 'Which number goes up?', task: 'The version is 1.4.2. What comes next?',
        groups: [['a', '1.4.3'], ['b', '1.5.0'], ['c', '2.0.0']],
        items: [
          ['A wrong total is corrected', 'a', 'Only a repair.'],
          ['There is a new page with a map', 'b', 'Something new, and nothing old is broken.'],
          ['The API calls `seats` now `places`', 'c', 'Every program that uses `seats` stops working.'],
          ['A spelling mistake in a message', 'a', 'A very small repair is still a repair.'],
          ['A new, optional setting', 'b', 'Who does not use it notices nothing.'],
        ] },
    ],
  },

  sh03: {
    motion: {
      title: 'A name that is not a name', before: 'On the server: never trust the client',
      html: `<div class="fd1"><small>Someone types this as their name</small><code>&lt;img src=x onerror="steal()"&gt;</code></div><div class="mv-out ln1">…</div><div class="mv-page out0"><small>The page of every visitor</small><div class="re">…</div></div>`,
      css: `.fd1 { display: grid; gap: .2rem; padding: .6rem .8rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .fd1 code { background: none; border: 0; padding: 0; font-weight: 700; font-size: .86rem; overflow-wrap: anywhere; color: inherit; } .ln1 { margin: .8rem 0; text-align: center; font: 700 .9rem var(--mono); } .out0 { min-height: 6.6rem; } .re { margin-top: .4rem; font-weight: 700; overflow-wrap: anywhere; }`,
      steps: [
        { say: 'A review form asks for a name. This visitor types HTML instead. The server stores it as normal text.', on: ['.fd1'] },
        { say: 'Your page shows the name with `innerHTML`. So the browser reads the text **as HTML**.', text: { '.ln1': 'li.innerHTML = name' }, on: ['.ln1'] },
        { say: 'It makes a real image element. The image `x` does not exist, so `onerror` runs.', text: { '.re': '🖼️ ✗  →  onerror' }, on: ['.re'] },
        { say: 'Now code from a stranger runs in your page, for **every** visitor. It can read what they type and act in their name.', set: { '.out0': 'background:#ffdad6' }, text: { '.re': '⚠ steal() is running' }, on: ['.out0'] },
        { say: 'With `textContent`, the same text is only text. The browser shows the characters and builds nothing.', set: { '.out0': 'background:#fff' }, text: { '.ln1': 'li.textContent = name', '.re': '<img src=x onerror="steal()">' }, on: ['.ln1', '.re'] },
        { say: 'It looks strange, but it is harmless. Text from people goes into the page as text, always.', on: ['.out0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Safe or dangerous?', task: '`name` was typed by a visitor.',
        groups: [['safe', 'Safe'], ['bad', 'Dangerous']],
        items: [
          ['`li.textContent = name`', 'safe', 'It stays text.'],
          ["`list.innerHTML += '<li>' + name`", 'bad', 'A tag in the name becomes real HTML.'],
          ['`li.append(name)`', 'safe', 'A string is added as text.'],
          ['`link.href = name` without a check', 'bad', 'It may start with `javascript:`.'],
          ["`img.setAttribute('alt', name)`", 'safe', 'An alt text is never run.'],
        ] },
      { kind: 'sort', title: 'Match the trick with the defence', task: 'Four things that happen to every public server.',
        groups: [['val', 'Check every field, 400'], ['lim', 'Limit the size, 413'], ['quiet', 'Log it, send a short 500'], ['path', 'Check that the path stays in public/']],
        items: [
          ['`{ "seats": -5 }`', 'val', 'The type is right, the value is not.'],
          ['A body of two gigabytes', 'lim', 'Count while you read, and stop.'],
          ['`GET /../.env`', 'path', 'It tries to climb out of the folder.'],
          ['An error message that shows your file names', 'quiet', 'Details are for you, not for strangers.'],
        ] },
    ],
  },

  sh04: {
    motion: {
      title: 'The path that breaks online', before: 'Get the server ready for a host',
      html: `<div class="wh"><small class="lb0">On your computer</small><b class="u1">localhost:5500/</b></div><div class="asks"><div class="as s1"><code>href="/style.css"</code><span class="p1">…</span><b class="v1"></b></div><div class="as s2"><code>href="style.css"</code><span class="p2">…</span><b class="v2"></b></div></div>`,
      css: `.wh { display: grid; gap: .1rem; text-align: center; padding: .7rem; border-radius: 12px; background: var(--accent-soft); } .wh small { color: inherit; } .wh b { font: 700 .98rem var(--mono); } .asks { display: grid; gap: .7rem; margin-top: .9rem; } .as { display: grid; grid-template-columns: 1fr auto; gap: .2rem .6rem; padding: .7rem .9rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); min-height: 4.6rem; } .as code { background: none; border: 0; padding: 0; font-weight: 700; color: inherit; } .as span { grid-row: 2; font: 600 .84rem var(--mono); overflow-wrap: anywhere; } .as b { grid-row: 1 / 3; grid-column: 2; align-self: center; font-size: 1.1rem; }`,
      steps: [
        { say: 'Two ways to link the same file. On your computer, the site is at the top of the address.', on: ['.wh'] },
        { say: 'Both work here, so nobody notices the difference.', text: { '.p1': 'localhost:5500/style.css', '.v1': '✓', '.p2': 'localhost:5500/style.css', '.v2': '✓' }, on: ['.s1', '.s2'] },
        { say: 'On GitHub Pages, a project site lives in a **folder** with the name of the repository.', text: { '.lb0': 'On GitHub Pages', '.u1': 'eleni.github.io/kaiki/', '.p1': '…', '.v1': '', '.p2': '…', '.v2': '' }, on: ['.wh'] },
        { say: 'A path that starts with `/` begins at the top of the **domain**. The folder is lost, and the file is not found.', text: { '.p1': '…github.io/style.css', '.v1': '404' }, set: { '.s1': 'border-color:#d0453b' }, on: ['.s1'] },
        { say: 'A relative path begins where the page is, so it works in both places.', text: { '.p2': '…github.io/kaiki/style.css', '.v2': '✓' }, set: { '.s2': 'border-color:#2e8b57' }, on: ['.s2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which hosting?', task: 'Does it need a program that runs, or only files?',
        groups: [['st', 'Static host'], ['srv', 'Node.js host']],
        items: [
          ['A portfolio with HTML, CSS and photos', 'st', 'Files are enough.'],
          ['An API that saves bookings', 'srv', 'A program has to run.'],
          ['A timetable app that reads one JSON file', 'st', 'JSON is a file too, and the script runs in the browser.'],
          ['A site that keeps a secret key for a weather service', 'srv', 'Only a server can keep a secret.'],
        ] },
      { kind: 'gaps', title: 'Ready for the host', task: 'Use the port that the host gives you, say that you are healthy, and stop cleanly.', lang: 'js',
        code: "const port = Number(process.env.[[PORT]]) [[||]] 3000;\nserver.listen(port);\n\n// in the request handler\nif (url.pathname === '[[/health]]') {\n  return send(res, 200, { status: 'ok' });\n}\n\nprocess.on('[[SIGTERM]]', () => {\n  server.[[close]](() => process.exit(0));\n});", extra: ['HOST', '&&', 'click'],
        hints: ['The host puts the number into this variable.', 'On your own computer it is not set, so take 3000.', 'The address that the host asks again and again.', 'The signal that means “please stop”.', 'Take no new visitors, and finish the open requests.'] },
    ],
  },

  /* ---------- SQL on the server ---------- */
  sql08: {
    motion: {
      title: 'One request, three layers', before: 'One file knows SQL',
      html: `<div class="kh-l kh-a"><small>server.js · knows HTTP</small><b class="kh-t1">…</b></div><div class="kh-l kh-b"><small>store.js · knows SQL</small><b class="kh-t2">…</b></div><div class="kh-l kh-c"><small>kaiki.db · knows the rules</small><b class="kh-t3">…</b></div>`,
      css: `& { width: min(24rem, 78vw); margin: 0 auto; display: grid; gap: .8rem; } .kh-l { display: grid; gap: .25rem; padding: .6rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); min-height: 4.4rem; } .kh-l b { font: 700 .84rem var(--mono); overflow-wrap: anywhere; }`,
      steps: [
        { say: 'A request arrives. The server reads the address and finds the number 5.', text: { '.kh-t1': 'GET /api/bookings/5' }, on: ['.kh-a'] },
        { say: 'It calls a function of the store. It does not say how to find the booking.', text: { '.kh-t1': 'store.getBooking(5)' }, on: ['.kh-a'] },
        { say: 'The store has the query, and sends the 5 as a parameter.', text: { '.kh-t2': '… WHERE id = ?   ← 5' }, on: ['.kh-b'] },
        { say: 'SQLite finds the row in the file.', text: { '.kh-t3': '5 | 1 | 1 | 2027-07-04 | 2' }, on: ['.kh-c'] },
        { say: 'The store gives an object to the server. It knows nothing about status codes.', text: { '.kh-t2': '{ id: 5, seats: 2, … }' }, on: ['.kh-b'] },
        { say: 'The server decides: there is a booking, so the answer is 200 and JSON.', text: { '.kh-t1': '200 { "id": 5, … }' }, on: ['.kh-a'] },
        { say: 'Next, somebody asks for booking 99. There is no such row, so the store gives `null`.', text: { '.kh-t3': 'no row', '.kh-t2': 'null', '.kh-t1': 'GET /api/bookings/99' }, on: ['.kh-b', '.kh-c'] },
        { say: 'The database has made no mistake. What “nothing” means for a visitor is again the business of the server.', text: { '.kh-t1': '404 { "error": … }' }, on: ['.kh-a'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Whose job is it?', task: 'Three layers: the server, the store, and the rules of the tables. Who does it best?',
        groups: [['h', 'server.js'], ['s', 'store.js'], ['t', 'The table']],
        items: [
          ['Answer 404', 'h', 'Status codes are HTTP.'],
          ['Join the bookings with the names of the islands', 's', 'This is a query.'],
          ['Make sure that no email address is there twice, even if two people sign up at the same moment', 't', 'Only `UNIQUE` is checked at the moment of writing.'],
          ['Read `?sort=price` from the address', 'h', 'The address belongs to the request.'],
          ['Turn `NULL` into 0 when nothing is booked', 's', '`COALESCE` in the query.'],
          ['Refuse a booking for a ferry that does not exist, whoever writes it', 't', 'The foreign key also holds for other programs.'],
        ] },
      { kind: 'gaps', title: 'Look up and answer', task: 'Fill in the calls.', lang: 'js',
        code: "const db = new DatabaseSync('kaiki.db');\n\nconst booking = db.[[prepare]]('SELECT * FROM bookings WHERE id = ?').[[get]](id);\nif ([[!booking]]) return send(res, 404, { error: 'Not found' });\n\nconst { changes } = db.prepare('DELETE FROM bookings WHERE id = ?').[[run]](id);",
        extra: ['all', 'exec', 'booking === null'],
        hints: ['One command, with a place for a value.', 'You want one row, not a list.', 'For no row, you get `undefined`.', 'This command changes something, and has no rows.'] },
    ],
  },

  sql09: {
    motion: {
      title: 'Two visitors, one seat', before: 'All or nothing',
      html: `<div class="ki-seat">Free seats: <b class="ki-n">1</b></div><div class="ki-two"><div class="ki-p ki-e"><small class="ki-en">Eleni</small><b class="ki-et">…</b></div><div class="ki-p ki-k"><small class="ki-kn">Nikos</small><b class="ki-kt">…</b></div></div><div class="mv-out ki-out">Without a transaction</div>`,
      css: `& { width: min(24rem, 78vw); margin: 0 auto; display: grid; gap: .8rem; } .ki-seat { text-align: center; padding: .6rem; border-radius: 12px; background: var(--accent-soft); font-weight: 700; } .ki-seat b { font: 700 1.2rem var(--mono); } .ki-two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .ki-p { display: grid; gap: .25rem; align-content: start; min-height: 5.6rem; padding: .6rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .ki-p b { font: 700 .82rem var(--mono); overflow-wrap: anywhere; } .ki-out { text-align: center; }`,
      steps: [
        { say: 'Eleni’s request counts the free seats. There is one.', text: { '.ki-et': 'sees 1' }, on: ['.ki-e'] },
        { say: 'In the same moment, the request of Nikos counts too. Nothing is booked yet, so he also sees one.', text: { '.ki-kt': 'sees 1' }, on: ['.ki-k'] },
        { say: 'Eleni’s request books the seat.', text: { '.ki-et': 'INSERT ✓', '.ki-n': '0' }, on: ['.ki-e'] },
        { say: 'The request of Nikos does not look again. It books too.', text: { '.ki-kt': 'INSERT ✓', '.ki-n': '-1' }, set: { '.ki-seat': 'background:#ffdad6;color:#7a1410' }, on: ['.ki-k', '.ki-seat'] },
        { say: 'Again from the beginning, now with two transactions: T1 for Eleni, T2 for Nikos. T1 says `BEGIN IMMEDIATE` and gets the right to write **before** it looks.', text: { '.ki-en': 'T1 · Eleni', '.ki-kn': 'T2 · Nikos', '.ki-out': 'With BEGIN IMMEDIATE', '.ki-n': '1', '.ki-et': '🔒 BEGIN, sees 1', '.ki-kt': '…' }, set: { '.ki-seat': 'background:var(--accent-soft);color:inherit' }, on: ['.ki-e'] },
        { say: 'T2 wants it too. Only one can have it, so T2 waits.', text: { '.ki-kt': '⏳ BEGIN …' }, on: ['.ki-k'] },
        { say: 'T1 books and says `COMMIT`. Now the right to write is free again.', text: { '.ki-et': 'INSERT, COMMIT ✓', '.ki-n': '0' }, on: ['.ki-e', '.ki-seat'] },
        { say: 'It is the turn of T2. It looks only now, and sees the truth.', text: { '.ki-kt': '🔒 BEGIN, sees 0' }, on: ['.ki-k'] },
        { say: '`ROLLBACK`, and a friendly answer. The ferry has exactly as many passengers as seats.', text: { '.ki-kt': 'ROLLBACK → 409' }, on: ['.ki-k'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'A safe booking', task: 'Put the steps in the right order.',
        items: [
          ['`BEGIN IMMEDIATE`', 'Take the right to write before you look.'],
          ['Count the free seats', 'Now nobody can change this number.'],
          ['Too few? Throw an error', 'Decide before you write.'],
          ['`INSERT` the booking', 'There is room.'],
          ['`COMMIT`', 'Everything becomes valid at once.'],
          ['Answer 201', 'Only now is it true.'],
        ] },
      { kind: 'sort', title: 'Inside or outside?', task: 'Does it belong between `BEGIN` and `COMMIT`?',
        groups: [['in', 'Inside'], ['out', 'Outside']],
        items: [
          ['Counting the free seats', 'in', 'The number must stay true until you have booked.'],
          ['Checking whether the email has an @', 'out', 'This needs no database, so do it before.'],
          ['Sending the confirmation by email', 'out', 'It takes time, and you cannot take an email back.'],
          ['Inserting the new customer', 'in', 'Without a booking, there should be no customer.'],
          ['Waiting for the payment', 'out', 'It can take minutes, and everybody else would wait.'],
        ] },
    ],
  },
});
