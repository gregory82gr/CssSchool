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
});
