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

  db05: {
    motion: [{
      title: 'Dividing', before: 'Division: for all',
      html: `<div class="kp-row"><table class="kp-t"><thead><tr><th>who</th><th>ferry</th></tr></thead><tbody><tr class="kp-a"><td>Anna</td><td>2</td></tr><tr class="kp-a2"><td>Anna</td><td>11</td></tr><tr class="kp-n"><td>Nikos</td><td>2</td></tr><tr class="kp-m"><td>Maria</td><td>1</td></tr><tr class="kp-m2"><td>Maria</td><td>2</td></tr><tr class="kp-m3"><td>Maria</td><td>11</td></tr></tbody></table><b class="kp-sign">÷</b><table class="kp-t kp-s"><thead><tr><th>ferry</th></tr></thead><tbody><tr><td>2</td></tr><tr><td>11</td></tr></tbody></table><b class="kp-sign">=</b><table class="kp-t kp-res"><thead><tr><th>who</th></tr></thead><tbody><tr class="kp-r1"><td>Anna</td></tr><tr class="kp-r2"><td>Maria</td></tr></tbody></table></div><div class="mv-out kp-out">Who has taken both ferries?</div>`,
      css: `& { width: min(24rem, 80vw); margin: 0 auto; display: grid; gap: 1rem; } .kp-row { display: flex; align-items: center; justify-content: space-between; gap: .2rem; } .kp-t { width: auto; margin: 0; border-collapse: collapse; font-size: .82rem; } .kp-t :is(th, td) { padding: .3rem .5rem; border: 1px solid var(--line); background: var(--panel); } .kp-sign { font-size: 1.2rem; } .kp-r1, .kp-r2 { opacity: 0; } .kp-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'On the left are pairs: who has taken which ferry. In the middle are the ferries 2 and 11. Who has taken **both**?', on: ['.kp-s'] },
        { say: 'We ask for each person: are they on the left together with 2, and together with 11?', text: { '.kp-out': 'Anna: 2 ?  11 ?' }, on: ['.kp-a', '.kp-a2'] },
        { say: 'Anna has both rows. Anna is in the result.', set: { '.kp-r1': 'opacity:1' }, text: { '.kp-out': 'Anna: 2 ✓  11 ✓' }, on: ['.kp-r1'] },
        { say: 'Nikos has a row with 2. The row (Nikos, 11) is missing. One gap is enough, and Nikos is out.', text: { '.kp-out': 'Nikos: 2 ✓  11 ✗' }, set: { '.kp-n': 'opacity:.35' }, on: ['.kp-n'] },
        { say: 'Maria has both, and ferry 1 as well. More than necessary does no harm.', set: { '.kp-r2': 'opacity:1' }, text: { '.kp-out': 'Maria: 2 ✓  11 ✓' }, on: ['.kp-m2', '.kp-m3', '.kp-r2'] },
        { say: 'The column `ferry` has disappeared. It is like 6 × 2 = 12 and 12 ÷ 2 = 6: if you multiply the result with the ferries, all these pairs are on the left.', text: { '.kp-out': 'result × ferries ⊆ pairs' }, on: ['.kp-res', '.kp-s'] },
      ],
    }, {
      title: 'The same question, two trees', before: 'Trees, laws and SQL',
      html: `<div class="kp-two"><div class="kp-tree"><span class="kp-top1">σ price &lt; 20, fits<b class="kp-x3">?</b></span><i>↑</i><span class="kp-mid1">×<b class="kp-x2">?</b></span><i>↑</i><span class="kp-low1">routes, islands<b class="kp-x1">12, 10</b></span></div><div class="kp-tree"><span class="kp-top2">⨝ fits<b class="kp-y3">?</b></span><i>↑</i><span class="kp-mid2">σ price &lt; 20<b class="kp-y2">?</b></span><i>↑</i><span class="kp-low2">routes, islands<b class="kp-y1">12, 10</b></span></div></div><div class="mv-out kp-end">Cheap ferries with their island</div>`,
      css: `& { width: min(24rem, 80vw); margin: 0 auto; display: grid; gap: 1rem; } .kp-two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .kp-tree { display: grid; gap: .2rem; text-align: center; } .kp-tree span { display: grid; gap: .1rem; padding: .4rem .3rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); font-size: .8rem; } .kp-tree b { font: 700 1.05rem var(--mono); } .kp-tree i { font-style: normal; color: var(--muted); } .kp-end { min-height: 3.2rem; }`,
      steps: [
        { say: 'Two trees for one question. The numbers say how many rows there are at each point. At the bottom, both begin with 12 ferries and 10 islands.', on: ['.kp-low1', '.kp-low2'] },
        { say: 'The left tree makes all pairs first: 12 × 10.', text: { '.kp-x2': '120' }, on: ['.kp-mid1'] },
        { say: 'Then it looks at 120 rows and keeps those that are cheap and fit together. Two are left.', text: { '.kp-x3': '2' }, on: ['.kp-top1'] },
        { say: 'The right tree throws the expensive ferries away first. The condition needs only the price, so this is allowed.', text: { '.kp-y2': '2' }, on: ['.kp-mid2'] },
        { say: 'Only these two ferries look for their island.', text: { '.kp-y3': '2' }, on: ['.kp-top2'] },
        { say: 'The results are equal, for any data. The work is not: imagine a million ferries. Finding the better tree is the job of the **optimizer**.', text: { '.kp-end': 'Same result, much less work' }, on: ['.kp-top1', '.kp-top2'] },
      ],
    }],
    warmup: [
      { kind: 'sort', title: 'Which operator do you need?', task: 'Each question needs one operator most of all. Which one?',
        groups: [['s', 'σ selection'], ['p', 'π projection'], ['j', '⨝ join'], ['m', '− difference'], ['d', '÷ division']],
        items: [
          ['Only the ferries after 15:00', 's', 'Some rows, by a condition.'],
          ['Only the names, without the phone numbers', 'p', 'Some attributes.'],
          ['Every ferry together with the name of its company', 'j', 'Two relations, side by side, where they fit.'],
          ['Customers who have never booked', 'm', 'All, without those who have booked.'],
          ['Customers who have been to every island', 'd', 'Every: for all.'],
          ['The ports from which ferries leave, each one once', 'p', 'One attribute, and equal rows become one.'],
        ] },
      { kind: 'order', title: 'From the inside to the outside', task: 'π name (σ price < 20 (routes) ⨝ island_id = islands.id islands). What is calculated first?',
        items: [
          ['Take the relation routes', 'At the bottom of the tree are the relations.'],
          ['σ keeps the cheap ferries', 'The brackets around routes belong to σ.'],
          ['⨝ puts the island next to each of them', 'Now both sides of the join are ready.'],
          ['π keeps only the name', 'It is the outermost operator.'],
        ] },
    ],
  },

  db06: {
    motion: {
      title: 'One unknown hat', before: 'EXISTS, and the trap of NOT IN',
      html: `<div class="kq-top"><b class="kq-me">Nikos, id 2</b><span class="kq-q">2 NOT IN (1, 4, NULL)</span></div><div class="kq-list"><div class="kq-c kq-c1"><small>umbrella</small><b>1</b><i class="kq-r1">?</i></div><div class="kq-c kq-c2"><small>phone</small><b>4</b><i class="kq-r2">?</i></div><div class="kq-c kq-c3"><small>hat</small><b>NULL</b><i class="kq-r3">?</i></div></div><div class="mv-out kq-out">Is Nikos in the list?</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .kq-top { display: grid; justify-items: center; gap: .4rem; } .kq-me { padding: .35rem .9rem; border: 2px solid var(--accent); border-radius: 99px; background: var(--accent-soft); } .kq-q { font: .9rem var(--mono); } .kq-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; } .kq-c { display: grid; justify-items: center; gap: .15rem; padding: .5rem .2rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .kq-c b { font: 700 1rem var(--mono); } .kq-c i { font: normal .85rem var(--font); min-height: 1.3em; } .kq-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'Three things were found. For the hat, nobody knows the owner. Has Nikos lost nothing? `NOT IN` compares the 2 with every value.', on: ['.kq-me'] },
        { say: 'Is 2 different from 1? Yes, true.', text: { '.kq-r1': 'true' }, on: ['.kq-c1'] },
        { say: 'Is 2 different from 4? True.', text: { '.kq-r2': 'true' }, on: ['.kq-c2'] },
        { say: 'Is 2 different from `NULL`? The hat **could** belong to Nikos. SQL cannot say, so the answer is **unknown**.', text: { '.kq-r3': 'unknown' }, on: ['.kq-c3'] },
        { say: 'All three must be true. True AND true AND unknown is unknown.', text: { '.kq-out': 'unknown' }, on: ['.kq-out'] },
        { say: '`WHERE` keeps only what is true. So Nikos is not in the result, and neither is anybody else.', text: { '.kq-out': 'WHERE unknown → the row is gone' }, set: { '.kq-me': 'opacity:.35' } },
        { say: '`NOT EXISTS` asks something else: is there a row whose owner is **surely** Nikos?', text: { '.kq-q': 'NOT EXISTS (… customer_id = 2)', '.kq-r1': 'does not fit', '.kq-r2': 'does not fit', '.kq-r3': 'not surely', '.kq-out': '0 rows fit' }, set: { '.kq-me': 'opacity:1' }, on: ['.kq-q'] },
        { say: 'There is none, so `NOT EXISTS` is true, and Nikos is in the result.', text: { '.kq-out': 'true → the row stays' }, on: ['.kq-me', '.kq-out'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'True, false or unknown?', task: 'x is NULL. What is the value of the condition?',
        groups: [['t', 'True'], ['f', 'False'], ['u', 'Unknown']],
        items: [
          ['x = 5', 'u', 'It could be 5.'],
          ['x IS NULL', 't', 'IS NULL never gives unknown.'],
          ['x = x', 'u', 'By the rule: every comparison with NULL is unknown.'],
          ['x = 5 AND 1 = 2', 'f', 'One side is false, and that decides it.'],
          ['x = 5 OR 1 = 1', 't', 'One side is true, and that decides it.'],
          ['NOT (x = 5)', 'u', 'The opposite of unknown is still unknown.'],
        ] },
      { kind: 'order', title: 'The order of a query', task: 'In which order does the meaning of a query come about?',
        items: [
          ['FROM and JOIN', 'First there must be rows.'],
          ['WHERE', 'Then single rows are filtered.'],
          ['GROUP BY', 'What is left goes into groups.'],
          ['HAVING', 'Now the groups are filtered.'],
          ['SELECT', 'The columns are calculated.'],
          ['ORDER BY', 'The finished rows are sorted.'],
          ['LIMIT', 'Cutting comes at the very end.'],
        ] },
    ],
  },

  db07: {
    motion: [{
      title: 'Round after round', before: 'A query that uses its own result',
      html: `<div class="kr-tree"><div><b class="kr-p kr-1">Anna</b></div><div><b class="kr-p kr-2">Babis</b><b class="kr-p kr-3">Christina</b></div><div><b class="kr-p kr-4">Dimos</b><b class="kr-p kr-5">Elena</b><b class="kr-p kr-7">Giota</b></div><div><b class="kr-p kr-6">Fanis</b></div></div><div class="kr-q"><small>Found in the last round</small><b class="kr-new">nobody yet</b></div><div class="mv-out kr-out">Result: 0 rows</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: .8rem; } .kr-tree { display: grid; gap: .6rem; } .kr-tree > div { display: flex; justify-content: space-evenly; } .kr-p { padding: .3rem .7rem; border: 2px solid var(--line); border-radius: 99px; background: var(--panel); font-size: .85rem; } .kr-q { display: grid; justify-items: center; gap: .15rem; } .kr-new { min-height: 1.5em; }`,
      steps: [
        { say: 'A small company. Babis and Christina work for Anna, Dimos and Elena for Babis, Giota for Christina, and Fanis for Elena.', on: ['.kr-tree'] },
        { say: '**The start** finds Anna. She is the first row of the result.', set: { '.kr-1': 'border-color:var(--accent);background:var(--accent-soft)' }, text: { '.kr-new': 'Anna', '.kr-out': 'Result: 1 row' }, on: ['.kr-1'] },
        { say: '**The step**: who has a boss from the last round? Two people.', set: { '.kr-2': 'border-color:var(--accent);background:var(--accent-soft)', '.kr-3': 'border-color:var(--accent);background:var(--accent-soft)' }, text: { '.kr-new': 'Babis, Christina', '.kr-out': 'Result: 3 rows' }, on: ['.kr-2', '.kr-3'] },
        { say: 'The same step again. It looks only at the **new** rows, Babis and Christina.', set: { '.kr-4': 'border-color:var(--accent);background:var(--accent-soft)', '.kr-5': 'border-color:var(--accent);background:var(--accent-soft)', '.kr-7': 'border-color:var(--accent);background:var(--accent-soft)' }, text: { '.kr-new': 'Dimos, Elena, Giota', '.kr-out': 'Result: 6 rows' }, on: ['.kr-4', '.kr-5', '.kr-7'] },
        { say: 'And again. Only Elena has somebody.', set: { '.kr-6': 'border-color:var(--accent);background:var(--accent-soft)' }, text: { '.kr-new': 'Fanis', '.kr-out': 'Result: 7 rows' }, on: ['.kr-6'] },
        { say: 'Nobody works for Fanis. The step finds nothing new, so the query **ends**. Nobody had to say how deep the tree is.', text: { '.kr-new': 'nobody', '.kr-out': 'Finished: 7 rows' }, on: ['.kr-new'] },
      ],
    }, {
      title: 'A total that grows', before: 'Window functions',
      html: `<table class="kr-t"><thead><tr><th>day</th><th>seats</th><th class="kr-h">total</th></tr></thead><tbody><tr class="kr-r1"><td>1 July</td><td>2</td><td class="kr-t1"></td></tr><tr class="kr-r2"><td>2 July</td><td>1</td><td class="kr-t2"></td></tr><tr class="kr-r3"><td>3 July</td><td>4</td><td class="kr-t3"></td></tr><tr class="kr-r4"><td>4 July</td><td>3</td><td class="kr-t4"></td></tr></tbody></table><div class="mv-out kr-say">SUM(seats) OVER (ORDER BY day)</div>`,
      css: `& { width: min(20rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .kr-t { width: 100%; margin: 0; border-collapse: collapse; } .kr-t :is(th, td) { padding: .4rem .7rem; border: 1px solid var(--line); background: var(--panel); height: 2.4rem; text-align: left; } .kr-say { min-height: 3.2rem; }`,
      steps: [
        { say: 'Four days with sold seats. We want the total up to each day, next to the day.', on: ['.kr-h'] },
        { say: 'For the first row, the window shows only this row: 2.', text: { '.kr-t1': '2', '.kr-say': '2' }, on: ['.kr-r1'] },
        { say: 'For the second row, it shows the rows up to here: 2 + 1.', text: { '.kr-t2': '3', '.kr-say': '2 + 1' }, on: ['.kr-r1', '.kr-r2'] },
        { say: 'The window grows with every row.', text: { '.kr-t3': '7', '.kr-say': '2 + 1 + 4' }, on: ['.kr-r1', '.kr-r2', '.kr-r3'] },
        { say: 'The last row sees all four. And all four rows are still there. `GROUP BY` would have made one out of them.', text: { '.kr-t4': '10', '.kr-say': '2 + 1 + 4 + 3' }, on: ['.kr-r1', '.kr-r2', '.kr-r3', '.kr-r4'] },
        { say: 'With `OVER ()`, without an order, every row sees all rows. Then the total stands next to each of them.', text: { '.kr-h': 'OVER ()', '.kr-t1': '10', '.kr-t2': '10', '.kr-t3': '10', '.kr-t4': '10', '.kr-say': 'SUM(seats) OVER ()' }, on: ['.kr-h'] },
      ],
    }],
    warmup: [
      { kind: 'sort', title: 'Which tool?', task: 'What do you use for this?',
        groups: [['r', 'Recursive WITH'], ['w', 'Window function'], ['g', 'GROUP BY'], ['t', 'Trigger']],
        items: [
          ['All folders inside a folder, at any depth', 'r', 'A tree of unknown depth.'],
          ['The number of songs per album', 'g', 'One row per album is enough.'],
          ['Every runner with their place', 'w', 'All rows stay, and each gets a rank.'],
          ['Write down every change of a price', 't', 'It must happen by itself at every change.'],
          ['How much more is it than on the day before?', 'w', 'LAG looks at the row before.'],
          ['Which stations can I reach by train?', 'r', 'A network, followed step by step.'],
        ] },
      { kind: 'gaps', title: 'Counting to ten', task: 'Complete the query that gives the numbers from 1 to 10.', lang: 'sql',
        code: 'WITH [[RECURSIVE]] numbers (n) AS (\n  SELECT [[1]]\n  [[UNION ALL]]\n  SELECT n + 1 FROM [[numbers]]\n  WHERE n < [[10]]\n)\nSELECT n FROM numbers;',
        extra: ['DISTINCT', '11', 'GROUP BY'],
        hints: ['The word that allows a query to use itself.', 'The start.', 'It stands between the start and the step.', 'The step reads the table that is being built.', 'From 10 no further number is made.'] },
    ],
  },

  db08: {
    motion: {
      title: 'What else do we know?', before: 'The closure',
      html: `<div class="kv-attrs"><span class="kv-t">ticket</span><span class="kv-d">day</span><span class="kv-c">customer</span><span class="kv-r">route</span><span class="kv-e">email</span><span class="kv-i">island</span></div><div class="kv-deps"><code class="kv-f1">ticket → day, customer, route</code><code class="kv-f2">customer → email</code><code class="kv-f3">route → island</code></div><div class="mv-out kv-out">{ticket}⁺ = ?</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .kv-attrs { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; } .kv-attrs span { padding: .45rem .3rem; border: 2px solid var(--line); border-radius: 99px; background: var(--panel); text-align: center; font-size: .9rem; opacity: .4; } .kv-deps { display: grid; gap: .35rem; justify-items: start; } .kv-deps code { padding: .25rem .5rem; } .kv-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'We know a ticket. What else do we know? The three rules stand below.', set: { '.kv-t': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)' }, text: { '.kv-out': '{ticket}' }, on: ['.kv-t'] },
        { say: 'Which left side do we have completely? The one of the first rule. So we add its right side.', set: { '.kv-d': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)', '.kv-c': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)', '.kv-r': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)' }, text: { '.kv-out': '{ticket, day, customer, route}' }, on: ['.kv-f1'] },
        { say: 'Now we know the customer as well, so the second rule helps, too.', set: { '.kv-e': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)' }, text: { '.kv-out': '{ticket, day, customer, route, email}' }, on: ['.kv-f2', '.kv-c'] },
        { say: 'And we know the route, so we know the island.', set: { '.kv-i': 'opacity:1;background:var(--accent-soft);border-color:var(--accent)' }, text: { '.kv-out': '{ticket, day, customer, route, email, island}' }, on: ['.kv-f3', '.kv-r'] },
        { say: 'Nothing new can come. The closure contains **all** attributes, so `ticket` is a key.', text: { '.kv-out': '{ticket}⁺ = everything: a key ✓' }, on: ['.kv-attrs'] },
        { say: 'If we begin with `customer` instead, only the email follows. That is not everything, so it is no key.', set: { '.kv-t': 'opacity:.4', '.kv-d': 'opacity:.4', '.kv-r': 'opacity:.4', '.kv-i': 'opacity:.4' }, text: { '.kv-out': '{customer}⁺ = {customer, email} ✗' }, on: ['.kv-c', '.kv-e'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'True or not?', task: 'A school: every student has one class, every class has one teacher. One teacher can have several classes. Which arrows are true?',
        groups: [['y', 'True'], ['n', 'Not true']],
        items: [
          ['student → class', 'y', 'One class per student.'],
          ['class → student', 'n', 'A class has many students.'],
          ['class → teacher', 'y', 'One teacher per class.'],
          ['teacher → class', 'n', 'A teacher can have several.'],
          ['student → teacher', 'y', 'By way of the class: transitivity.'],
          ['student, teacher → teacher', 'y', 'Trivial: it stands on the left already.'],
        ] },
      { kind: 'order', title: 'A minimal cover', task: 'In which order do you work?',
        items: [
          ['One attribute on every right side', 'First everything is cut into small pieces.'],
          ['Leave out what is not needed on the left sides', 'Then the left sides become short.'],
          ['Remove dependencies that follow from the others', 'Short left sides can make others superfluous, so this comes last.'],
        ] },
    ],
  },

  db09: {
    motion: {
      title: 'One fact, three rows', before: 'Three anomalies',
      html: `<table class="kw-t"><thead><tr><th>ticket</th><th>customer</th><th class="kw-h">email</th></tr></thead><tbody><tr class="kw-1"><td>1</td><td>Eleni</td><td class="kw-e1">eleni@old</td></tr><tr class="kw-2"><td>2</td><td>Nikos</td><td class="kw-e2">nikos@web</td></tr><tr class="kw-3"><td>3</td><td>Eleni</td><td class="kw-e3">eleni@old</td></tr></tbody></table><table class="kw-t kw-new"><thead><tr><th>customer</th><th>email</th></tr></thead><tbody><tr class="kw-n1"><td>Eleni</td><td class="kw-n1e">eleni@old</td></tr><tr class="kw-n2"><td>Nikos</td><td>nikos@web</td></tr></tbody></table><div class="mv-out kw-out">One table for everything</div>`,
      css: `& { width: min(20rem, 78vw); margin: 0 auto; display: grid; gap: .9rem; } .kw-t { width: 100%; margin: 0; border-collapse: collapse; font-size: .85rem; } .kw-t :is(th, td) { padding: .35rem .5rem; border: 1px solid var(--line); background: var(--panel); text-align: left; } .kw-new { opacity: 0; } .kw-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'Each ticket carries the email of its customer. Eleni has two tickets, so her address is stored twice.', on: ['.kw-1', '.kw-3'] },
        { say: 'Eleni has a new address. The clerk looks at ticket 3 and changes it there.', text: { '.kw-e3': 'eleni@new', '.kw-out': 'UPDATE … WHERE ticket = 3' }, on: ['.kw-e3'] },
        { say: 'Now the table contradicts itself. Which address is right? Nobody can tell. This is an **update anomaly**.', text: { '.kw-out': 'customer → email is broken ✗' }, on: ['.kw-e1', '.kw-e3'] },
        { say: 'If Nikos cancels ticket 2, we also lose his address. This is a **delete anomaly**.', set: { '.kw-2': 'opacity:.3' }, text: { '.kw-out': 'And where is nikos@web now?' }, on: ['.kw-2'] },
        { say: 'The cure: `customer → email` gets a table of its own, with the customer as its key.', set: { '.kw-2': 'opacity:1', '.kw-new': 'opacity:1', '.kw-h': 'opacity:.15', '.kw-e1': 'opacity:.15', '.kw-e2': 'opacity:.15', '.kw-e3': 'opacity:.15' }, text: { '.kw-out': 'Two tables, one fact each' }, on: ['.kw-new'] },
        { say: 'A new address is now one change in one row. A contradiction is impossible, because the key allows each customer only once.', text: { '.kw-n1e': 'eleni@new', '.kw-out': 'One fact in one place ✓' }, on: ['.kw-n1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which anomaly?', task: 'A list holds for each lesson: student, course, teacher and the room of the teacher.',
        groups: [['u', 'Update'], ['i', 'Insert'], ['d', 'Delete']],
        items: [
          ['A teacher moves to another room, and 40 rows must change', 'u', 'One fact in 40 places.'],
          ['A new teacher has no lessons yet and cannot be entered', 'i', 'The fact needs another fact.'],
          ['The last student leaves a course, and nobody knows any more who teaches it', 'd', 'One fact takes another one along.'],
          ['Two rows name different rooms for the same teacher', 'u', 'Somebody has changed only one of them.'],
        ] },
      { kind: 'sort', title: 'What breaks?', task: 'The key is {order, product}. Which normal form does each one break?',
        groups: [['1', 'First'], ['2', 'Second'], ['3', 'Third'], ['0', 'None']],
        items: [
          ['A cell holds “red, blue, green”', '1', 'A list in a cell.'],
          ['product → weight', '2', 'It depends on only a part of the key.'],
          ['order, product → amount', '0', 'It depends on the whole key.'],
          ['driver → phone, and the driver depends on the whole key', '3', 'A chain: key, driver, phone.'],
          ['order → day', '2', 'Again only a part of the key.'],
        ] },
    ],
  },

  db10: {
    motion: {
      title: 'Cut in the wrong place', before: 'A split can invent rows',
      html: `<table class="kx-t kx-old"><thead><tr><th>ticket</th><th>day</th><th>customer</th></tr></thead><tbody><tr class="kx-o1"><td>1</td><td>2 July</td><td>Eleni</td></tr><tr class="kx-o2"><td>2</td><td>2 July</td><td>Nikos</td></tr></tbody></table><div class="kx-two"><table class="kx-t kx-a"><thead><tr><th>ticket</th><th>day</th></tr></thead><tbody><tr><td>1</td><td>2 July</td></tr><tr><td>2</td><td>2 July</td></tr></tbody></table><table class="kx-t kx-b"><thead><tr><th>day</th><th>customer</th></tr></thead><tbody><tr><td>2 July</td><td>Eleni</td></tr><tr><td>2 July</td><td>Nikos</td></tr></tbody></table></div><table class="kx-t kx-j"><tbody><tr class="kx-j1"><td>1</td><td>2 July</td><td>Eleni</td></tr><tr class="kx-j2"><td>1</td><td>2 July</td><td>Nikos</td></tr><tr class="kx-j3"><td>2</td><td>2 July</td><td>Eleni</td></tr><tr class="kx-j4"><td>2</td><td>2 July</td><td>Nikos</td></tr></tbody></table>`,
      css: `& { width: min(21rem, 80vw); margin: 0 auto; display: grid; gap: .8rem; } .kx-t { width: 100%; margin: 0; border-collapse: collapse; font-size: .82rem; } .kx-t :is(th, td) { padding: .3rem .45rem; border: 1px solid var(--line); background: var(--panel); text-align: left; } .kx-two { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; } .kx-a, .kx-b, .kx-j, .kx-j1, .kx-j2, .kx-j3, .kx-j4 { opacity: 0; }`,
      steps: [
        { say: 'Two tickets on the same day. Ticket 1 belongs to Eleni, and ticket 2 to Nikos.', on: ['.kx-old'] },
        { say: 'Somebody cuts the table into two parts. What the parts have in common is the **day**.', set: { '.kx-a': 'opacity:1', '.kx-b': 'opacity:1' }, on: ['.kx-a', '.kx-b'] },
        { say: 'Every single value is still there. But can we get the old table back? We join at the day.', set: { '.kx-old': 'opacity:.35' }, on: ['.kx-two'] },
        { say: 'Ticket 1 is on 2 July. On 2 July there are Eleni **and** Nikos. So the join gives two rows.', set: { '.kx-j': 'opacity:1', '.kx-j1': 'opacity:1', '.kx-j2': 'opacity:1' }, on: ['.kx-j1', '.kx-j2'] },
        { say: 'The same happens with ticket 2. Now there are four rows.', set: { '.kx-j3': 'opacity:1', '.kx-j4': 'opacity:1' }, on: ['.kx-j3', '.kx-j4'] },
        { say: 'Two of them were never true. And from the parts alone, nobody can say which ones. **More rows, less knowledge.** The day is a key in neither of the parts.', set: { '.kx-old': 'opacity:1' }, on: ['.kx-j2', '.kx-j3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Lossless?', task: 'R(A, B, C) with the only dependency A → B. Is the split lossless?',
        groups: [['y', 'Lossless'], ['n', 'Not lossless']],
        items: [
          ['(A, B) and (A, C)', 'y', 'A is common, and it is the key of (A, B).'],
          ['(A, B) and (B, C)', 'n', 'B is common, and it determines nothing.'],
          ['(A, C) and (B, C)', 'n', 'C is common, and it determines nothing.'],
          ['(A, B, C) and (A, B)', 'y', 'One part is still the whole table.'],
          ['(A) and (B, C)', 'n', 'They have nothing in common, so the join pairs everything.'],
        ] },
      { kind: 'order', title: 'The synthesis', task: 'How do you build tables in 3NF from dependencies?',
        items: [
          ['Calculate a minimal cover', 'First remove everything that is said twice.'],
          ['Make one relation for each left side', 'Each arrow finds its place.'],
          ['Add a relation with a key, if no relation contains one', 'So that the parts hold together.'],
          ['Remove relations that lie inside others', 'At the end, tidy up.'],
        ] },
    ],
  },

  db11: {
    motion: {
      title: 'Two lists that multiply', before: 'Two lists in one table',
      html: `<div class="ky-two"><div class="ky-l"><b>speaks</b><span class="ky-g">Greek</span><span class="ky-e">English</span><span class="ky-f">French</span></div><div class="ky-l"><b>works on</b><span class="ky-n">Naxos</span><span class="ky-p">Paros</span></div></div><div class="ky-rows"><span class="ky-r1">Greek · Naxos</span><span class="ky-r2">Greek · Paros</span><span class="ky-r3">English · Naxos</span><span class="ky-r4">English · Paros</span><span class="ky-r5">French · Naxos</span><span class="ky-r6">French · Paros</span></div><div class="mv-out ky-out">What we know about Anna</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: 1rem; } .ky-two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .ky-l { display: grid; gap: .3rem; align-content: start; } .ky-l span, .ky-rows span { padding: .3rem .5rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); font-size: .88rem; } .ky-rows { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem; } .ky-rows span { opacity: 0; } .ky-f { opacity: 0; } .ky-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'Anna speaks two languages and works on two islands. These are four facts, and they have nothing to do with each other.', text: { '.ky-out': '2 + 2 = 4 facts' }, on: ['.ky-two'] },
        { say: 'In **one** table with the columns language and island, each language needs a row with each island.', set: { '.ky-r1': 'opacity:1', '.ky-r2': 'opacity:1' }, on: ['.ky-g', '.ky-n', '.ky-p'] },
        { say: 'So the table has 2 × 2 rows. Every language is written twice.', set: { '.ky-r3': 'opacity:1', '.ky-r4': 'opacity:1' }, text: { '.ky-out': '2 × 2 = 4 rows' }, on: ['.ky-r1', '.ky-r2', '.ky-r3', '.ky-r4'] },
        { say: 'Why must all four be there? If “English · Paros” was missing, it would look as if she spoke no English on Paros.', on: ['.ky-r4'] },
        { say: 'Anna learns French. That is **one** new fact.', set: { '.ky-f': 'opacity:1' }, text: { '.ky-out': '3 + 2 = 5 facts' }, on: ['.ky-f'] },
        { say: 'But the table needs **two** new rows. With ten islands it would need ten. Two small tables need only one.', set: { '.ky-r5': 'opacity:1', '.ky-r6': 'opacity:1' }, text: { '.ky-out': '3 × 2 = 6 rows' }, on: ['.ky-r5', '.ky-r6'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Repeat it, or not?', task: 'Is it right to store the value a second time?',
        groups: [['h', 'Yes, it is history'], ['r', 'No, it is redundancy'], ['d', 'Perhaps, after measuring']],
        items: [
          ['The price of a product, in the order from last year', 'h', 'It must stay, even if the product gets more expensive.'],
          ['The name of the customer, in each of their open orders', 'r', 'If the name changes, all of them must change.'],
          ['The number of likes, next to a post that a million people read', 'd', 'Counting each time could be too slow.'],
          ['The address to which a parcel was sent', 'h', 'It was sent there, whatever happens later.'],
          ['The region of an island, in each ferry', 'r', 'The island knows it.'],
          ['The sum of a day, in a report that is read every second', 'd', 'A copy for speed. Somebody must keep it right.'],
        ] },
      { kind: 'order', title: 'A query is too slow', task: 'What do you try, one after the other?',
        items: [
          ['Measure which query it is', 'Without numbers, you repair the wrong thing.'],
          ['Look at its plan, and add an index', 'This cannot contradict anything.'],
          ['Let the system keep a materialised view', 'A copy, but the system takes care of it.'],
          ['Store a copy yourself, with triggers', 'The last way, because now you must keep it right.'],
        ] },
    ],
  },

  db12: {
    motion: {
      title: 'What happens to a sentence', before: 'The way',
      html: `<div class="kz-c kz-1"><small>The client</small><b>“Nobody can sell the same seat twice.”</b></div><div class="kz-c kz-2"><small>Diagram</small><b class="kz-t2">…</b></div><div class="kz-c kz-3"><small>Dependency</small><b class="kz-t3">…</b></div><div class="kz-c kz-4"><small>Table</small><b class="kz-t4">…</b></div><div class="mv-out kz-out">A sentence</div>`,
      css: `& { width: min(24rem, 80vw); margin: 0 auto; display: grid; gap: .55rem; } .kz-c { display: grid; gap: .2rem; min-height: 3.9rem; padding: .5rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .kz-c b { font-size: .9rem; overflow-wrap: anywhere; } .kz-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'The owner of the cinema says one sentence. Watch what becomes of it on the way to the database.', on: ['.kz-1'] },
        { say: 'In the diagram, a ticket belongs to one showing and one seat.', text: { '.kz-t2': 'SHOWING 1 — N TICKET N — 1 SEAT' }, on: ['.kz-2'] },
        { say: 'The diagram does not say “not twice”. The dependency does: showing and seat together determine the ticket.', text: { '.kz-t3': 'showing, row, seat → ticket' }, on: ['.kz-3'] },
        { say: 'A left side that determines everything is a candidate key. In the table, this becomes one line.', text: { '.kz-t4': 'UNIQUE (showing_id, row_no, seat_no)' }, on: ['.kz-4'] },
        { say: 'Two clerks click at the same moment. The database lets one of them win.', text: { '.kz-out': 'UNIQUE constraint failed' }, on: ['.kz-out'] },
        { say: 'Do this with **every** sentence. If one does not arrive at the bottom, write it down.', on: ['.kz-1', '.kz-4'], text: { '.kz-out': 'A sentence that nobody can break ✓' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which step?', task: 'To which part of the work does it belong?',
        groups: [['r', 'Requirements'], ['c', 'Diagram'], ['l', 'Tables'], ['p', 'Indexes'], ['s', 'Rights']],
        items: [
          ['“How often do you need this list?”', 'r', 'A question to the client.'],
          ['TICKET is an entity and not a relationship', 'c', 'There are no tables yet.'],
          ['The N:M relationship gets two foreign keys', 'l', 'The recipe of chapter 121.'],
          ['Search by member, sorted by date', 'p', 'About speed.'],
          ['The website may read only the view', 's', 'Who may do what.'],
          ['“Can a ticket be returned?”', 'r', 'Again a question to the client.'],
        ] },
      { kind: 'gaps', title: 'Rights for a job', task: 'The bar may read the products and enter what is sold. Petra works there. Complete the SQL for PostgreSQL.', lang: 'sql',
        code: 'CREATE [[ROLE]] bar;\nGRANT [[SELECT]] ON products TO bar;\nGRANT [[INSERT]] ON sold TO bar;\nCREATE ROLE petra LOGIN;\nGRANT [[bar]] TO petra;',
        extra: ['ALL', 'REVOKE', 'products'],
        hints: ['A group for a job is one, and a person, too.', 'Reading.', 'Entering new rows.', 'Petra gets the job, and with it all its rights.'] },
    ],
  },

  db13: {
    motion: {
      title: 'The way to one row', before: 'The buffer pool',
      html: `<div class="la-q">I want row <b>(7, 2)</b></div><div class="la-box"><small>Memory: the buffer pool</small><div class="la-frames"><span class="la-f1">page 3</span><span class="la-f2">page 9 ✎</span><span class="la-f3">page 5</span></div></div><div class="la-box"><small>Disk</small><div class="la-disk"><span class="la-d3">3</span><span class="la-d5">5</span><span class="la-d7">7</span><span class="la-d9">9</span></div></div><div class="mv-out la-out">0 trips to the disk</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: .8rem; } .la-q { padding: .45rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .la-box { display: grid; gap: .4rem; padding: .6rem; border: 2px solid var(--line); border-radius: 12px; } .la-frames { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; } .la-disk { display: grid; grid-template-columns: repeat(4, 1fr); gap: .5rem; } .la-box span { padding: .45rem .2rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); text-align: center; font-size: .88rem; } .la-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'An index has told us the address of a row: page 7, slot 2.', on: ['.la-q'] },
        { say: 'First the database looks into memory. Page 7 is not there. That is a **miss**.', on: ['.la-frames'] },
        { say: 'All places are taken, so one page must go. Page 9 was not used for the longest time.', set: { '.la-f2': 'border-color:var(--warn)' }, on: ['.la-f2'] },
        { say: 'But page 9 is **dirty**: it was changed in memory. So it is written to the disk first.', text: { '.la-f2': 'page 9', '.la-out': '1 trip to the disk' }, on: ['.la-d9'] },
        { say: 'Now page 7 is read into the free place.', set: { '.la-f2': 'border-color:var(--accent);background:var(--accent-soft)' }, text: { '.la-f2': 'page 7', '.la-out': '2 trips to the disk' }, on: ['.la-d7', '.la-f2'] },
        { say: 'Slot 2 of this page says at which byte the row begins. This step needs no disk at all.', text: { '.la-out': 'Slot 2 → byte 74 → “Naxos, 07:25”' }, on: ['.la-f2'] },
        { say: 'The next query wants row (7, 5). Page 7 is still there: a **hit**. Nothing is read.', text: { '.la-q': 'I want row (7, 5)', '.la-out': 'Still 2 trips ✓' }, on: ['.la-q', '.la-f2'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'From fast to slow', task: 'Put them in order. The fastest one comes first.',
        items: [
          ['Read a number from memory', 'About 100 nanoseconds.'],
          ['Read a page from an SSD', 'About 100 microseconds, a thousand times more.'],
          ['Read a page from a hard disk', 'About 10 milliseconds. An arm must move.'],
          ['Read all 25,000 pages of a table, one by one, from an SSD', 'Some seconds.'],
        ] },
      { kind: 'sort', title: 'Who does it?', task: 'Which part is responsible?',
        groups: [['s', 'The slots of a page'], ['b', 'The buffer pool'], ['f', 'The map of free room']],
        items: [
          ['Finds the beginning of a row inside its page', 's', 'Each slot holds one byte position.'],
          ['Keeps pages that are used often', 'b', 'So they need not be read again.'],
          ['Knows which page has room for a new row', 'f', 'Without it, the database would have to look into every page.'],
          ['Lets a row move without changing its address', 's', 'The address is the number of the slot.'],
          ['Remembers which pages were changed and must be written', 'b', 'The dirty pages.'],
        ] },
    ],
  },

  db14: {
    motion: {
      title: 'A leaf is split', before: 'The B+ tree',
      html: `<div class="lb-root"><b>20</b><b class="lb-new">30</b><b>40</b></div><div class="lb-leaves"><div class="lb-l1"><b>10</b><b>15</b></div><div class="lb-l2"><b>20</b><b class="lb-n25">25</b><b class="lb-m30">30</b><b class="lb-m35">35</b></div><div class="lb-l3"><b>30</b><b>35</b></div><div class="lb-l4"><b>40</b><b>50</b></div></div><div class="mv-out lb-out">Insert 25</div>`,
      css: `& { width: min(24rem, 80vw); margin: 0 auto; display: grid; gap: 1.4rem; } .lb-root, .lb-leaves > div { display: flex; flex-wrap: wrap; justify-content: center; gap: .3rem; padding: .4rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .lb-root { justify-self: center; min-width: 6rem; } .lb-leaves { display: grid; grid-template-columns: repeat(4, 1fr); gap: .5rem; align-items: start; } .lb-leaves > div { flex-direction: column; align-items: center; } .lb-root b, .lb-leaves b { padding: .1rem .45rem; border-radius: 6px; font: 600 .95rem var(--mono); } .lb-new, .lb-n25, .lb-l3 { opacity: 0; } .lb-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'A leaf has room for 3 keys here. We want to insert 25. The search begins at the root.', on: ['.lb-root'] },
        { say: '25 is not smaller than 20, but smaller than 40. So it belongs into the second leaf.', on: ['.lb-l2'] },
        { say: 'The leaf had 20, 30 and 35. With 25, it has four keys. That is one too many.', set: { '.lb-n25': 'opacity:1;background:var(--accent-soft)', '.lb-l2': 'border-color:var(--warn)' }, text: { '.lb-out': '4 keys, and only 3 are allowed' }, on: ['.lb-l2'] },
        { say: 'So it is split in the middle. The larger half goes into a new leaf.', set: { '.lb-m30': 'opacity:0', '.lb-m35': 'opacity:0', '.lb-l2': 'border-color:var(--line)', '.lb-l3': 'opacity:1;border-color:var(--accent)' }, text: { '.lb-out': '20 25 | 30 35' }, on: ['.lb-l3'] },
        { say: 'Nobody knows the new leaf yet. A **copy** of its first key goes up as a signpost.', set: { '.lb-new': 'opacity:1;background:var(--accent-soft)' }, text: { '.lb-out': 'The root: 20 30 40' }, on: ['.lb-root'] },
        { say: 'The root has room, so we are ready. If it was full, it would be split as well, and the tree would grow at the **top**.', on: ['.lb-root'] },
        { say: 'All leaves are still on the same level. Every search needs two pages, as before.', text: { '.lb-out': 'Balanced ✓' }, on: ['.lb-leaves'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Tree or hash?', task: 'Which index can answer the question quickly?',
        groups: [['b', 'Both'], ['t', 'Only the tree'], ['n', 'Neither of them']],
        items: [
          ["`email = 'eleni@example.com'`", 'b', 'One exact key: both can do it.'],
          ['`price BETWEEN 20 AND 40`', 't', 'In the tree, the neighbours lie next to each other.'],
          ['`ORDER BY day LIMIT 5`', 't', 'The leaves are sorted. A hash has no order.'],
          ["`name LIKE '%os'`", 'n', 'We do not know the beginning, so we do not know where to begin.'],
          ['`MAX(price)`', 't', 'It is the last key on the right.'],
          ['`id = 7`', 'b', 'Exact again.'],
        ] },
      { kind: 'gaps', title: 'One index for one query', task: 'The query is `WHERE route_id = 7 AND day >= \'2027-07-01\'`, and it shows only `seats`. Complete the best index.', lang: 'sql',
        code: 'CREATE [[INDEX]] bookings_find\nON [[bookings]] ([[route_id]], [[day]], [[seats]]);',
        extra: ['TABLE', 'id'],
        hints: ['What do we create?', 'The table.', 'First the column with =.', 'Then the range.', 'At the end what is only read, so that the index covers the query.'] },
    ],
  },

  db15: {
    motion: {
      title: 'A hash join at work', before: 'Joining: three ideas',
      html: `<div class="lc-two"><div class="lc-t"><small>islands</small><span class="lc-a1">1 Naxos</span><span class="lc-a2">2 Paros</span><span class="lc-a3">3 Syros</span></div><div class="lc-h"><small>hash table</small><span class="lc-b0">0:</span><span class="lc-b1">1:</span></div><div class="lc-t"><small>routes</small><span class="lc-c1">→ 3, 08:00</span><span class="lc-c2">→ 1, 07:25</span><span class="lc-c3">→ 4, 09:10</span></div></div><div class="mv-out lc-out">…</div>`,
      css: `& { width: min(25rem, 82vw); margin: 0 auto; display: grid; gap: 1rem; } .lc-two { display: grid; grid-template-columns: 1fr 1.1fr 1.1fr; gap: .5rem; align-items: start; } .lc-t, .lc-h { display: grid; gap: .35rem; align-content: start; } .lc-two span { min-height: 2.1rem; box-sizing: border-box; padding: .35rem .45rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); font-size: .8rem; } .lc-h span { min-height: 4rem; } .lc-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'Which ferry goes to which island? The smaller table is read first. We put it into a table with two buckets: even numbers into 0, odd ones into 1.', on: ['.lc-h'] },
        { say: 'Naxos has the number 1, so it goes into bucket 1. Paros goes into bucket 0, and Syros into 1.', text: { '.lc-b0': '0: Paros', '.lc-b1': '1: Naxos, Syros' }, on: ['.lc-a1', '.lc-a2', '.lc-a3'] },
        { say: 'Building is done. Now we read the larger table, **only once**. The first ferry goes to island 3. That is bucket 1.', on: ['.lc-c1', '.lc-b1'] },
        { say: 'In the bucket we compare the real numbers: Naxos no, Syros yes. The first result!', text: { '.lc-out': '08:00 Syros' }, on: ['.lc-c1', '.lc-b1'] },
        { say: 'The next one: island 1, bucket 1, Naxos.', text: { '.lc-out': '08:00 Syros · 07:25 Naxos' }, on: ['.lc-c2', '.lc-b1'] },
        { say: 'Island 4 would be in bucket 0. There is only Paros, so this row has no partner.', on: ['.lc-c3', '.lc-b0'] },
        { say: 'Each table was read once. Two loops would have compared every ferry with every island.', text: { '.lc-out': '3 + 3 rows read, instead of 3 × 3 pairs ✓' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does the row wait?', task: 'Can the operator give its first row at once, or must it read everything first?',
        groups: [['p', 'At once'], ['w', 'Reads everything first']],
        items: [
          ['`WHERE price < 40`', 'p', 'It looks at one row at a time.'],
          ['`ORDER BY price`, without an index', 'w', 'The cheapest one could be the last.'],
          ['`COUNT(*)`', 'w', 'It cannot know the number before the end.'],
          ['`ORDER BY id`, in a table sorted by `id`', 'p', 'The rows come in this order anyway.'],
          ['`SELECT depart`', 'p', 'It only leaves columns out.'],
        ] },
      { kind: 'order', title: 'Sort a huge table', task: 'The table is much larger than memory. What happens, one after the other?',
        items: [
          ['Read as many pages as fit into memory', 'More is not possible at once.'],
          ['Sort them there, and write them as one sorted run', 'Repeat this until the whole table is read.'],
          ['Open many runs, with one page of each in memory', 'So we see the smallest row of each run.'],
          ['Always take the smallest of these rows', 'When a page is empty, the next one of this run is read.'],
          ['One sorted run is left', 'If there were too many runs, merging is repeated.'],
        ] },
    ],
  },

  db16: {
    motion: {
      title: 'The same result, less work', before: 'Rewriting with laws',
      html: `<div class="ld-n ld-top"><b class="ld-tt">σ island = Kea</b><i class="ld-r1">? rows</i></div><div class="ld-n ld-mid"><b>⨝</b><i class="ld-r2">? rows</i></div><div class="ld-pair"><div class="ld-n ld-left"><b class="ld-lt">tickets</b><i class="ld-r3">20,000 rows</i></div><div class="ld-n ld-right"><b>days</b><i>1,000 rows</i></div></div><div class="mv-out ld-out">Tickets of Kea, with their days</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: .9rem; } .ld-n { justify-self: center; display: grid; gap: .1rem; min-width: 8rem; padding: .45rem .7rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .ld-n i { font-style: normal; font-size: .85rem; color: var(--muted); } .ld-pair { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .ld-pair .ld-n { min-width: 0; width: 100%; box-sizing: border-box; } .ld-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'As written: first join all tickets with their days, then keep those for Kea. Read the tree from the bottom.', on: ['.ld-pair'] },
        { say: 'Each ticket has one day, so the join gives 20,000 rows.', text: { '.ld-r2': '20,000 rows' }, on: ['.ld-mid'] },
        { say: 'Then the selection throws 18,000 of them away. That work was for nothing.', text: { '.ld-r1': '2,000 rows', '.ld-out': 'Through the join: 20,000 rows' }, on: ['.ld-top'] },
        { say: 'A law of the algebra: the condition uses only the tickets. So it may go **down**, below the join.', text: { '.ld-tt': 'result', '.ld-lt': 'σ island = Kea (tickets)' }, set: { '.ld-left': 'border-color:var(--accent);background:var(--accent-soft)' }, on: ['.ld-left'] },
        { say: 'How many rows will it leave? There are 10 islands, so the optimizer **guesses** 20,000 / 10.', text: { '.ld-r3': '≈ 2,000 rows' }, on: ['.ld-left'] },
        { say: 'Now only 2,000 rows go through the join. The result is the same.', text: { '.ld-r2': '2,000 rows', '.ld-out': 'Through the join: 2,000 rows ✓' }, on: ['.ld-mid'] },
        { say: 'But the guess can be wrong. If 9 of 10 tickets are for Kea, it is 18,000. That is why databases collect statistics.', on: ['.ld-left'], text: { '.ld-r3': '≈ 2,000, or 18,000?' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Can the index help?', task: 'There is an index on `price`. Can the database use it to search?',
        groups: [['y', 'Yes'], ['n', 'No']],
        items: [
          ['`price = 30`', 'y', 'The column stands alone.'],
          ['`price + 5 = 35`', 'n', 'The index knows the prices, not the prices plus five.'],
          ['`price > 20 + 10`', 'y', 'The calculation is on the other side. It is done once.'],
          ['`abs(price) = 30`', 'n', 'A function hides the column.'],
          ['`price BETWEEN 10 AND 20`', 'y', 'A range is fine in a tree.'],
          ['`price * 2 < 40`', 'n', 'Write `price < 20` instead.'],
        ] },
      { kind: 'order', title: 'A slow query', task: 'What do you do, one after the other?',
        items: [
          ['Look at the plan', 'Do not guess what the database does.'],
          ['Compare the estimated rows with the real ones', 'Is the optimizer wrong, or is the question expensive?'],
          ['Collect new statistics', 'It costs nothing, and often helps.'],
          ['Write the condition better, or add an index', 'Now you know which one.'],
          ['Force a plan', 'Only if nothing else helps: tomorrow, the data will be different.'],
        ] },
    ],
  },

  db17: {
    motion: {
      title: 'How an update gets lost', before: 'Why not one after the other?',
      html: `<div class="le-top"><small>In the database</small><b class="le-db">10 seats</b></div><div class="le-two"><div class="le-a"><small>T1 sells 2</small><span class="le-a1">read</span><span class="le-a2">write</span></div><div class="le-b"><small>T2 sells 3</small><span class="le-b1">read</span><span class="le-b2">write</span></div></div><div class="mv-out le-out">10 − 2 − 3 = 5?</div>`,
      css: `& { width: min(22rem, 78vw); margin: 0 auto; display: grid; gap: .9rem; } .le-top { justify-self: center; display: grid; min-width: 9rem; padding: .5rem 1rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .le-two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .le-a, .le-b { display: grid; gap: .4rem; align-content: start; } .le-two span { padding: .45rem .6rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); font-size: .88rem; opacity: .4; } .le-b1 { margin-top: 1.4rem; } .le-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'Two people sell tickets at the same time. After that, 5 seats should be free.', on: ['.le-top'] },
        { say: 'T1 reads 10.', set: { '.le-a1': 'opacity:1' }, text: { '.le-a1': 'read: 10' }, on: ['.le-a1'] },
        { say: 'T2 reads as well, **before** T1 has written. It sees 10, too.', set: { '.le-b1': 'opacity:1' }, text: { '.le-b1': 'read: 10', '.le-out': 'r1(A) before w2(A): an arrow T1 → T2' }, on: ['.le-b1'] },
        { say: 'T1 calculates 10 − 2 and writes 8.', set: { '.le-a2': 'opacity:1' }, text: { '.le-a2': 'write: 8', '.le-db': '8 seats', '.le-out': 'r2(A) before w1(A): an arrow T2 → T1' }, on: ['.le-a2', '.le-top'] },
        { say: 'T2 knows nothing about it. It calculates 10 − 3 and writes 7.', set: { '.le-b2': 'opacity:1' }, text: { '.le-b2': 'write: 7', '.le-db': '7 seats' }, on: ['.le-b2', '.le-top'] },
        { say: 'The two seats of T1 are lost. The graph has a circle, and that is how one can see it.', text: { '.le-out': 'T1 → T2 → T1: not serialisable' }, on: ['.le-top'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which letter?', task: 'Which promise of ACID is it about?',
        groups: [['a', 'Atomicity'], ['c', 'Consistency'], ['i', 'Isolation'], ['d', 'Durability']],
        items: [
          ['The power fails between two changes, and none of them is there afterwards', 'a', 'All or nothing.'],
          ['The power fails a second after the commit, and everything is there', 'd', 'Committed is committed.'],
          ['The report does not see half of a transfer', 'i', 'Others do not disturb it.'],
          ['An account never gets below zero', 'c', 'A rule of the world, as a `CHECK`.'],
          ['After an error, `ROLLBACK` takes back the first three commands as well', 'a', 'Nothing remains.'],
        ] },
      { kind: 'sort', title: 'Conflict or not?', task: 'Does it matter which of the two comes first?',
        groups: [['y', 'Conflict'], ['n', 'No conflict']],
        items: [
          ['`r1(A)` and `w2(A)`', 'y', 'T1 sees the old value or the new one.'],
          ['`r1(A)` and `r2(A)`', 'n', 'Two reads never disturb each other.'],
          ['`w1(A)` and `w2(A)`', 'y', 'The last one wins.'],
          ['`w1(A)` and `w2(B)`', 'n', 'Different things.'],
          ['`w2(B)` and `r1(B)`', 'y', 'The same object, and one of them writes.'],
        ] },
    ],
  },

  db18: {
    motion: {
      title: 'Two people, two doors', before: 'Deadlock',
      html: `<div class="lf-row"><span class="lf-t1">T1<small class="lf-w1">A, then B</small></span><span class="lf-t2">T2<small class="lf-w2">B, then A</small></span></div><div class="lf-row"><span class="lf-a">A<small class="lf-ka">free</small></span><span class="lf-b">B<small class="lf-kb">free</small></span></div><div class="mv-out lf-out">Nobody waits</div>`,
      css: `& { width: min(20rem, 76vw); margin: 0 auto; display: grid; gap: 1.2rem; } .lf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; } .lf-row > span { display: grid; gap: .2rem; min-height: 3.6rem; box-sizing: border-box; padding: .5rem; border: 2px solid var(--line); background: var(--panel); text-align: center; font-weight: 700; } .lf-t1, .lf-t2 { border-radius: 99px; } .lf-a, .lf-b { border-radius: 10px; } .lf-row small { font-weight: 400; } .lf-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'T1 will need A and then B. T2 will need B and then A.', on: ['.lf-t1', '.lf-t2'] },
        { say: 'T1 locks A.', text: { '.lf-ka': '🔒 T1' }, set: { '.lf-a': 'border-color:var(--accent);background:var(--accent-soft)' }, on: ['.lf-a'] },
        { say: 'T2 locks B. So far, everything is fine.', text: { '.lf-kb': '🔒 T2' }, set: { '.lf-b': 'border-color:var(--accent);background:var(--accent-soft)' }, on: ['.lf-b'] },
        { say: 'Now T1 wants B, and has to wait for T2.', text: { '.lf-w1': 'waits for B', '.lf-out': 'T1 → T2' }, on: ['.lf-t1', '.lf-b'] },
        { say: 'And T2 wants A, and has to wait for T1. Nobody will ever give anything back.', text: { '.lf-w2': 'waits for A', '.lf-out': 'T1 → T2 → T1: a deadlock' }, on: ['.lf-t2', '.lf-a'] },
        { say: 'The database sees the circle and chooses a victim. T2 is rolled back, and B is free.', text: { '.lf-w2': 'rolled back', '.lf-kb': 'free', '.lf-out': 'T2 must begin again' }, set: { '.lf-b': 'border-color:var(--line);background:var(--panel)' }, on: ['.lf-t2'] },
        { say: 'T1 goes on. If both had begun with A, all this could not have happened.', text: { '.lf-w1': 'has both', '.lf-kb': '🔒 T1', '.lf-out': 'Always lock in the same order ✓' }, set: { '.lf-b': 'border-color:var(--accent);background:var(--accent-soft)' }, on: ['.lf-t1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Go or wait?', task: 'T1 holds the first lock. May T2 have the second one at the same time?',
        groups: [['g', 'Yes'], ['w', 'T2 must wait']],
        items: [
          ['T1: S on row 5. T2: S on row 5', 'g', 'Two readers.'],
          ['T1: S on row 5. T2: X on row 5', 'w', 'Nobody writes while somebody reads.'],
          ['T1: X on row 5. T2: X on row 6', 'g', 'Different rows.'],
          ['T1: X on row 5. T2: S on row 5', 'w', 'It would see something unfinished.'],
          ['T1: X on row 5. T2: S on the whole table', 'w', 'Row 5 is in the table. The intention lock says so.'],
        ] },
      { kind: 'order', title: 'After a deadlock', task: 'You are the victim. What does good code do?',
        items: [
          ['Catch the error', 'It is a normal event, not a disaster.'],
          ['`ROLLBACK`, if the database has not done it already', 'Now nothing of the old try is left.'],
          ['Wait for a short, random time', 'So that the two do not meet again at once.'],
          ['Begin the whole transaction again, with new reads', 'The old values may be wrong by now.'],
          ['After a few tries, tell the person', 'Never try forever.'],
        ] },
    ],
  },

  db19: {
    motion: {
      title: 'A report that reads the past', before: 'Versions instead of waiting',
      html: `<div class="lg-vs"><div class="lg-v1"><small>version 1 · T1</small><b>100 €</b></div><div class="lg-v2"><small class="lg-by">version 2 · T7</small><b>50 €</b></div></div><div class="lg-two"><div class="lg-r"><b>Report</b><span class="lg-rs">…</span></div><div class="lg-w"><b>T7</b><span class="lg-ws">…</span></div></div><div class="mv-out lg-out">One row: the account of Anna</div>`,
      css: `& { width: min(23rem, 80vw); margin: 0 auto; display: grid; gap: 1rem; } .lg-vs, .lg-two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .lg-vs > div, .lg-two > div { display: grid; gap: .2rem; padding: .55rem .7rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .lg-two span { min-height: 2.6rem; font-size: .88rem; } .lg-v2 { opacity: 0; } .lg-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'The report begins. It gets a snapshot: everything that is committed now.', text: { '.lg-rs': 'snapshot: version 1' }, on: ['.lg-r', '.lg-v1'] },
        { say: 'T7 changes the row. The old version is **not** overwritten. A new one is put next to it.', set: { '.lg-v2': 'opacity:1' }, text: { '.lg-ws': 'writes 50 €' }, on: ['.lg-w', '.lg-v2'] },
        { say: 'The report reads the row. Version 2 is not in its snapshot, so it sees 100. It does not wait.', text: { '.lg-rs': 'reads 100 €', '.lg-out': 'Nobody waits for anybody' }, on: ['.lg-r', '.lg-v1'] },
        { say: 'T7 commits.', text: { '.lg-ws': 'committed ✓' }, on: ['.lg-w'] },
        { say: 'The report reads the row again. It still sees 100, because its snapshot does not change.', text: { '.lg-rs': 'reads 100 € again', '.lg-out': 'The whole report fits together ✓' }, on: ['.lg-r', '.lg-v1'] },
        { say: 'Whoever begins now sees version 2.', text: { '.lg-out': 'A new snapshot sees 50 €' }, on: ['.lg-v2'] },
        { say: 'When the report is finished, nobody needs version 1 any more. Now it can be cleaned up.', set: { '.lg-v1': 'opacity:.35' }, text: { '.lg-rs': 'finished' }, on: ['.lg-v1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What went wrong?', task: 'Which anomaly is it?',
        groups: [['d', 'Dirty read'], ['n', 'Non-repeatable read'], ['p', 'Phantom'], ['l', 'Lost update'], ['w', 'Write skew']],
        items: [
          ['You see 0 €, but the transfer is rolled back a moment later', 'd', 'You have read something that never happened.'],
          ['First the price is 39, and a second later 45', 'n', 'The same row, two values.'],
          ['First there are 12 bookings, and a second later 13', 'p', 'A row has appeared.'],
          ['Two people save the same page of a wiki, and one text is gone', 'l', 'The second one has not seen the first one.'],
          ['Two people each book a different room, and together they use more money than there is', 'w', 'Each one had looked at the sum, and it was enough.'],
        ] },
      { kind: 'gaps', title: 'Somebody was faster', task: 'A form shows row 5 with version 7. Save it only if nobody has changed it in between.', lang: 'sql',
        code: 'UPDATE pages\n[[SET]] text = \'New text\', version = [[8]]\nWHERE id = 5 [[AND]] version = [[7]];',
        extra: ['OR', '5'],
        hints: ['The word before the new values.', 'After the change, the version is one higher.', 'Both must be true.', 'The version that the form has seen. If 0 rows are changed, somebody was faster.'] },
    ],
  },

  db20: {
    motion: {
      title: 'The notebook that survives', before: 'The log',
      html: `<div class="lh-mem"><small>Memory</small><div class="lh-pgs"><span class="lh-ma">A = 100</span><span class="lh-mb">B = 50</span></div></div><div class="lh-low"><div class="lh-log"><small>Log on the disk</small><span class="lh-l1">T1: A 100 → 70</span><span class="lh-l2">T1: B 50 → 80</span><span class="lh-l3">T1 commits</span></div><div class="lh-dsk"><small>Pages on the disk</small><span class="lh-da">A = 100</span><span class="lh-db">B = 50</span></div></div><div class="mv-out lh-out">T1 moves 30 € from A to B</div>`,
      css: `& { width: min(23rem, 80vw); margin: 0 auto; display: grid; gap: .8rem; } .lh-mem, .lh-log, .lh-dsk { display: grid; gap: .35rem; align-content: start; padding: .6rem; border: 2px solid var(--line); border-radius: 12px; } .lh-pgs { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; } .lh-low { display: grid; grid-template-columns: 1.3fr 1fr; gap: .7rem; } .lh-mem span, .lh-low span { padding: .35rem .5rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); font-size: .85rem; } .lh-log span { opacity: 0; } .lh-out { min-height: 3.2rem; }`,
      steps: [
        { say: 'T1 changes both pages in memory. On the disk, nothing has happened yet.', text: { '.lh-ma': 'A = 70', '.lh-mb': 'B = 80' }, on: ['.lh-mem'] },
        { say: 'T1 commits. Before the database says “done”, it writes the **log**: three short lines at the end of one file.', set: { '.lh-l1': 'opacity:1', '.lh-l2': 'opacity:1', '.lh-l3': 'opacity:1' }, text: { '.lh-out': '“Your transfer is done.”' }, on: ['.lh-log'] },
        { say: 'Some time later, page A is written. It was just its turn. B is still waiting.', text: { '.lh-da': 'A = 70' }, on: ['.lh-da'] },
        { say: 'Now the power fails. Memory is empty. On the disk, 30 € have disappeared!', text: { '.lh-ma': '–', '.lh-mb': '–', '.lh-out': '70 + 50 = 120, not 150' }, set: { '.lh-mem': 'opacity:.4', '.lh-out': 'border-color:var(--warn)' }, on: ['.lh-dsk'] },
        { say: 'At the next start, the database reads the log. A knows its change already. B does not.', set: { '.lh-out': 'border-color:var(--line)' }, text: { '.lh-out': 'Redo: B = 80' }, on: ['.lh-l2'] },
        { say: 'T1 has committed, so nothing is taken back. Everything is there.', text: { '.lh-db': 'B = 80', '.lh-out': '70 + 80 = 150 ✓' }, on: ['.lh-dsk'] },
        { say: 'And if the commit line was missing? Then the log knows the **old** values as well: A = 100, B = 50.', on: ['.lh-l1', '.lh-l2'], text: { '.lh-out': 'All or nothing ✓' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Again, back, or nothing?', task: 'The computer has crashed. What must recovery do with this change?',
        groups: [['r', 'Redo'], ['u', 'Undo'], ['n', 'Nothing']],
        items: [
          ['Committed, and the page was only in memory', 'r', 'The log has the new value.'],
          ['Not committed, and the page is on the disk', 'u', 'The log has the old value.'],
          ['Committed, and the page is on the disk', 'n', 'All is well.'],
          ['Not committed, and neither page nor log are on the disk', 'n', 'As if it had never happened.'],
        ] },
      { kind: 'order', title: 'A commit', task: 'The database works with write-ahead logging. What happens, one after the other?',
        items: [
          ['The page is changed in memory, and a log record is written in memory', 'Fast, and nothing is safe yet.'],
          ['`COMMIT`: a commit record is added to the log', 'It is the last word of the transaction.'],
          ['`fsync`: the log is really on the disk', 'Now it survives a power failure.'],
          ['The program gets the answer “committed”', 'Not a moment earlier.'],
          ['Some time later, the page is written to the disk', 'There is no hurry.'],
        ] },
    ],
  },
});
