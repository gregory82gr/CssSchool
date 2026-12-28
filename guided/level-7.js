/* Guided parts of the Level 7 chapters. The format is described at the top of level-1.js. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part W · Databases I ---------- */
  db01: {
    motion: {
      title: 'Change below, and nobody above notices', before: 'Three levels',
      html: `<div class="kl-l kl-p"><small>The old program</small><b>SELECT name FROM customers</b></div><div class="kl-l kl-e"><small>External level</small><b class="kl-te">customers = the table</b></div><div class="kl-l kl-g"><small>Logical level</small><b class="kl-tg">customers (id, name, email)</b></div><div class="kl-l kl-f"><small>Physical level</small><b class="kl-tf">one B-tree, sorted by id</b></div><div class="mv-out kl-out">Eleni Pappa, Nikos Vlachos, …</div>`,
      css: `& { width: min(24rem, 78vw); margin: 0 auto; display: grid; gap: .55rem; } .kl-l { display: grid; gap: .2rem; min-height: 3.9rem; padding: .5rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .kl-l b { font: 700 .82rem var(--mono); overflow-wrap: anywhere; }`,
      steps: [
        { say: 'An old program asks for the names of the customers. It knows only the name of the table and of the column.', on: ['.kl-p'] },
        { say: 'At the bottom, the rows lie on the disk in some way. The program does not know how.', on: ['.kl-f'] },
        { say: 'The office adds an index, because searching was slow. This is a change on the physical level.', text: { '.kl-tf': 'a B-tree by id, and an index by name' }, on: ['.kl-f'] },
        { say: 'The program asks the same question and gets the same answer, only faster. This is **physical data independence**.', on: ['.kl-p', '.kl-out'] },
        { say: 'Now the office cuts the name into two columns, in a new table `people`. This is a change on the logical level.', text: { '.kl-tg': 'people (id, first, last, email)', '.kl-te': '?' }, on: ['.kl-g'] },
        { say: 'Without help, the program would now fail: there is no table `customers`.', text: { '.kl-out': 'no such table: customers' }, on: ['.kl-out'] },
        { say: 'A view with the old name puts the two parts together again.', text: { '.kl-te': 'VIEW customers: first || last AS name', '.kl-out': 'Eleni Pappa, Nikos Vlachos, …' }, on: ['.kl-e'] },
        { say: 'The program has not changed by a single letter. This is **logical data independence**.', on: ['.kl-p', '.kl-out'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which problem is it?', task: 'The office works with files. What has gone wrong here?',
        groups: [['r', 'Redundancy'], ['i', 'Integrity'], ['a', 'Atomicity'], ['c', 'Concurrency']],
        items: [
          ['The same phone number stands in two files, and one of them is old', 'r', 'One fact in two places.'],
          ['There is a booking for minus two seats', 'i', 'Nobody checked the rule when it was written.'],
          ['The power failed. The money is booked, the seat is not.', 'a', 'Half of the work is worse than none.'],
          ['Two clerks save the file at the same time, and one booking is gone', 'c', 'The last one writes over the first one.'],
          ['A booking names a ferry that does not exist', 'i', 'A foreign key would refuse it.'],
        ] },
      { kind: 'order', title: 'The way of a query', task: 'What happens inside the DBMS, one after the other?',
        items: [
          ['The parser reads the SQL', 'First the text must be read.'],
          ['The catalog says whether the tables and columns exist', 'Then the names are looked up.'],
          ['The optimizer chooses a plan', 'There are several ways to the answer.'],
          ['The executor runs the plan', 'Now the work begins.'],
          ['The storage manager brings the pages', 'The plan asks for rows, and they are on the disk.'],
        ] },
    ],
  },

  db02: {
    motion: {
      title: 'Two questions for one line', before: 'Relationships',
      html: `<div class="km-row"><b class="km-e km-r">ROUTE</b><i class="km-n km-n1">?</i><span class="km-d"><span>GOES_TO</span></span><i class="km-n km-n2">?</i><b class="km-e km-i">ISLAND</b></div><div class="km-things"><div class="km-c"><span class="km-a1">07:25</span><span class="km-a2">15:30</span><span class="km-a3">08:00</span></div><div class="km-c"><span class="km-b1">Naxos</span><span class="km-b2">Syros</span><span class="km-b3">Ikaria</span></div></div><div class="mv-out km-out">How many?</div>`,
      css: `& { width: min(24rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .km-row { display: flex; align-items: center; justify-content: space-between; gap: .2rem; } .km-e { padding: .55rem .5rem; border: 2px solid var(--accent); border-radius: 4px; background: var(--accent-soft); font-size: .8rem; } .km-n { font: 700 1rem var(--font); min-width: 1rem; text-align: center; } .km-d { position: relative; flex: 1 1 4rem; min-width: 4.6rem; padding: 1rem 0; text-align: center; font-size: .68rem; font-weight: 600; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); background: var(--line); }
        .km-things { display: flex; justify-content: space-between; } .km-c { display: grid; gap: .4rem; } .km-c span { padding: .3rem .7rem; border: 2px solid var(--line); border-radius: 99px; background: var(--panel); text-align: center; font-size: .85rem; }`,
      steps: [
        { say: 'Ferries go to islands. On top are the types, and below them some real ferries and islands.', on: ['.km-r', '.km-i'] },
        { say: 'First question: to how many islands does **one** ferry go? Take the one at 07:25. It goes to Naxos, and nowhere else.', on: ['.km-a1', '.km-b1'], text: { '.km-out': 'One ferry → 1 island' } },
        { say: 'So a **1** stands next to ISLAND.', text: { '.km-n2': '1' }, on: ['.km-n2', '.km-i'] },
        { say: 'Second question: how many ferries go to **one** island? Take Naxos. There are two, and there could be more.', on: ['.km-b1', '.km-a1', '.km-a2'], text: { '.km-out': 'One island → N ferries' } },
        { say: 'So an **N** stands next to ROUTE.', text: { '.km-n1': 'N' }, on: ['.km-n1', '.km-r'] },
        { say: 'Now the smallest numbers. Must every ferry go to an island? Yes: the participation of ROUTE is **total**, a double line.', set: { '.km-r': 'outline:2px solid var(--accent);outline-offset:3px' }, text: { '.km-out': 'Every ferry must take part' }, on: ['.km-r'] },
        { say: 'Must every island have a ferry? No. Nobody goes to Ikaria at the moment, and it is still an island. So this side is **partial**.', on: ['.km-b3', '.km-i'], text: { '.km-out': 'Ikaria: 0 ferries, and that is fine' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Entity, attribute or relationship?', task: 'The words come from a library.',
        groups: [['e', 'Entity'], ['a', 'Attribute'], ['r', 'Relationship']],
        items: [
          ['book', 'e', 'You know a lot about each one.'],
          ['title', 'a', 'One value of a book.'],
          ['borrows', 'r', 'A verb between a reader and a book.'],
          ['reader', 'e', 'A person with a name, a card and an address.'],
          ['date of birth', 'a', 'One value of a reader.'],
          ['writes', 'r', 'It connects authors and books.'],
        ] },
      { kind: 'sort', title: '1:1, 1:N or N:M?', task: 'Ask both questions, each for one single thing.',
        groups: [['1', '1:1'], ['n', '1:N'], ['m', 'N:M']],
        items: [
          ['A country and its capital', '1', 'One country, one capital. One capital, one country.'],
          ['A mother and her children', 'n', 'One child has one mother, but one mother can have many children.'],
          ['Students and the courses that they take', 'm', 'Many in both directions.'],
          ['A ship and its cabins', 'n', 'One cabin is on one ship.'],
          ['Actors and films', 'm', 'An actor plays in many films, and a film has many actors.'],
        ] },
    ],
  },

  db03: {
    motion: {
      title: 'The question that falls into the fan', before: 'Traps in the drawing',
      html: `<div class="kn-lv"><b class="kn-r">Cyclades</b></div><div class="kn-lv"><span class="kn-o kn-o1">office Naxos</span><span class="kn-o kn-o2">office Paros</span></div><div class="kn-lv"><span class="kn-k kn-k1">Maria</span><span class="kn-k kn-k2">Petros</span></div><div class="mv-out kn-out">Where does Maria work?</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: 1.1rem; } .kn-lv { display: flex; justify-content: space-around; gap: .5rem; } .kn-lv > * { padding: .5rem .8rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); font-size: .88rem; } .kn-r { background: var(--accent-soft); }`,
      steps: [
        { say: 'A region has offices, and a region has clerks. This is what the first diagram says.', on: ['.kn-r'] },
        { say: 'The manager asks where Maria works. We begin at Maria.', on: ['.kn-k1'] },
        { say: 'There is only one line, and it goes to the region. So up we go.', on: ['.kn-r'], text: { '.kn-out': 'Maria → Cyclades' } },
        { say: 'From the region, the lines spread like a fan to **all** offices. Which one is it? The diagram does not know.', on: ['.kn-o1', '.kn-o2'], text: { '.kn-out': 'Maria → Cyclades → Naxos? Paros?' } },
        { say: 'Nothing is drawn wrongly, and still the fact is lost. This is a **fan trap**.', on: ['.kn-out'] },
        { say: 'In the repaired model, the clerk is connected with the office: REGION 1:N OFFICE 1:N CLERK.', set: { '.kn-k1': 'border-color:var(--accent)', '.kn-o1': 'border-color:var(--accent)' }, text: { '.kn-k1': 'Maria, Naxos', '.kn-k2': 'Petros, Paros', '.kn-out': 'Maria → office Naxos' }, on: ['.kn-k1', '.kn-o1'] },
        { say: 'And the region is not lost: from the office there is exactly one way up.', on: ['.kn-o1', '.kn-r'], text: { '.kn-out': 'Maria → office Naxos → Cyclades' } },
      ],
    },
    warmup: [
      { kind: 'order', title: 'From the interview to the model', task: 'In which order do you work?',
        items: [
          ['Mark the nouns, and choose the entities', 'What is there?'],
          ['Give them their attributes and a key', 'What do we know about each one?'],
          ['Connect them with verbs', 'How do they belong together?'],
          ['Ask for the numbers and for “must it?”', 'Now the lines get their 1, N and total.'],
          ['Read the sentences back to the client', 'Only the client knows whether it is true.'],
        ] },
      { kind: 'sort', title: 'Subclass or attribute?', task: 'Does this kind of ship need its own box?',
        groups: [['s', 'Subclass'], ['a', 'Only an attribute']],
        items: [
          ['Only ferries have a garage with decks', 's', 'A relationship that the others do not have.'],
          ['Ships are white or blue', 'a', 'White ships have nothing else that is different.'],
          ['Only speedboats have a limit for the wind', 's', 'An attribute of their own.'],
          ['Ships are called “old” or “new”', 'a', 'And this can even be derived from the year.'],
        ] },
    ],
  },

  db04: {
    motion: {
      title: 'Take away until it breaks', before: 'Keys, exactly',
      html: `<div class="ko-set"><span class="ko-s">ship</span><span class="ko-n">number</span><span class="ko-b">beds</span></div><table class="ko-t"><thead><tr><th>ship</th><th>number</th><th>beds</th></tr></thead><tbody><tr class="ko-r1"><td>Star</td><td>1</td><td>2</td></tr><tr class="ko-r2"><td>Star</td><td>2</td><td>2</td></tr><tr class="ko-r3"><td>Kea</td><td>1</td><td>4</td></tr></tbody></table><div class="mv-out ko-out">A superkey?</div>`,
      css: `& { width: min(20rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .ko-set { display: flex; justify-content: center; gap: .5rem; } .ko-set span { padding: .35rem .8rem; border: 2px solid var(--accent); border-radius: 99px; background: var(--accent-soft); font: 700 .85rem var(--mono); } .ko-t { width: 100%; border-collapse: collapse; background: var(--panel); } .ko-t :is(th, td) { padding: .4rem .6rem; border: 1px solid var(--line); text-align: left; }`,
      steps: [
        { say: 'Cabins on ships. The rule of the company: on one ship, no number is there twice. We begin with all three columns.', on: ['.ko-set'] },
        { say: 'No two rows are equal in all three. So {ship, number, beds} is a **superkey**. The whole row always is one.', text: { '.ko-out': '{ship, number, beds}: unique ✓' }, on: ['.ko-r1', '.ko-r2', '.ko-r3'] },
        { say: 'Can we take something away? Without `beds`, all rows are still different, and the rule says that this stays so.', set: { '.ko-b': 'opacity:.25' }, text: { '.ko-out': '{ship, number}: unique ✓' }, on: ['.ko-s', '.ko-n'] },
        { say: 'Can we also leave out `number`? Then two rows have the same value.', set: { '.ko-n': 'opacity:.25' }, text: { '.ko-out': '{ship}: Star, Star ✗' }, on: ['.ko-r1', '.ko-r2'] },
        { say: 'And without `ship`? Cabin 1 is there twice.', set: { '.ko-n': 'opacity:1', '.ko-s': 'opacity:.25' }, text: { '.ko-out': '{number}: 1, 1 ✗' }, on: ['.ko-r1', '.ko-r3'] },
        { say: 'So from {ship, number} nothing can be taken away. It is a **candidate key**.', set: { '.ko-s': 'opacity:1' }, text: { '.ko-out': '{ship, number}: candidate key' }, on: ['.ko-s', '.ko-n', '.ko-out'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does it go?', task: 'You turn a diagram into tables. What does each part become?',
        groups: [['t', 'A table of its own'], ['f', 'A foreign key'], ['c', 'A column'], ['n', 'Nothing']],
        items: [
          ['An N:M relationship', 't', 'It has the two keys, and its own attributes.'],
          ['A 1:N relationship', 'f', 'On the N side.'],
          ['A simple attribute', 'c', 'In the table of its entity.'],
          ['An attribute with several values', 't', 'One row for each value.'],
          ['A derived attribute', 'n', 'It is calculated when somebody asks.'],
          ['A weak entity', 't', 'With the key of the owner in its own key.'],
        ] },
      { kind: 'gaps', title: 'Cabins', task: 'CABIN is a weak entity of SHIP. Complete its table.', lang: 'sql',
        code: 'CREATE TABLE cabins (\n  ship_imo INTEGER NOT NULL [[REFERENCES]] ships (imo) [[ON DELETE CASCADE]],\n  number INTEGER NOT NULL,\n  beds INTEGER NOT NULL,\n  [[PRIMARY KEY]] (ship_imo, [[number]])\n) STRICT;',
        extra: ['UNIQUE', 'beds', 'ON DELETE SET NULL'],
        hints: ['The number of the ship must exist.', 'A ship is gone, and its cabins with it.', 'These two columns name one cabin.', 'The partial key.'] },
    ],
  },
});
