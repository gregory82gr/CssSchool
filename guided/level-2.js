/* Guided parts of the Level 2 chapters: one animation and one warm-up per chapter.
   The format is described at the top of level-1.js. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part D · More HTML ---------- */
  ch12: {
    motion: {
      title: 'A table grows, row by row', before: 'Cells that span',
      html: `<div class="cap">Ferries from Piraeus</div><div class="tb"><span class="c h x0">Island</span><span class="c h x1">Time</span><span class="c h x2">Price</span><span class="c r1 s1">Naxos</span><span class="c r1 v1">5 h</span><span class="c r1">€39</span><span class="c r2 s2">Paros</span><span class="c r2 v2">4 h</span><span class="c r2">€35</span></div><div class="mv-out ear">🔊 …</div>`,
      css: `.cap { text-align: center; font-weight: 700; margin-bottom: .5rem; opacity: 0; } .tb { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; max-width: 20rem; width: 100%; margin: 0 auto .9rem; }
        .c { padding: .5rem .3rem; text-align: center; border-radius: 6px; background: var(--panel); border: 1px solid var(--line); opacity: 0; } .ear { text-align: center; }`,
      lang: 'html', code: '<table>\n  <caption>Ferries from Piraeus</caption>\n  <tr>\n    <th scope="col">Island</th> …\n  </tr>\n  <tr>\n    <th scope="row">Naxos</th>\n    <td>5 h</td> …\n  </tr>\n</table>',
      steps: [
        { say: 'You write a table row by row. Each `tr` is one row, and each `td` in it is one cell with data.', lines: [6, 8, 9], set: { '.r1': 'opacity:1' }, on: ['.r1'], text: { '.ear': '🔊 “5 h”' } },
        { say: 'Another `tr` makes another row. But what does “5 h” mean? Nothing says so yet.', set: { '.r2': 'opacity:1' }, on: ['.r2'] },
        { say: 'The first row holds headings: `th` with `scope="col"` names the column below it.', lines: [3, 4, 5], set: { '.h': 'opacity:1;font-weight:700;background:var(--accent-soft)' }, on: ['.x1', '.v1', '.v2'], text: { '.ear': '🔊 “Time, 5 h”' } },
        { say: '`scope="row"` names the row. Now a screen reader can say what every cell means.', lines: [7], set: { '.s1': 'opacity:1;font-weight:700;background:var(--accent-soft)', '.s2': 'opacity:1;font-weight:700;background:var(--accent-soft)' }, on: ['.s1', '.v1'], text: { '.ear': '🔊 “Naxos, Time, 5 h”' } },
        { say: 'The `caption` is the title. It comes first inside the table, and tells everyone what the data is about.', lines: [2], set: { '.cap': 'opacity:1' }, on: ['.cap'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Table or not?', task: 'Would it fit naturally in a spreadsheet?',
        groups: [['yes', 'Use a table'], ['no', 'Not a table']],
        items: [
          ['A bus timetable', 'yes', 'Rows of buses, columns of stops.'],
          ['A menu beside the main text', 'no', 'That is layout. Use Flexbox or Grid.'],
          ['Prices of three rooms in four seasons', 'yes', 'Rooms and seasons make rows and columns.'],
          ['Three photos side by side', 'no', 'Putting things side by side is a job for CSS.'],
          ['Football results', 'yes', 'Data with the same columns for every match.'],
        ] },
      { kind: 'gaps', title: 'Name the parts', task: 'Complete the start of this price table.', lang: 'html',
        code: '<table>\n  <[[caption]]>Room prices</caption>\n  <tr>\n    <[[th]] scope="[[col]]">Room</th>\n    <th scope="col">Price</th>\n  </tr>\n  <tr>\n    <th scope="row">Double</th>\n    <[[td]]>€80</td>\n  </tr>\n</table>', extra: ['title', 'tr', 'row'],
        hints: ['The title of a table. Look at its closing tag.', 'This cell is a heading.', 'It is a heading for the cells below it.', 'This cell holds data.'] },
    ],
  },

  ch13: {
    motion: {
      title: 'A label, a box, and what is sent', before: 'Buttons',
      html: `<div class="mv-page fm"><span class="lb">Search</span><span class="fld"><span class="ty"></span></span><span class="go">Search</span><span class="fing">👆</span></div><div class="mv-out ad">/search</div>`,
      css: `.fm { position: relative; display: grid; gap: .5rem; max-width: 18rem; width: 100%; margin: 0 auto 1rem; justify-items: start; } .lb { font-weight: 600; padding: 0 .2rem; border-radius: 4px; }
        .fld { width: 100%; height: 2.6rem; border: 2px solid #8a8fa0; border-radius: 8px; padding: .4rem .6rem; } .go { background: #2746b8; color: #fff; padding: .45rem 1rem; border-radius: 8px; font-weight: 600; }
        .fing { position: absolute; left: 75%; top: 9rem; font-size: 1.5rem; opacity: 0; } .ad { font-family: var(--mono); text-align: center; }`,
      lang: 'html', code: '<form action="/search">\n  <label for="term">Search</label>\n  <input id="term" name="q">\n  <button>Search</button>\n</form>',
      steps: [
        { say: 'A form with a question, a box and a button. The label says `for="term"`, and the input has `id="term"`: the two are connected.', lines: [2, 3], on: ['.lb', '.fld'] },
        { say: 'Someone taps the **label**, not the box.', lines: [2], set: { '.fing': 'opacity:1;left:2.2rem;top:1.4rem' }, on: ['.lb'] },
        { say: 'Because they are connected, the cursor jumps into the box. The label makes the target bigger.', lines: [2, 3], text: { '.ty': '|' }, set: { '.fld': 'border-color:#2746b8' }, on: ['.fld'] },
        { say: 'The person types an answer.', set: { '.fing': 'opacity:0' }, text: { '.ty': 'naxos|' }, on: ['.fld'] },
        { say: 'The button sends the form. The answer travels with the **name** of the box: `q=naxos`.', lines: [1, 3, 4], text: { '.ad': '/search?q=naxos' }, on: ['.go', '.ad'] },
        { say: 'Without a `name`, the browser does not know what to call the answer, so it is not sent at all.', lines: [3], text: { '.ad': '/search?' }, on: ['.ad'] },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'Connect them', task: 'Complete the form, so that the label belongs to the box and the answer is sent.', lang: 'html',
        code: '<form action="/book">\n  <label [[for]]="email">Email</label>\n  <input [[id]]="email" type="email" [[name]]="email">\n  <[[button]]>Book now</button>\n</form>', extra: ['label', 'placeholder', 'div'],
        hints: ['The label points at its input with this attribute.', 'It has to match the value in the label.', 'Without it, the answer is not sent.', 'A real one works with the keyboard too.'] },
      { kind: 'sort', title: 'Good form or bad form?', task: 'Think of someone on a phone.',
        groups: [['good', 'Good'], ['bad', 'Bad']],
        items: [
          ['A placeholder instead of a label', 'bad', 'It disappears as soon as you type.'],
          ['Boxes as wide as the screen', 'good', 'Easy to see and to tap.'],
          ['A `div` that looks like a button', 'bad', 'The keyboard cannot reach it, and it sends nothing.'],
          ['Text of 12px in the inputs', 'bad', 'iPhones zoom in when the text is smaller than 16px.'],
          ['Buttons at least 44px tall', 'good', 'That is about the size of a fingertip.'],
        ] },
    ],
  },

  ch14: {
    motion: {
      title: 'The type chooses the keyboard', before: 'Choices',
      html: `<div class="hand"><div class="qs">Your name</div><div class="inp">|</div><div class="kb"><i class="k k1">q</i><i class="k k2">w</i><i class="k k3">e</i><i class="k k4">r</i><i class="k k5">t</i><i class="k k6">y</i><i class="k k7">123</i><i class="k k8">space</i><i class="k k9">return</i></div></div><div class="mv-out tp">type="text"</div>`,
      css: `.hand { width: 13rem; margin: 0 auto .9rem; padding: .9rem .7rem .7rem; background: #fff; color: #1b1f2a; border: .4rem solid #2b2f3a; border-radius: 1.3rem; } .qs { font-weight: 600; font-size: .9rem; }
        .inp { border: 2px solid #2746b8; border-radius: 8px; padding: .35rem .5rem; margin: .3rem 0 1.4rem; } .kb { display: grid; grid-template-columns: repeat(3, 1fr); gap: .3rem; padding: .4rem; margin: 0 -.3rem -.3rem; background: #d5d8e0; border-radius: .6rem; }
        .k { font-style: normal; text-align: center; background: #fff; border-radius: 6px; padding: .3rem 0; font-weight: 600; font-size: .9rem; } .tp { font-family: var(--mono); text-align: center; }`,
      steps: [
        { say: 'With `type="text"`, a phone opens the normal keyboard with letters. (Here we draw only nine keys.)', on: ['.tp'] },
        { say: 'With `type="email"`, the keys `@` and `.` are there from the start.', text: { '.qs': 'Your email', '.tp': 'type="email"', '.k8': '@', '.k9': '.' }, on: ['.tp', '.k8', '.k9'] },
        { say: 'With `type="tel"`, the phone shows a big number pad.', text: { '.qs': 'Your phone', '.tp': 'type="tel"', '.k1': '1', '.k2': '2', '.k3': '3', '.k4': '4', '.k5': '5', '.k6': '6', '.k7': '7', '.k8': '8', '.k9': '9' }, on: ['.tp', '.kb'] },
        { say: '`autocomplete="tel"` helps even more: the phone offers your own number, and one tap fills it in.', text: { '.inp': '69… (one tap)', '.tp': 'autocomplete="tel"' }, on: ['.tp', '.inp'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which field fits?', task: 'Choose the best field for each question.',
        groups: [['email', 'type="email"'], ['tel', 'type="tel"'], ['number', 'type="number"'], ['radio', 'Radio buttons'], ['area', '<textarea>']],
        items: [
          ['How many guests?', 'number', 'A quantity, with `min` and `max`.'],
          ['Where can we call you?', 'tel', 'A phone number is not a quantity.'],
          ['Single, double or family room?', 'radio', 'Exactly one of a few choices.'],
          ['Where do we send the ticket?', 'email', 'The keyboard gets an @ key.'],
          ['Anything else we should know?', 'area', 'Long text needs several lines.'],
        ] },
      { kind: 'gaps', title: 'Let the browser check', task: 'The email is needed, and between 1 and 8 guests can come.', lang: 'html',
        code: '<input type="[[email]]" name="email" [[required]]>\n<input type="number" name="guests" [[min]]="1" [[max]]="8">', extra: ['text', 'maxlength', 'checked'],
        hints: ['Which type checks for an @?', 'The field may not be empty.', 'The smallest number.', 'The largest number.'] },
    ],
  },

  ch15: {
    motion: {
      title: 'A video frame that fits every screen', before: '@playground',
      html: `<div class="mv-screen scr"><div class="tx">Our beach</div><div class="fr">▶</div><div class="tx">Open every day</div></div><div class="mv-out ru">width="560"</div>`,
      css: `.scr { width: 17.4rem; max-width: 100%; height: 13rem; margin: 0 auto .9rem; } .tx { font-size: .8rem; padding: .3rem .5rem; } .fr { width: 9.7rem; height: 5.5rem; background: #31405e; color: #fff; display: grid; place-items: center; font-size: 1.4rem; } .ru { font-family: var(--mono); text-align: center; }`,
      steps: [
        { say: 'You paste the code of a map or a video. It is `560` pixels wide, and on a desktop that is fine.', on: ['.fr'] },
        { say: 'On a phone the frame keeps its 560 pixels. It is wider than the screen, so part of it is cut off, and the page scrolls sideways.', set: { '.scr': 'width:6.4rem' }, on: ['.scr'] },
        { say: '`width: 100%` makes it fit. But the height is still fixed, so the shape is wrong.', set: { '.fr': 'width:100%' }, text: { '.ru': 'width: 100%' }, on: ['.ru'] },
        { say: '`aspect-ratio: 16 / 9` with `height: auto` gives it back the shape of a video.', set: { '.fr': 'height:3.4rem' }, text: { '.ru': 'aspect-ratio: 16 / 9' }, on: ['.ru', '.fr'] },
        { say: 'On a wide screen it grows again, and keeps the same shape. A `max-width` can stop it from getting too big.', set: { '.scr': 'width:13rem', '.fr': 'height:7.1rem' }, on: ['.fr'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Alt or caption?', task: 'The photo shows a small harbour. Where does each text belong?',
        groups: [['alt', 'alt'], ['cap', 'figcaption']],
        items: [
          ['Three fishing boats beside a stone wall', 'alt', 'It describes what the picture shows.'],
          ['Photo: Maria Pappa, 2025', 'cap', 'Everyone should see who took it.'],
          ['The harbour the morning after the storm', 'cap', 'It adds the story behind the picture.'],
          ['An old man mends a yellow net', 'alt', 'Useful for someone who cannot see the photo.'],
        ] },
      { kind: 'gaps', title: 'A complete video', task: 'Add the missing pieces of the player.', lang: 'html',
        code: '<video [[controls]] width="640" height="360"\n       [[poster]]="media/harbour.jpg">\n  <[[source]] src="media/harbour.mp4" type="video/mp4">\n  <track kind="[[captions]]" src="media/harbour.vtt" srclang="en">\n</video>', extra: ['autoplay', 'alt', 'img'],
        hints: ['Without it, there is no play button.', 'The picture before the video starts.', 'The element that names the file.', 'The text for people who cannot hear the sound.'] },
    ],
  },

  /* ---------- Part E · Who wins: the cascade ---------- */
  ch16: {
    motion: {
      title: 'Two rules, one button', before: 'Keep specificity low and flat',
      html: `<div class="duel"><div class="ru a"><b>#checkout button</b><span class="sa">? , ? , ?</span></div><div class="ru b"><b class="bs">.btn</b><span class="sb">? , ? , ?</span></div></div><div class="ask mv-out">Which colour wins?</div><div class="rbt">Pay now</div>`,
      css: `.duel { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; } .ru { display: grid; gap: .3rem; min-height: 5.4rem; align-content: center; justify-items: center; text-align: center; padding: .7rem .3rem; border-radius: 12px; background: var(--panel); border: 2px solid var(--line); font: .84rem var(--mono); } .ru span { font-size: 1.1rem; font-weight: 700; }
        .ask { margin: .8rem 0; text-align: center; } .rbt { justify-self: center; margin: 0 auto; width: max-content; padding: .55rem 1.4rem; border-radius: 8px; background: #e6e8ef; color: #1b1f2a; font-weight: 700; }`,
      lang: 'css', code: '#checkout button {\n  background: dimgray;\n}\n.btn {\n  background: green;\n}',
      steps: [
        { say: 'Both rules want to colour the same button. The browser asks up to three questions.', on: ['.rbt'] },
        { say: '**Question 1: is one of them `!important`?** No, so the browser goes on.', text: { '.ask': '1. Important? No.' }, on: ['.ask'] },
        { say: '**Question 2: which selector is more specific?** Count the ids, the classes and the elements.', text: { '.ask': '2. More specific?', '.sa': '1 , 0 , 1', '.sb': '0 , 1 , 0' }, on: ['.sa', '.sb'] },
        { say: 'Compare from the left. One id beats any number of classes, so the first rule wins, although the second comes later.', lines: [1, 2, 3], set: { '.rbt': 'background:dimgray;color:#fff', '.b': 'opacity:.45' }, text: { '.ask': '1 beats 0' }, on: ['.a'] },
        { say: 'Now imagine that the first selector is `.btn` too. The scores are the same: a tie.', set: { '.b': 'opacity:1' }, text: { '.a b': '.btn', '.sa': '0 , 1 , 0', '.ask': '2. A tie' }, on: ['.sa', '.sb'] },
        { say: '**Question 3: which one comes later?** The second rule, so the button is green. (Later in the course, `@layer` adds one more question before specificity.)', lines: [4, 5, 6], set: { '.rbt': 'background:green', '.a': 'opacity:.45' }, text: { '.ask': '3. Later? The second.' }, on: ['.b'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'From weak to strong', task: 'Tap the selectors from the lowest score to the highest.',
        items: [
          ['`p`', 'One element: (0, 0, 1).'],
          ['`ul li`', 'Two elements: (0, 0, 2).'],
          ['`.price`', 'One class beats any number of elements.'],
          ['`.card .price`', 'Two classes: (0, 2, 0).'],
          ['`#cart`', 'One id beats all of them.'],
        ] },
      { kind: 'sort', title: 'Which rule wins?', task: 'Both rules set the colour of the same element. The first is written first.',
        groups: [['one', 'The first'], ['two', 'The second']],
        items: [
          ['`.note` and then `p`', 'one', 'A class is more specific than an element.'],
          ['`.note` and then `.tip`', 'two', 'A tie, so the later one wins.'],
          ['`#top` and then `.menu .link`', 'one', 'One id beats two classes.'],
          ['`p` and then `.note`', 'two', 'The class wins, and it is later too.'],
        ] },
    ],
  },

  ch17: {
    motion: {
      title: 'A colour flows down the tree', before: 'Taking control: inherit, initial, unset',
      html: `<div class="n n1">body</div><div class="ln"></div><div class="n n2">article</div><div class="ln"></div><div class="rw"><div class="n n3">p</div><div class="n n4">li</div><div class="n n5">a</div></div>`,
      css: `.n { width: 5.6rem; margin: 0 auto; padding: .5rem 0; text-align: center; background: #fff; color: #1b1f2a; border: 2px solid var(--line); border-radius: 10px; font: 700 1rem var(--mono); } .n5 { color: #1a47d1; text-decoration: underline; } .ln { width: 2px; height: 1.1rem; margin: 0 auto; background: var(--muted); } .rw { display: flex; justify-content: center; gap: .5rem; } .rw .n { margin: 0; width: 5rem; }`,
      lang: 'css', code: 'body {\n  color: darkgreen;\n}\narticle {\n  border: 3px solid orange;\n}\na {\n  color: inherit;\n}',
      steps: [
        { say: 'A small page as a tree. Nobody has set a colour yet, only the browser: links are blue.', on: ['.n5'] },
        { say: 'You set a colour on `body`.', lines: [1, 2, 3], set: { '.n1': 'color:darkgreen' }, on: ['.n1'] },
        { say: '`article` has no colour of its own, so it takes the colour of its parent. The `p` and the `li` do the same.', set: { '.n2': 'color:darkgreen;transition-delay:.3s', '.n3': 'color:darkgreen;transition-delay:.7s', '.n4': 'color:darkgreen;transition-delay:.7s' }, on: ['.n2', '.n3', '.n4'] },
        { say: 'The link stays blue. The browser has a rule for `a`, and any rule beats an inherited value.', on: ['.n5'] },
        { say: 'A border is a **box** property, so it is not inherited. Only the article gets it.', lines: [4, 5, 6], set: { '.n2': 'border-color:orange' }, on: ['.n2'] },
        { say: 'With `color: inherit`, you tell the link to take the colour of its parent.', lines: [7, 8, 9], set: { '.n5': 'color:darkgreen' }, on: ['.n5'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Inherited or not?', task: 'Text properties are inherited. Box properties are not.',
        groups: [['yes', 'Inherited'], ['no', 'Not inherited']],
        items: [
          ['`color`', 'yes', 'The most common example.'],
          ['`padding`', 'no', 'It belongs to one box.'],
          ['`font-family`', 'yes', 'That is why one rule on `body` is enough.'],
          ['`border`', 'no', 'Imagine a border around every word.'],
          ['`line-height`', 'yes', 'It is about text.'],
          ['`background`', 'no', 'The children are see-through, so you see the parent’s.'],
        ] },
      { kind: 'gaps', title: 'Two useful rules', task: 'Links in the footer take the colour around them. Form fields take the font of the page. The border has the colour of the text.', lang: 'css',
        code: 'footer a {\n  color: [[inherit]];\n  border-bottom: 1px solid [[currentColor]];\n}\nbutton, input, select, textarea {\n  [[font]]: inherit;\n}', extra: ['initial', 'blue', 'color'],
        hints: ['Take the value of the parent.', 'The special colour that means “the text colour”.', 'One short property for the family, the size and the weight.'] },
    ],
  },

  ch18: {
    motion: {
      title: 'Which items does it choose?', before: 'Attribute selectors',
      html: `<div class="ruler mv-out">.menu li</div><div class="lst"><div class="t">ul.menu</div><div class="i a1">li · Home</div><div class="i a2">li · Islands<div class="in"><div class="t">ul</div><div class="i b1">li · Crete</div><div class="i b2">li · Rhodes</div></div></div><div class="i a3">li · Contact</div></div>`,
      css: `.ruler { font: 700 1.15rem var(--mono); text-align: center; margin-bottom: .8rem; } .lst { max-width: 17rem; width: 100%; margin: 0 auto; padding: .5rem; border: 2px dashed var(--muted); border-radius: 12px; font: .92rem var(--mono); display: grid; gap: .6rem; }
        .t { color: var(--muted); font-size: .82rem; } .i { padding: .4rem .6rem; border-radius: 8px; background: var(--panel); border: 1px solid var(--line); } .in { display: grid; gap: .6rem; margin-top: .4rem; padding: .4rem; border: 2px dashed var(--muted); border-radius: 10px; }`,
      steps: [
        { say: 'A menu with a smaller list inside one of its items. The **space** means “anywhere inside”: all five items are chosen.', on: ['.i'] },
        { say: '`>` means “direct child”. Crete and Rhodes are children of the inner list, so they are left out.', text: { '.ruler': '.menu > li' }, on: ['.a1', '.a2', '.a3'] },
        { say: 'Two lists deep: `ul ul li` finds only the items of the inner list.', text: { '.ruler': 'ul ul li' }, on: ['.b1', '.b2'] },
        { say: '`+` means “the next sibling”. An `li` right after another `li`: every item except the first of each list.', text: { '.ruler': 'li + li' }, on: ['.a2', '.a3', '.b2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Match the meaning', task: 'What does each selector say?',
        groups: [['desc', 'Anywhere inside'], ['child', 'Direct child'], ['next', 'Right after'], ['attr', 'By attribute']],
        items: [
          ['`nav a`', 'desc', 'Links at any depth inside the nav.'],
          ['`ul > li`', 'child', 'Only one level down.'],
          ['`h2 + p`', 'next', 'The paragraph that follows the heading.'],
          ['`a[href^="tel:"]`', 'attr', 'Links whose address starts with `tel:`.'],
          ['`input[type="email"]`', 'attr', 'An attribute with exactly this value.'],
        ] },
      { kind: 'gaps', title: 'Style without new classes', task: 'Complete the three selectors.', lang: 'css',
        code: '/* links to PDF files */\na[href[[$=]]".pdf"] { color: firebrick; }\n\n/* the first paragraph after each h2 */\nh2 [[+]] p { font-size: 1.2rem; }\n\n/* only the top level of the menu */\n.menu [[>]] li { font-weight: bold; }', extra: ['^=', '~', '#'],
        hints: ['The value ends with .pdf.', 'Right after, not anywhere later.', 'Direct children only.'] },
    ],
  },

  ch19: {
    motion: {
      title: 'Counting with nth-child', before: 'Logic: :not() and :is()',
      html: `<div class="ruler mv-out">li:first-child</div><div class="its"><b class="i i1">1</b><b class="i i2">2</b><b class="i i3">3</b><b class="i i4">4</b><b class="i i5">5</b><b class="i i6">6</b><b class="i i7">7</b><b class="i i8">8</b><b class="i i9">9</b></div>`,
      css: `.ruler { font: 700 1.05rem var(--mono); text-align: center; margin-bottom: 1rem; } .its { display: flex; flex-wrap: wrap; justify-content: center; gap: .8rem; max-width: 20rem; margin: 0 auto; } .i { width: 3rem; height: 3rem; display: grid; place-items: center; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); font-size: 1.1rem; }`,
      steps: [
        { say: 'Nine items with no classes. `:first-child` chooses the first one.', on: ['.i1'] },
        { say: '`:last-child` chooses the last one, however many there are.', text: { '.ruler': 'li:last-child' }, on: ['.i9'] },
        { say: '`:nth-child(even)` chooses every second item. This is how tables get striped rows.', text: { '.ruler': 'li:nth-child(even)' }, on: ['.i2', '.i4', '.i6', '.i8'] },
        { say: '`3n` counts in threes: 3, 6, 9.', text: { '.ruler': 'li:nth-child(3n)' }, on: ['.i3', '.i6', '.i9'] },
        { say: '`-n + 3` means “the first three”.', text: { '.ruler': 'li:nth-child(-n + 3)' }, on: ['.i1', '.i2', '.i3'] },
        { say: 'And `:not()` turns a choice around: every item except the last.', text: { '.ruler': 'li:not(:last-child)' }, on: ['.i1', '.i2', '.i3', '.i4', '.i5', '.i6', '.i7', '.i8'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'One colon or two?', task: 'A pseudo-class chooses a state or a place. A pseudo-element is a part of an element, or a small extra box.',
        groups: [['cls', 'Pseudo-class :'], ['el', 'Pseudo-element ::']],
        items: [
          ['The mouse is over it', 'cls', '`:hover` is a state.'],
          ['A small arrow after a link', 'el', '`::after` adds a small box.'],
          ['The first letter of a paragraph', 'el', '`::first-letter` is a part of the element.'],
          ['A ticked checkbox', 'cls', '`:checked` is a state.'],
          ['The last item of a list', 'cls', '`:last-child` is a place.'],
        ] },
      { kind: 'gaps', title: 'Kind to the keyboard', task: 'Show a clear ring for keyboard users, and a small arrow after links.', lang: 'css',
        code: 'a:[[focus-visible]] {\n  outline: 3px solid orange;\n}\na::[[after]] {\n  [[content]]: " →";\n}', extra: ['hover', 'before', 'text'],
        hints: ['The state for keyboard focus.', 'The arrow comes at the end.', 'Without this property the small box does not appear.'] },
    ],
  },

  /* ---------- Part F · Layout ---------- */
  ch20: {
    motion: {
      title: 'One link, three ways to take up space', before: 'Centring',
      html: `<div class="mv-page bx">Popular: <span class="z">Beaches</span> <span class="z">Hiking</span> <span class="z">Food</span> and more.</div><div class="mv-out ru">display: inline</div>`,
      css: `.bx { width: 100%; max-width: 21rem; min-height: 15rem; margin: 0 auto .9rem; line-height: 1.8; } .z { background: #cfe0ff; outline: 1px solid #2746b8; border-radius: 3px; } .ru { text-align: center; font-family: var(--mono); }`,
      steps: [
        { say: 'Links are **inline**: they flow in the text, like words.', on: ['.ru'] },
        { say: 'You give them `width: 5.5rem` and `height: 2.75rem`. Nothing happens: an inline box with text ignores both. (Images are different: they do take a size.)', set: { '.z': 'width:5.5rem;height:2.75rem' }, text: { '.ru': 'inline + width + height' }, on: ['.ru'] },
        { say: 'With `inline-block` they still sit in the line, but now they are real boxes with a size.', set: { '.z': 'display:inline-block;margin:.1rem 0;text-align:center;line-height:2.75rem' }, text: { '.ru': 'display: inline-block' }, on: ['.ru'] },
        { say: 'With `block`, each one starts on a new line. Without a width, it would fill the whole line.', set: { '.z': 'display:block' }, text: { '.ru': 'display: block' }, on: ['.ru'] },
        { say: 'With `none`, they are gone, and no space is left for them.', set: { '.z': 'display:none' }, text: { '.ru': 'display: none' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'How do I centre it?', task: 'It depends on what you centre.',
        groups: [['text', 'text-align: center'], ['auto', 'max-width + margin-inline: auto'], ['grid', 'grid + place-items: center']],
        items: [
          ['The words of a heading', 'text', 'Set it on the box that holds the text.'],
          ['A narrow card in the middle of the page', 'auto', 'The free space is shared left and right.'],
          ['One icon in the exact middle of a square', 'grid', 'Both directions, set on the parent.'],
          ['Links inside a paragraph', 'text', 'Inline things follow `text-align`.'],
        ] },
      { kind: 'gaps', title: 'Stop the sideways scroll', task: 'Let the wide code scroll inside its own box, and make the link a box you can size.', lang: 'css',
        code: 'pre {\n  [[overflow-x]]: [[auto]];\n}\n.button-link {\n  display: [[inline-block]];\n  min-height: 44px;\n}', extra: ['overflow-y', 'visible', 'inline'],
        hints: ['Only the sideways direction.', 'A scrollbar only when it is needed.', 'It stays in the line, but it has a real size.'] },
    ],
  },

  ch21: {
    motion: {
      title: 'The badge that flew away', before: 'Sticky and fixed',
      html: `<div class="mv-page wd"><div class="tl">My page</div><div class="cd"><b>Sunset cruise</b><span>Two hours at sea</span><i class="bg">New</i></div></div>`,
      css: `.wd { position: relative; width: 100%; max-width: 21rem; height: 13rem; margin: 0 auto; } .tl { font-size: .85rem; color: #50525d; } .cd { margin: 2.2rem 1rem 0; padding: 1rem; height: 6.5rem; border: 2px solid #b8bfd0; border-radius: 10px; display: grid; gap: .1rem; align-content: start; }
        .bg { position: absolute; width: 3.1rem; text-align: center; font: 700 .85rem var(--font); background: #c62828; color: #fff; border-radius: 99px; padding: .1rem 0; top: 8.7rem; right: calc(100% - 6.2rem); }`,
      lang: 'css', code: '.card {\n  position: relative;\n}\n.badge {\n  position: absolute;\n  top: 0.5rem;\n  right: 0.5rem;\n}',
      steps: [
        { say: 'A card with a badge. In the normal flow, the badge comes after the text.', on: ['.bg'] },
        { say: '`position: absolute` with `top` and `right`: the badge leaves the flow and flies to the corner of… the **page**.', lines: [5, 6, 7], set: { '.bg': 'top:.5rem;right:.5rem' }, on: ['.bg', '.wd'] },
        { say: 'Why? It looks for the nearest **positioned** ancestor. There is none, so it is placed from the first screen of the page (the **initial containing block**).', lines: [5], on: ['.wd'] },
        { say: '`position: relative` on the card does not move the card. It makes it the anchor.', lines: [2], on: ['.cd'] },
        { say: 'Now `top` and `right` are measured from the corner of the card. Remember the pair: relative on the parent, absolute on the child.', lines: [2, 5], set: { '.bg': 'top:5rem;right:2.4rem' }, on: ['.bg', '.cd'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which position?', task: 'Choose the value for each job.',
        groups: [['rel', 'relative'], ['abs', 'absolute'], ['sticky', 'sticky'], ['fixed', 'fixed']],
        items: [
          ['The card that a badge is placed in', 'rel', 'It is the anchor, and it does not move.'],
          ['The badge in the corner of the card', 'abs', 'Placed from the nearest positioned ancestor.'],
          ['A header that stops at the top when you scroll', 'sticky', 'It keeps its place in the flow.'],
          ['A “Book now” bar always at the bottom of the screen', 'fixed', 'Leave room for it with padding on the body.'],
        ] },
      { kind: 'gaps', title: 'The badge pattern', task: 'Put the badge in the top right corner of the card, above the photo.', lang: 'css',
        code: '.card {\n  position: [[relative]];\n}\n.badge {\n  position: [[absolute]];\n  [[top]]: 0.5rem;\n  right: 0.5rem;\n  [[z-index]]: 1;\n}', extra: ['static', 'fixed', 'bottom'],
        hints: ['The parent is the anchor.', 'The child leaves the flow.', 'The distance from the upper edge.', 'Which property decides who is in front?'] },
    ],
  },

  ch22: {
    motion: {
      title: 'Along the way, and across it', before: 'Three patterns you will use every day',
      html: `<div class="fx"><b class="i a">A</b><b class="i b">B</b><b class="i c">C</b></div><div class="mv-out ru">no flexbox</div>`,
      css: `.fx { height: 11rem; border: 2px dashed var(--muted); border-radius: 12px; margin-bottom: .9rem; background: var(--panel); } .i { display: grid; place-items: center; width: 3.2rem; height: 3rem; border-radius: 8px; color: #fff; font-size: 1.1rem; } .a { background: #2746b8; } .b { background: #1e6b3a; } .c { background: #b3401a; } .ru { text-align: center; font-family: var(--mono); font-size: .92rem; }`,
      steps: [
        { say: 'Three boxes in a parent. Without Flexbox, they stack.', on: ['.fx'] },
        { say: '`display: flex` on the **parent** puts its children in a row.', set: { '.fx': 'display:flex' }, text: { '.ru': 'display: flex' }, on: ['.ru'] },
        { say: '`justify-content` works along the row. `space-between` pushes the first and the last to the edges.', set: { '.fx': 'justify-content:space-between' }, text: { '.ru': 'justify-content: space-between' }, on: ['.ru'] },
        { say: '`align-items` works across it. `center` puts them in the middle, up and down.', set: { '.fx': 'align-items:center' }, text: { '.ru': 'align-items: center' }, on: ['.ru'] },
        { say: 'Two times `center`, and a `gap`: everything sits in the exact middle.', set: { '.fx': 'justify-content:center;gap:1rem' }, text: { '.ru': 'justify-content: center; gap' }, on: ['.ru'] },
        { say: 'With `flex-direction: column` the way itself turns. Now `justify-content` works from top to bottom.', set: { '.fx': 'flex-direction:column;gap:.4rem' }, text: { '.ru': 'flex-direction: column' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Justify or align?', task: 'The items are in a **row**. Which property does the job?',
        groups: [['just', 'justify-content'], ['align', 'align-items'], ['gap', 'gap']],
        items: [
          ['Logo at the left, menu at the right', 'just', 'Left and right is along the row.'],
          ['The logo and the links in the middle of the bar’s height', 'align', 'Up and down is across the row.'],
          ['1rem between the buttons', 'gap', 'Space between items, not around them.'],
          ['All the buttons at the right end', 'just', 'With `flex-end`.'],
          ['All the cards equally tall', 'align', '`stretch` is the default.'],
        ] },
      { kind: 'gaps', title: 'A site header', task: 'A column on a phone, a row on wide screens, with the logo left and the menu right.', lang: 'css',
        code: '.site-header {\n  display: [[flex]];\n  flex-direction: [[column]];\n  gap: 1rem;\n}\n@media (min-width: 768px) {\n  .site-header {\n    flex-direction: [[row]];\n    justify-content: [[space-between]];\n    align-items: center;\n  }\n}', extra: ['block', 'center', 'wrap'],
        hints: ['What turns children into flex items?', 'Mobile first: one under the other.', 'Side by side.', 'Push them to the two ends.'] },
    ],
  },

  ch23: {
    motion: {
      title: 'Cards that wrap by themselves', before: 'Small but handy',
      html: `<div class="mv-screen scr"><b class="i">1</b><b class="i">2</b><b class="i">3</b><b class="i last">4</b></div><div class="mv-out ru">flex: 0 0 auto</div>`,
      css: `.scr { display: flex; align-content: start; gap: .4rem; padding: .5rem; width: 17.6rem; max-width: 100%; height: 13rem; margin: 0 auto .9rem; } .i { flex: 0 0 5rem; height: 2.4rem; display: grid; place-items: center; border-radius: 6px; background: #2746b8; color: #fff; } .ru { text-align: center; font-family: var(--mono); }`,
      steps: [
        { say: 'Four cards, each 5rem wide, that may not shrink. They do not fit, so the last one is cut off.', text: { '.ru': 'flex: 0 0 5rem' }, on: ['.last'] },
        { say: '`flex-wrap: wrap` lets a card that does not fit move to a new line.', set: { '.scr': 'flex-wrap:wrap' }, text: { '.ru': 'flex-wrap: wrap' }, on: ['.last'] },
        { say: 'With `flex-grow: 1`, the cards share the free space on their line. There are no holes.', set: { '.i': 'flex-grow:1' }, text: { '.ru': 'flex: 1 1 5rem' }, on: ['.ru'] },
        { say: 'On a narrower screen, only two fit on a line.', set: { '.scr': 'width:12.2rem' }, on: ['.scr'] },
        { say: 'On a phone, one. There is no media query: the size of the cards decides.', set: { '.scr': 'width:8rem' }, on: ['.scr'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Read the shorthand', task: '`flex` has three numbers: grow, shrink, basis. What does each value do?',
        groups: [['share', 'Shares the space equally'], ['keep', 'Keeps its natural size'], ['wrap', 'Starts at a size, then grows']],
        items: [
          ['`flex: 1`', 'share', 'Grow and shrink from zero.'],
          ['`flex: none`', 'keep', 'Never grows, never shrinks.'],
          ['`flex: 1 1 15rem`', 'wrap', 'Good for cards that wrap.'],
          ['A search button that must not get squashed', 'keep', '`flex: none` protects it.'],
          ['Three columns of the same width', 'share', '`flex: 1` on each one.'],
        ] },
      { kind: 'gaps', title: 'Responsive with no media query', task: 'Cards of about 15rem that share the rest of the line. A long word may not break the row.', lang: 'css',
        code: '.cards {\n  display: flex;\n  flex-wrap: [[wrap]];\n  gap: 1rem;\n}\n.cards > * {\n  flex: [[1 1 15rem]];\n  [[min-width]]: 0;\n}', extra: ['nowrap', 'none', 'max-width'],
        hints: ['Allow new lines.', 'Grow, shrink, and the size to start from.', 'Items do not shrink below their content, unless this is 0.'] },
    ],
  },

  ch24: {
    motion: {
      title: 'Draw the columns, and the cells fill up', before: 'Grid on a phone',
      html: `<div class="gr"><b class="i one">1</b><b class="i">2</b><b class="i">3</b><b class="i">4</b><b class="i">5</b><b class="i">6</b></div><div class="mv-out ru">1fr</div>`,
      css: `.gr { display: grid; grid-template-columns: 1fr 0fr 0fr; gap: .5rem; height: 13.5rem; align-content: start; margin-bottom: .9rem; } .i { min-width: 0; height: 2rem; display: grid; place-items: center; border-radius: 6px; background: #2746b8; color: #fff; } .ru { text-align: center; font-family: var(--mono); font-size: .92rem; }`,
      steps: [
        { say: 'Six boxes in a grid with one column. This is how it should look on a phone.', set: { '.gr': 'grid-template-columns:1fr;gap:.25rem' }, text: { '.ru': 'grid-template-columns: 1fr' }, on: ['.ru'] },
        { say: 'Two columns: `1fr 1fr`. The boxes fill the cells from left to right, and new rows appear by themselves.', set: { '.gr': 'grid-template-columns:1fr 1fr;gap:.5rem' }, text: { '.ru': '1fr 1fr' }, on: ['.ru'] },
        { say: 'Three equal columns. `repeat(3, 1fr)` is the short way to write it.', set: { '.gr': 'grid-template-columns:1fr 1fr 1fr' }, text: { '.ru': 'repeat(3, 1fr)' }, on: ['.ru'] },
        { say: '`fr` is a share of the free space. With `2fr 1fr 1fr`, the first column gets two shares of four.', set: { '.gr': 'grid-template-columns:2fr 1fr 1fr' }, text: { '.ru': '2fr 1fr 1fr' }, on: ['.ru'] },
        { say: 'One item can cover two columns with `grid-column: span 2`. The others move along to make room.', set: { '.gr': 'grid-template-columns:1fr 1fr 1fr', '.one': 'grid-column:span 2' }, text: { '.ru': 'grid-column: span 2' }, on: ['.one'] },
        { say: 'And `1 / -1` goes from the first line to the last: the whole row.', set: { '.one': 'grid-column:1 / -1' }, text: { '.ru': 'grid-column: 1 / -1' }, on: ['.one'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What do you get?', task: 'Read each `grid-template-columns`.',
        groups: [['eq', 'Equal columns'], ['side', 'A fixed column and a flexible one'], ['uneq', 'Shares of different size'], ['one', 'One column']],
        items: [
          ['`repeat(4, 1fr)`', 'eq', 'Four times the same share.'],
          ['`15rem 1fr`', 'side', 'The second takes everything that is left.'],
          ['`2fr 1fr`', 'uneq', 'Two thirds and one third.'],
          ['`1fr`', 'one', 'The best start for a phone.'],
          ['`1fr 1fr`', 'eq', 'Two halves of the free space.'],
        ] },
      { kind: 'gaps', title: 'A photo grid', task: 'One column on a phone, three on wide screens. The first photo covers the whole row.', lang: 'css',
        code: '.photos {\n  display: [[grid]];\n  gap: 1rem;\n}\n@media (min-width: 768px) {\n  .photos {\n    grid-template-columns: [[repeat(3, 1fr)]];\n  }\n  .photos img:first-child {\n    [[grid-column]]: 1 / [[-1]];\n  }\n}', extra: ['33% 33% 33%', 'grid-row', '2'],
        hints: ['Two directions at once.', 'Percent columns plus a gap would be too wide.', 'Across the columns.', 'Counted from the end: the last of the column lines you defined.'] },
    ],
  },

  ch25: {
    motion: {
      title: 'Redraw the page with words', before: 'auto-fit and minmax: grids that need no media query',
      html: `<div class="mv-screen scr"><b class="i h">header</b><b class="i n">nav</b><b class="i m">main</b><b class="i f">footer</b></div><div class="mv-out ru dr">"header"
"nav"
"main"
"footer"</div>`,
      css: `.scr { width: 8rem; height: 13rem; margin: 0 auto .9rem; padding: .4rem; display: grid; gap: .35rem; grid-template-rows: 2rem 2rem 1fr 2rem; } .i { display: grid; place-items: center; border-radius: 6px; color: #fff; font: 700 .85rem var(--mono); min-width: 0; } .h { background: #2746b8; } .n { background: #7a3d9c; } .m { background: #1e6b3a; } .f { background: #a04a10; }
        .dr { white-space: pre; font-family: var(--mono); width: max-content; max-width: 100%; margin: 0 auto; min-height: 7.4rem; }`,
      steps: [
        { say: 'On a phone, the four parts are in one column. Each string is a row, and each word is a cell.', on: ['.ru'] },
        { say: 'On a wider screen you draw two columns. `header` is written twice, so it covers both.', set: { '.scr': 'width:16.5rem;grid-template-columns:1fr 2.4fr;grid-template-rows:2rem 1fr 2rem;grid-template-areas:"h h" "n m" "f f"', '.h': 'grid-area:h', '.n': 'grid-area:n', '.m': 'grid-area:m', '.f': 'grid-area:f' }, text: { '.dr': '"header header"\n"nav    main"\n"footer footer"' }, on: ['.h'] },
        { say: 'The words show the picture: `nav` stands to the left of `main`, and `footer` lies under both.', on: ['.n', '.m'] },
        { say: 'Want the menu on the right? Swap two words. The HTML stays the same.', set: { '.scr': 'grid-template-columns:2.4fr 1fr;grid-template-areas:"h h" "m n" "f f"' }, text: { '.dr': '"header header"\n"main   nav"\n"footer footer"' }, on: ['.ru', '.n'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Flexbox or Grid?', task: 'Which one is the natural choice?',
        groups: [['flex', 'Flexbox'], ['grid', 'Grid']],
        items: [
          ['A row of tags', 'flex', 'One direction, and each tag has its own size.'],
          ['A photo gallery', 'grid', 'Rows and columns that line up.'],
          ['The areas of a whole page', 'grid', 'Named areas draw it.'],
          ['An icon beside a word', 'flex', 'A few things in one line.'],
          ['A product list with equal columns', 'grid', 'The layout decides the sizes.'],
        ] },
      { kind: 'gaps', title: 'The most useful line', task: 'As many columns as fit, each at least 14rem, and at most an equal share.', lang: 'css',
        code: '.cards {\n  display: grid;\n  gap: 1rem;\n  grid-template-columns:\n    repeat([[auto-fit]], [[minmax]]([[14rem]], [[1fr]]));\n}', extra: ['3', 'clamp', '14px'],
        hints: ['As many as fit, instead of a number.', 'The function with a minimum and a maximum.', 'The minimum.', 'The maximum: an equal share.'] },
    ],
  },

  /* ---------- Part G · Responsive design in depth ---------- */
  ch26: {
    motion: {
      title: 'Start small, then add', before: 'CSS pixels and device pixels',
      html: `<div class="mv-screen scr"><b class="i t">☰ Tours</b><b class="i">1</b><b class="i">2</b><b class="i">3</b></div><div class="mv-out ru">Phone · no media query</div>`,
      css: `.scr { display: grid; grid-template-columns: 1fr; gap: .4rem; padding: .5rem; width: 7rem; height: 13rem; align-content: start; margin: 0 auto .9rem; } .i { min-height: 2.6rem; display: grid; place-items: center; border-radius: 6px; background: #2746b8; color: #fff; } .t { grid-column: 1 / -1; background: #31405e; min-height: 1.9rem; font-size: .85rem; } .ru { text-align: center; }`,
      lang: 'css', code: '.cards {\n  display: grid;\n  gap: 1rem;\n}\n@media (min-width: 600px) {\n  .cards {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n@media (min-width: 900px) {\n  .cards {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}',
      steps: [
        { say: '**Mobile first.** The first rules are for the phone: one column. There is nothing to undo later.', lines: [1, 2, 3, 4], on: ['.ru'] },
        { say: 'The screen gets wider. From 600 pixels there is room for two columns, so one media query **adds** them.', lines: [5, 6, 7], set: { '.scr': 'width:11.5rem;grid-template-columns:1fr 1fr' }, text: { '.ru': 'Tablet · from 600px' }, on: ['.scr'] },
        { say: 'From 900 pixels, three columns fit.', lines: [10, 11, 12], set: { '.scr': 'width:17rem;max-width:100%;grid-template-columns:1fr 1fr 1fr' }, text: { '.ru': 'Desktop · from 900px' }, on: ['.scr'] },
        { say: 'The desktop uses all three rules, the phone only the first one. It is one page, with one HTML file.', set: { '.scr': 'width:7rem;grid-template-columns:1fr' }, lines: [1, 2, 3, 4], text: { '.ru': 'Phone · the same page' }, on: ['.scr'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Mobile first or not?', task: 'Mobile first writes the simple phone layout first, and adds to it.',
        groups: [['yes', 'Mobile first'], ['no', 'Desktop first']],
        items: [
          ['`@media (min-width: 768px)` adds a second column', 'yes', '“From this width up, add…”'],
          ['`@media (max-width: 600px)` takes away the sidebar', 'no', '“Below this width, undo…”'],
          ['The CSS outside every media query is for phones', 'yes', 'The simplest layout is the default.'],
          ['You draw three columns, then squeeze them into a phone', 'no', 'This leads to a lot of overriding.'],
        ] },
      { kind: 'order', title: 'Test like a professional', task: 'A good order for testing a page.',
        items: [
          ['Open the page at 320px', 'Start with the hardest, smallest case.'],
          ['Drag slowly to 1440px and watch', 'Do not jump: look at every width between.'],
          ['Zoom the text to 200%', 'The widths are fine. What about people who need bigger text?'],
          ['Try it on a real phone', 'Last, use your own thumb.'],
        ] },
    ],
  },

  ch27: {
    motion: {
      title: 'clamp() keeps a value between two limits', before: 'The wrapper',
      html: `<div class="mv-screen scr"><div class="crd">Spring offer</div></div><div class="tr"><i class="lim l1">1rem</i><i class="lim l2">3rem</i><span class="dot"></span></div><div class="mv-out ru">5vw = 1rem</div>`,
      css: `.scr { width: 6rem; height: 7.5rem; margin: 0 auto 1.1rem; } .crd { margin: .4rem; padding: .5rem; background: #cfe0ff; font-size: .78rem; font-weight: 700; border-radius: 6px; } .tr { position: relative; height: 2rem; width: 16rem; max-width: 100%; margin: 0 auto .7rem; border-top: 4px solid var(--muted); }
        .lim { position: absolute; top: .3rem; font: 700 .82rem var(--mono); } .l1 { left: 25%; translate: -50% 0; } .l2 { left: 75%; translate: -50% 0; } .dot { position: absolute; top: -.75rem; left: 25%; translate: -50% 0; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: var(--accent); } .ru { text-align: center; font-family: var(--mono); }`,
      lang: 'css', code: '.card {\n  /* at least, ideal, at most */\n  padding: clamp(1rem, 5vw, 3rem);\n}',
      steps: [
        { say: 'On a 280 pixel screen, `5vw` is 14 pixels. That is less than the minimum, so the padding is 1rem (16 pixels).', lines: [3], text: { '.ru': '5vw = 14px → 1rem' }, on: ['.l1', '.ru'] },
        { say: 'On a 640 pixel screen, `5vw` is 32 pixels. That is between the limits, so the ideal value is used.', lines: [3], set: { '.scr': 'width:10rem', '.crd': 'padding:.9rem', '.dot': 'left:50%' }, text: { '.ru': '5vw = 32px → 2rem' }, on: ['.dot', '.ru'] },
        { say: 'On a 1280 pixel screen, `5vw` is 64 pixels. That is more than the maximum, so the padding stops at 3rem (48 pixels).', lines: [3], set: { '.scr': 'width:16.5rem;max-width:100%', '.crd': 'padding:1.4rem', '.dot': 'left:75%' }, text: { '.ru': '5vw = 64px → 3rem' }, on: ['.l2', '.ru'] },
        { say: 'Between the limits the value grows smoothly, with no jump and no media query.', lines: [3], set: { '.scr': 'width:10rem', '.crd': 'padding:.9rem', '.dot': 'left:50%' }, text: { '.ru': 'smooth between 1rem and 3rem' }, on: ['.dot'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Minimum or maximum?', task: '`min()` takes the smaller value, `max()` the larger. What is the result?',
        groups: [['atmost', 'Sets a maximum'], ['atleast', 'Sets a minimum'], ['both', 'Both limits']],
        items: [
          ['`width: min(100%, 40rem)`', 'atmost', 'Never more than 40rem.'],
          ['`width: max(50%, 15rem)`', 'atleast', 'Never less than 15rem.'],
          ['`padding: clamp(1rem, 5vw, 3rem)`', 'both', 'Never below 1rem, never above 3rem.'],
          ['`max-width: 60ch`', 'atmost', 'The classic way to say it.'],
        ] },
      { kind: 'gaps', title: 'The wrapper', task: 'A centred box, 70rem at most, with 1rem of space at each side on a phone.', lang: 'css',
        code: '.wrapper {\n  width: [[min]](100% - [[2rem]], [[70rem]]);\n  margin-inline: [[auto]];\n}', extra: ['max', '100vw', '0'],
        hints: ['At most 70rem: which function gives a maximum?', '1rem at the left and 1rem at the right.', 'The biggest width.', 'Share the free space left and right.'] },
    ],
  },

  ch28: {
    motion: {
      title: 'Let the content choose the breakpoint', before: 'Queries about the device',
      html: `<div class="mv-screen scr"><div class="col ca"><i></i><i></i><i></i></div><div class="col cb"><i></i><i></i><i></i></div></div><div class="mv-out ru">320px</div>`,
      css: `.scr { width: 5.6rem; max-width: 100%; height: 11rem; margin: 0 auto .9rem; padding: .5rem; display: grid; gap: .5rem; grid-template-columns: 1fr; align-content: start; } .col { background: #cfe0ff; border-radius: 6px; padding: .5rem; display: grid; gap: .35rem; min-width: 0; } .cb { background: #d5edd9; } .col i { height: .4rem; border-radius: 9px; background: #5a6a8c; } .ru { text-align: center; }`,
      lang: 'css', code: '.news {\n  display: grid;\n  gap: 1rem;\n}\n@media (min-width: 640px) {\n  .news {\n    grid-template-columns: 1fr 1fr;\n  }\n}',
      steps: [
        { say: 'Start with the phone layout at 320 pixels. The lines are short and easy to read.', lines: [1, 2, 3, 4], on: ['.scr'] },
        { say: 'Drag the width slowly. At 480 pixels it still looks good.', set: { '.scr': 'width:8.4rem' }, text: { '.ru': '480px · fine' } },
        { say: 'At 640 pixels the lines start to look too long. **Stop: this is your breakpoint.** The content chose it, not a list of devices.', set: { '.scr': 'width:11.2rem' }, text: { '.ru': '640px · too stretched' }, on: ['.ru'] },
        { say: 'Add a media query there. The condition is true from 640 pixels up.', lines: [5, 6, 7], set: { '.scr': 'grid-template-columns:1fr 1fr' }, text: { '.ru': 'min-width: 640px' }, on: ['.ru', '.scr'] },
        { say: 'Then keep dragging, and look for the next width where something feels wrong.', set: { '.scr': 'width:16.8rem' }, text: { '.ru': '960px · fine again' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Is it true?', task: 'The window is 800 pixels wide, on a laptop with a mouse. Do the rules apply?',
        groups: [['yes', 'They apply'], ['no', 'They do not']],
        items: [
          ['`(min-width: 600px)`', 'yes', '800 is 600 or more.'],
          ['`(max-width: 599px)`', 'no', '800 is more than 599.'],
          ['`(600px <= width < 900px)`', 'yes', '800 is in the range.'],
          ['`(pointer: coarse)`', 'no', 'That is for fingers. A mouse is precise.'],
          ['`(hover: hover)`', 'yes', 'A mouse can hover.'],
        ] },
      { kind: 'order', title: 'Smaller first', task: 'Mobile first: tap the blocks in the order they stand in the file.',
        items: [
          ['`.menu { … }`', 'The rules for phones have no media query.'],
          ['`@media (min-width: 600px)`', 'Then the smallest breakpoint.'],
          ['`@media (min-width: 900px)`', 'A bigger one comes later, so it wins on wide screens.'],
          ['`@media (min-width: 1200px)`', 'The biggest comes last.'],
        ] },
    ],
  },

  ch29: {
    motion: {
      title: 'A heading that grows with the screen', before: 'Line length and line height',
      html: `<div class="mv-screen scr"><div class="hd1">Walk the old paths</div><div class="tx">Stone bridges and villages, on foot.</div></div><div class="mv-out ru">3rem on a phone</div>`,
      css: `.scr { width: 7.4rem; height: 11.5rem; margin: 0 auto .9rem; padding: .6rem; } .hd1 { font-weight: 700; font-size: 1.6rem; line-height: 1.15; margin-bottom: .4rem; } .tx { font-size: .78rem; line-height: 1.5; } .ru { text-align: center; }`,
      lang: 'css', code: 'h1 {\n  font-size: 3rem;\n}\nh1 {\n  font-size: clamp(1.75rem, 1rem + 3vw, 3rem);\n}',
      steps: [
        { say: 'A heading of `3rem` on a phone (drawn small here). It takes three lines and pushes everything down.', lines: [1, 2, 3], on: ['.hd1'] },
        { say: 'With `clamp()`, the phone gets the smallest size: 1.75rem.', lines: [5], set: { '.hd1': 'font-size:1.05rem' }, text: { '.ru': 'the minimum: 1.75rem' }, on: ['.ru'] },
        { say: 'On a tablet, `1rem + 3vw` gives a size between the two limits.', lines: [5], set: { '.scr': 'width:11.5rem', '.hd1': 'font-size:1.35rem' }, text: { '.ru': 'the ideal: 1rem + 3vw' }, on: ['.ru'] },
        { say: 'On a big screen it stops at 3rem. The body text stays almost the same all the time.', lines: [5], set: { '.scr': 'width:17rem;max-width:100%', '.hd1': 'font-size:1.6rem' }, text: { '.ru': 'the maximum: 3rem' }, on: ['.ru'] },
        { say: 'The `1rem` in the middle matters: when someone chooses bigger text in their browser, the heading grows too.', lines: [5], on: ['.hd1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Good for body text?', task: 'Think of small phones, big monitors, and people who need larger text.',
        groups: [['good', 'Good'], ['bad', 'Bad']],
        items: [
          ['`font-size: 1rem`', 'good', 'It follows the size the reader has chosen.'],
          ['`font-size: 2vw`', 'bad', 'About 7px on a phone, and it ignores zoom.'],
          ['`font-size: 14px`', 'bad', 'It ignores the reader’s own setting.'],
          ['`max-width: 65ch`', 'good', 'Comfortable lines at every font size.'],
          ['`line-height: 1.6`', 'good', 'Room to breathe.'],
        ] },
      { kind: 'gaps', title: 'A fluid heading', task: 'At least 1.75rem, at most 3rem, and it keeps growing when people zoom. Its lines are balanced.', lang: 'css',
        code: 'h1 {\n  font-size: [[clamp]]([[1.75rem]], [[1rem + 3vw]], 3rem);\n  line-height: [[1.15]];\n  text-wrap: balance;\n}', extra: ['3vw', 'min', '1.7'],
        hints: ['The function with three values.', 'The smallest size comes first.', 'The ideal size needs a rem part, so that zoom works.', 'Big headings need less line height than text.'] },
    ],
  },

  ch30: {
    motion: {
      title: 'How the browser picks a file', before: 'A different crop: picture',
      html: `<div class="dv mv-out">📱 Phone, 360px wide</div><div class="sum">360 × ?</div><div class="fl"><span class="f f1"><b>480w</b><small>small file</small></span><span class="f f2"><b>960w</b><small>medium file</small></span><span class="f f3"><b>1600w</b><small>big file</small></span></div>`,
      css: `.dv, .sum { text-align: center; } .sum { font: 700 1.1rem var(--mono); margin: .9rem 0; min-height: 1.6rem; } .fl { display: flex; align-items: end; justify-content: center; gap: .6rem; } .f { display: grid; place-content: center; text-align: center; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); width: 5.2rem; } .f1 { height: 3.6rem; } .f2 { height: 4.8rem; } .f3 { height: 6.4rem; }`,
      lang: 'html', code: '<img src="sea-960.jpg"\n  srcset="sea-480.jpg 480w,\n          sea-960.jpg 960w,\n          sea-1600.jpg 1600w"\n  sizes="(min-width: 768px) 50vw, 100vw"\n  alt="A boat on a calm sea">',
      steps: [
        { say: '`srcset` offers three files and says how wide each one is. The browser will choose.', lines: [2, 3, 4], on: ['.fl'] },
        { say: '`sizes` says how wide the image will be. On a 360 pixel phone it is `100vw`: 360 CSS pixels.', lines: [5], text: { '.sum': '100vw = 360px' }, on: ['.sum'] },
        { say: 'This phone packs 2 real pixels into each CSS pixel. So it needs 720 pixels.', text: { '.sum': '360 × 2 = 720' }, on: ['.sum'] },
        { say: 'The 480 file is too small. The 960 file is the smallest one that is big enough, so browsers normally take it. The final choice is theirs: on a slow connection they may take a smaller file.', lines: [3], set: { '.f1': 'opacity:.4', '.f3': 'opacity:.4' }, on: ['.f2'] },
        { say: 'A desktop, 1280 pixels wide with 1 real pixel per CSS pixel. Here the image is `50vw`.', lines: [5], set: { '.f1': 'opacity:1', '.f3': 'opacity:1' }, text: { '.dv': '🖥️ Desktop, 1280px wide', '.sum': '50vw = 640px × 1 = 640' }, on: ['.dv', '.sum'] },
        { say: 'Again the 960 file is enough. Nobody downloads the big one without a reason.', lines: [3], set: { '.f1': 'opacity:.4', '.f3': 'opacity:.4' }, on: ['.f2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which tool?', task: 'Each problem with images has its own tool.',
        groups: [['fit', 'object-fit: cover'], ['src', 'srcset'], ['pic', '<picture>'], ['lazy', 'loading="lazy"']],
        items: [
          ['Photos of mixed shapes must all fill a square', 'fit', 'It crops, and does not stretch.'],
          ['Phones should download a smaller file of the same photo', 'src', 'The browser picks the size.'],
          ['Phones should see another crop of the photo', 'pic', 'That is art direction.'],
          ['Twenty photos far down the page', 'lazy', 'Load them only when someone scrolls near.'],
        ] },
      { kind: 'gaps', title: 'Square photos', task: 'Every photo is a square as wide as its column, and nobody’s face is stretched.', lang: 'css',
        code: '.gallery img {\n  width: [[100%]];\n  [[aspect-ratio]]: 1;\n  [[object-fit]]: [[cover]];\n}', extra: ['100px', 'height', 'fill'],
        hints: ['As wide as its box.', 'The property for the shape of a box.', 'How the image fills its box.', 'Fill the box and crop the rest.'] },
    ],
  },

  ch31: {
    motion: {
      title: 'Six links on a small screen', before: 'Touch targets and the current page',
      html: `<div class="mv-screen scr"><div class="br"><b>Naxos Inn</b><span class="mb">☰ Menu</span></div><div class="nv"><i>Rooms</i><i>Food</i><i>Tours</i><i>Prices</i><i>Map</i><i>Contact</i></div><div class="txt">Welcome to our small hotel by the sea.</div></div><div class="mv-out ru">Desktop</div>`,
      css: `.scr { position: relative; width: 17.6rem; max-width: 100%; height: 13.5rem; margin: 0 auto .9rem; font-size: .75rem; } .br { display: flex; justify-content: space-between; align-items: center; height: 2.4rem; padding: 0 .5rem; background: #31405e; color: #fff; } .mb { background: #fff; color: #1b1f2a; border-radius: 6px; padding: .1rem .5rem; font-weight: 700; opacity: 0; }
        .nv { display: flex; gap: .15rem; padding: .3rem; background: #dfe6f3; overflow: hidden; } .nv i { font-style: normal; font-weight: 600; background: #fff; border-radius: 5px; padding: .15rem .24rem; flex: none; } .txt { padding: .6rem; } .ru { text-align: center; }`,
      steps: [
        { say: 'On a desktop, six links fit in one row. No button is needed.', on: ['.nv'] },
        { say: 'On a phone, half of them are cut off.', set: { '.scr': 'width:9.5rem' }, text: { '.ru': 'Phone' }, on: ['.nv'] },
        { say: '**Wrap:** the links flow onto more lines. This is good for three to five short links.', set: { '.nv': 'flex-wrap:wrap' }, text: { '.ru': 'flex-wrap: wrap' }, on: ['.nv'] },
        { say: '**Menu button:** with more links, hide them behind a real button that says Menu.', set: { '.nv': 'flex-wrap:nowrap;display:none', '.mb': 'opacity:1' }, text: { '.ru': 'a button with popovertarget' }, on: ['.mb'] },
        { say: 'One tap opens the panel. Each link has its own line, easy to hit with a thumb. `popover` does this without JavaScript.', set: { '.nv': 'display:grid;position:absolute;left:0;right:0;top:2.4rem;gap:.2rem' }, text: { '.ru': 'open' }, on: ['.nv'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which pattern?', task: 'Choose a menu for each site on a phone.',
        groups: [['wrap', 'Wrap'], ['scroll', 'Scroll sideways'], ['btn', 'Menu button']],
        items: [
          ['A café with four short links', 'wrap', 'They fit on one or two lines, always visible.'],
          ['A news site with fifteen categories', 'scroll', 'One line that scrolls, with the last link cut in half.'],
          ['A hotel with nine pages', 'btn', 'Too many to show, so one button opens them.'],
        ] },
      { kind: 'gaps', title: 'A menu without JavaScript', task: 'The button opens the nav, and the current page is marked.', lang: 'html',
        code: '<button type="button" [[popovertarget]]="site-menu">☰ Menu</button>\n<nav [[id]]="site-menu" [[popover]]>\n  <a href="#" [[aria-current]]="page">Rooms</a>\n  <a href="#">Contact</a>\n</nav>', extra: ['class', 'href', 'hover'],
        hints: ['It names the panel to open.', 'The name the button looks for.', 'It makes the nav a panel that opens and closes.', 'It tells screen readers which page this is.'] },
    ],
  },

  ch32: {
    motion: {
      title: 'The sidebar that knows when to move', before: '3. The switcher',
      html: `<div class="mv-screen scr"><div class="sd">sidebar</div><div class="mn">main</div></div><div class="mv-out ru">plenty of room</div>`,
      css: `.scr { display: flex; flex-wrap: wrap; align-content: stretch; gap: .5rem; padding: .5rem; width: 17.6rem; max-width: 100%; height: 11rem; margin: 0 auto .9rem; } .sd, .mn { display: grid; place-items: center; border-radius: 6px; color: #fff; font: 700 .88rem var(--mono); min-height: 3rem; } .sd { flex: 1 1 5rem; background: #7a3d9c; } .mn { flex: 999 1 0; min-width: 55%; background: #1e6b3a; } .ru { text-align: center; }`,
      lang: 'css', code: '.with-sidebar {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 1rem;\n}\n.sidebar {\n  flex: 1 1 15rem;\n}\n.main {\n  flex: 999 1 0;\n  min-width: 50%;\n}',
      steps: [
        { say: 'The sidebar starts at 15rem. The main part has `flex-grow: 999`, so it takes almost all the free space.', lines: [7, 10], on: ['.sd', '.mn'] },
        { say: 'With less room, the main part gets smaller, and the sidebar keeps its size.', set: { '.scr': 'width:14rem' }, text: { '.ru': 'less room' }, on: ['.mn'] },
        { say: 'Now the main part would be less than half of the box. `min-width: 50%` does not allow it, so it wraps onto its own line.', lines: [3, 11], set: { '.scr': 'width:9.5rem' }, text: { '.ru': 'too narrow: it wraps' }, on: ['.mn'] },
        { say: 'Both are full width: the phone layout, without a media query. The recipe looks at the **space it has**, not at the screen.', text: { '.ru': 'stacked by itself' }, on: ['.scr'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which recipe?', task: 'Choose the layout pattern for each job.',
        groups: [['stack', 'Stack'], ['side', 'Sidebar'], ['switch', 'Switcher'], ['grid', 'Card grid'], ['holy', 'Holy grail']],
        items: [
          ['Equal space between the paragraphs of an article', 'stack', 'A flex column with a gap.'],
          ['A narrow filter list beside the results', 'side', 'It stacks when there is no room.'],
          ['Three boxes: all in a row, or all in a column', 'switch', 'Never two plus one.'],
          ['Any number of products, as many per row as fit', 'grid', '`auto-fit` with `minmax`.'],
          ['Header, footer, main and side columns of a page', 'holy', 'Named grid areas.'],
        ] },
      { kind: 'gaps', title: 'The stack', task: 'Items one under the other, with space only between them.', lang: 'css',
        code: '.stack {\n  display: [[flex]];\n  flex-direction: [[column]];\n  [[gap]]: 1rem;\n}', extra: ['row', 'margin', 'inline'],
        hints: ['One direction.', 'From top to bottom.', 'Space between the items, none before the first.'] },
    ],
  },

  ch33: {
    motion: {
      title: 'The card looks at its box, not at the screen', before: 'Names and units',
      html: `<div class="slot"><div class="crd"><div class="ph">🏖️</div><div class="tx"><b>Plaka beach</b><br>4 km of sand</div></div></div><div class="mv-out ru">container: narrow</div>`,
      css: `.slot { container-type: inline-size; width: 9rem; max-width: 100%; min-height: 11rem; margin: 0 auto .9rem; padding: .5rem 0; border: 2px dashed var(--accent); border-radius: 10px; } .crd { display: grid; gap: .5rem; margin: 0 .5rem; background: #fff; color: #1b1f2a; border-radius: 8px; padding: .5rem; font-size: .88rem; }
        .ph { height: 4.4rem; display: grid; place-items: center; font-size: 2rem; background: #cfe0ff; border-radius: 6px; } .ru { text-align: center; } @container (min-width: 14rem) { .crd { grid-template-columns: 5.5rem 1fr; align-items: center; } }`,
      lang: 'css', code: '.slot {\n  container-type: inline-size;\n}\n.card {\n  display: grid;\n}\n@container (min-width: 30rem) {\n  .card {\n    grid-template-columns: 10rem 1fr;\n  }\n}',
      steps: [
        { say: 'The dashed box is the **container**. `container-type` lets its children ask how wide it is.', lines: [1, 2, 3], on: ['.slot'] },
        { say: 'The card starts stacked: the photo above the text. That is right for a narrow box.', lines: [4, 5, 6], on: ['.crd'] },
        { say: 'The box gets wider. The screen does not change, only the box.', set: { '.slot': 'width:12.5rem' }, text: { '.ru': 'container: a little wider' }, on: ['.slot'] },
        { say: 'Now it passes the limit. The `@container` rule becomes true, and the photo moves beside the text.', lines: [7, 8, 9], set: { '.slot': 'width:17.4rem' }, text: { '.ru': 'container: wide enough' }, on: ['.crd'] },
        { say: 'Put the same card in a narrow sidebar, and it stacks again, even on a huge monitor.', set: { '.slot': 'width:9rem' }, text: { '.ru': 'container: a sidebar' }, on: ['.slot'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Screen or container?', task: 'Media queries are for the page, container queries for components.',
        groups: [['media', '@media'], ['cont', '@container']],
        items: [
          ['The page gets a second column', 'media', 'The layout of the whole page.'],
          ['A product card used in the main part and in a sidebar', 'cont', 'Each one looks at its own box.'],
          ['The Menu button disappears on wide screens', 'media', 'It depends on the screen.'],
          ['A weather widget that other sites put in any column', 'cont', 'You do not know how wide the column is.'],
        ] },
      { kind: 'gaps', title: 'Two steps', task: 'Make the wrapper a container, then ask about its width.', lang: 'css',
        code: '.card-slot {\n  [[container-type]]: [[inline-size]];\n}\n[[@container]] (min-width: 28rem) {\n  [[.card]] {\n    grid-template-columns: 10rem 1fr;\n  }\n}', extra: ['@media', '.card-slot', 'display'],
        hints: ['This property makes it a container.', 'Its width can be asked about.', 'Not the screen, the box.', 'A container cannot style itself, only what is inside.'] },
    ],
  },

  ch34: {
    motion: {
      title: 'A table row becomes a card', before: 'Forms on every screen',
      html: `<div class="mv-screen scr"><div class="rw3 hr"><b>Room</b><b>Guests</b><b>Price</b></div><div class="rw3 r1"><span class="c"><i class="lb">Room</i>Sea view</span><span class="c"><i class="lb">Guests</i>2</span><span class="c"><i class="lb">Price</i>€95</span></div><div class="rw3 r2"><span class="c"><i class="lb">Room</i>Family</span><span class="c"><i class="lb">Guests</i>4</span><span class="c"><i class="lb">Price</i>€120</span></div></div><div class="mv-out ru">A table on a wide screen</div>`,
      css: `.scr { width: 17.6rem; max-width: 100%; height: 14rem; margin: 0 auto .9rem; padding: .5rem; font-size: .88rem; } .rw3 { display: grid; grid-template-columns: 5rem 3.9rem 3.3rem; border-bottom: 1px solid #b8bfd0; padding: .35rem .2rem; } .lb { display: none; font-style: normal; font-weight: 700; color: #50525d; } .c { display: flex; justify-content: space-between; white-space: nowrap; } .ru { text-align: center; }`,
      steps: [
        { say: 'A table with three columns. On a wide screen it is easy to compare the rooms.', on: ['.ru'] },
        { say: 'On a phone, the price is outside the screen. You could let the table scroll in its box…', set: { '.scr': 'width:9.6rem' }, text: { '.ru': 'On a phone' }, on: ['.scr'] },
        { say: '…or turn each row into a card. With `display: block`, the cells go one under the other.', set: { '.rw3': 'display:block;border:1px solid #b8bfd0;border-radius:8px;margin-bottom:.5rem', '.hr': 'display:none' }, text: { '.ru': 'td { display: block }' }, on: ['.r1', '.r2'] },
        { say: 'The headings are gone, so what does “2” mean? Each cell shows its own label, from the `data-label` in the HTML.', set: { '.lb': 'display:inline' }, text: { '.ru': 'content: attr(data-label)' }, on: ['.r1', '.r2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Scroll or cards?', task: 'Do people compare columns, or is each row one thing?',
        groups: [['scroll', 'Scroll in a box'], ['cards', 'Rows become cards']],
        items: [
          ['A ferry timetable with six columns', 'scroll', 'People compare times down a column.'],
          ['A list of your orders', 'cards', 'Each row is one order.'],
          ['A comparison of four phones', 'scroll', 'Comparing is the whole point.'],
          ['Contacts with a name, phone and email', 'cards', 'Each row is one person.'],
        ] },
      { kind: 'gaps', title: 'A scroll box for everyone', task: 'Keyboard users can reach it, and screen readers know its name.', lang: 'html',
        code: '<div class="table-scroll" [[tabindex]]="0"\n     role="[[region]]" [[aria-label]]="Ferry timetable">\n  <table>…</table>\n</div>', extra: ['alt', 'button', 'href'],
        hints: ['It lets the Tab key stop here.', 'A part of the page with a name.', 'The name itself.'] },
    ],
  },

  ch35: {
    motion: {
      title: 'Why the button is hidden', before: 'Hover, but only where it exists',
      html: `<div class="hand"><div class="abar">🔒 naxos-inn.example</div><div class="hr0"><b>Naxos Inn</b><span class="cta">Book now</span></div></div><div class="mv-out ru">height: 100vh</div>`,
      css: `.hand { position: relative; width: 10rem; height: 15rem; margin: 0 auto .9rem; border: .4rem solid #2b2f3a; border-radius: 1.3rem; overflow: hidden; background: #31507e; } .abar { position: relative; z-index: 1; height: 2rem; line-height: 2rem; background: #d5d8e0; color: #1b1f2a; font-size: .68rem; text-align: center; }
        .hr0 { height: 14.2rem; box-sizing: border-box; padding: 1rem .8rem; display: flex; flex-direction: column; justify-content: space-between; align-items: center; background: #31507e; color: #fff; } .cta { background: #ffd98a; color: #1b1f2a; font-weight: 700; padding: .35rem .8rem; border-radius: 8px; } .ru { text-align: center; font-family: var(--mono); }`,
      steps: [
        { say: 'A “full screen” section with `100vh`, and a button at its bottom. But on this phone, half of the button is missing.', on: ['.cta'] },
        { say: 'The address bar takes space at the top. `100vh` counts the screen **without** that bar, so the section is too tall. (Phone browsers do this on purpose, so that the page does not jump while you scroll.)', on: ['.abar', '.ru'] },
        { say: 'When the reader scrolls, the bar goes away, and suddenly everything fits.', set: { '.abar': 'height:0;opacity:0' }, on: ['.hr0'] },
        { say: 'You want it to fit from the start. `100svh` is the **small** height: the screen with all the bars showing.', set: { '.abar': 'height:2rem;opacity:1', '.hr0': 'height:12.2rem' }, text: { '.ru': 'min-height: 100svh' }, on: ['.cta', '.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Bug and fix', task: 'Choose the fix for each bug.',
        groups: [['max', 'max-width: 100%'], ['wrap', 'overflow-wrap: anywhere'], ['minh', 'min-height'], ['svh', '100svh']],
        items: [
          ['A photo is wider than the phone', 'max', 'The image rule from chapter 11.'],
          ['A long web address sticks out', 'wrap', 'Now it may break onto a new line.'],
          ['Text spills out of a box with a fixed height', 'minh', 'The box can grow with its text.'],
          ['The bottom of a full-screen hero is hidden on phones', 'svh', 'The height with all the browser bars showing.'],
          ['A banner with `width: 800px` makes the page scroll sideways', 'max', 'Let it shrink on small screens.'],
        ] },
      { kind: 'gaps', title: 'Effects only for a mouse', task: 'The card moves up under a mouse. Toolbar links get bigger for fingers.', lang: 'css',
        code: '@media ([[hover]]: hover) {\n  .card[[:hover]] { transform: translateY(-4px); }\n}\n@media (pointer: [[coarse]]) {\n  .toolbar a { padding: 0.75rem 1rem; }\n}', extra: ['fine', 'width', ':focus'],
        hints: ['Can the input do this at all?', 'The state “under the mouse”.', 'A finger is not a precise pointer.'] },
    ],
  },

  /* ---------- Part H · JavaScript for interactive pages ---------- */
  js06: {
    motion: {
      title: 'Walking in the tree', before: 'Attributes',
      html: `<div class="cm mv-out">document</div><div class="nd ul">ul.tours<div class="two"><div class="nd l1">li.tour<div class="nd h1a">h3</div><div class="nd b1">button</div></div><div class="nd l2">li.tour<div class="nd h2a">h3</div><div class="nd b2">button</div></div></div></div>`,
      css: `.cm { font: 700 .8rem var(--mono); text-align: center; margin-bottom: .9rem; min-height: 2.4rem; } .nd { border: 2px solid var(--line); border-radius: 10px; background: var(--panel); padding: .45rem .5rem; font: 600 .88rem var(--mono); } .two { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; margin-top: .4rem; } .two .nd .nd { margin-top: .55rem; }`,
      steps: [
        { say: 'The browser turns your HTML into a tree of objects. An element inside another one is its **child**.', text: { '.cm': 'the DOM' }, on: ['.ul'] },
        { say: '`querySelector` gives you the **first** match, and only that one.', text: { '.cm': "document.querySelector('.tour')" }, on: ['.l1'] },
        { say: '`querySelectorAll` gives you **all** of them, as a list. Loop over it to change each one.', text: { '.cm': "document.querySelectorAll('.tour')" }, on: ['.l1', '.l2'] },
        { say: 'You can search inside one element. This finds the heading of the second card only.', text: { '.cm': "card.querySelector('h3')" }, on: ['.l2', '.h2a'] },
        { say: '`closest` walks **up** the tree. From a button, it finds the card the button is in.', text: { '.cm': "button.closest('.tour')" }, on: ['.b2', '.l2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'One, many or up?', task: 'Which method do you need?',
        groups: [['one', 'querySelector'], ['all', 'querySelectorAll'], ['up', 'closest']],
        items: [
          ['The main heading of the page', 'one', 'There is only one.'],
          ['Every price in a menu', 'all', 'You get a list. Loop over it.'],
          ['The card that a button is in', 'up', 'It walks up the tree.'],
          ['All the photos in a gallery', 'all', 'Many matches.'],
          ['The form around this input', 'up', 'An ancestor of the input.'],
        ] },
      { kind: 'order', title: 'Build a card', task: 'Put a new card with a title on the page.',
        items: [
          ["`const card = document.createElement('article');`", 'First make the outer element.'],
          ["`const title = document.createElement('h3');`", 'The card needs a title inside.'],
          ['`title.textContent = tour.name;`', 'The title is empty.'],
          ['`card.append(title);`', 'Put the finished title into the card.'],
          ['`list.append(card);`', 'The card is not on the page yet.'],
        ] },
    ],
  },

  js07: {
    motion: {
      title: 'A click bubbles up', before: 'preventDefault: stop the browser’s own action',
      html: `<div class="lv w1"><span>ul</span><div class="lv w2"><span>li</span><div class="lv w3"><span>button</span><div class="lv w4">b · Sea view</div></div></div></div><div class="mv-out ru">waiting for a click…</div>`,
      css: `.lv { border: 2px solid var(--line); border-radius: 12px; background: var(--panel); padding: .5rem .7rem .7rem; font: 600 .9rem var(--mono); } .lv .lv { margin-top: .35rem; } .w1 { max-width: 19rem; width: 100%; margin: 0 auto .9rem; } .w4 { text-align: center; padding: .6rem; } .ru { text-align: center; font: 600 .88rem var(--mono); min-height: 2.4rem; }`,
      lang: 'js', code: "list.addEventListener('click', (event) => {\n  const button =\n    event.target.closest('button');\n  if (!button) return;\n  show(button.dataset.room);\n});",
      steps: [
        { say: 'One listener, on the `ul`. The buttons themselves have none.', lines: [1], on: ['.w1'] },
        { say: 'Someone clicks the words “Sea view”. The click starts at the `b`: this is `event.target`.', set: { '.w4': 'background:var(--accent-soft)' }, text: { '.ru': 'event.target is the b' }, on: ['.w4'] },
        { say: 'The event **bubbles** up, to the button and then to the `li`.', set: { '.w3': 'background:var(--accent-soft)', '.w2': 'background:var(--accent-soft);transition-delay:.4s' }, text: { '.ru': 'bubbling…' }, on: ['.w3', '.w2'] },
        { say: 'It reaches the `ul`, and the listener runs.', lines: [1], set: { '.w1': 'background:var(--accent-soft)' }, text: { '.ru': 'the listener runs' }, on: ['.w1'] },
        { say: 'But which button was it? `closest` walks up from the target and finds it.', lines: [2, 3], text: { '.ru': "event.target.closest('button')" }, on: ['.w3'] },
        { say: 'If the click was in a gap, there is no button, so the function stops. One listener works for all the buttons, also for new ones.', lines: [4], text: { '.ru': 'null → return' }, on: ['.w1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which event?', task: 'What do you listen for?',
        groups: [['click', 'click'], ['input', 'input'], ['key', 'keydown'], ['submit', 'submit']],
        items: [
          ['Someone taps a button', 'click', 'It also runs for Enter and Space on a real button.'],
          ['Every letter typed in a search box', 'input', 'It fires at every change of the text.'],
          ['The Escape key closes a menu', 'key', 'Then look at `event.key`.'],
          ['A form is sent, with the mouse or with Enter', 'submit', 'Listen on the form.'],
        ] },
      { kind: 'gaps', title: 'One listener for many', task: 'Complete the listener. A click in a gap does nothing.', lang: 'js',
        code: "list.addEventListener('click', ([[event]]) => {\n  const button = event.[[target]].[[closest]]('button');\n  if ([[!button]]) return;\n  console.log(button.dataset.room);\n});", extra: ['button', 'currentTarget.id', 'querySelectorAll'],
        hints: ['The object with the facts about the click.', 'The exact element that was clicked.', 'Walk up the tree.', 'Nothing was found: “not a button”.'] },
    ],
  },

  js08: {
    motion: {
      title: 'Data goes through steps', before: 'Data in, HTML out: a render function',
      html: `<div class="its"><span class="d d1"><b>Gemista</b><small>€11</small></span><span class="d d2"><b>Moussaka</b><small>€13</small></span><span class="d d3"><b>Octopus</b><small>€16</small></span><span class="d d4"><b>Fava</b><small>€7</small></span></div><div class="mv-out ru">menu</div>`,
      css: `.its { position: relative; height: 13.4rem; max-width: 17rem; width: 100%; margin: 0 auto .9rem; } .d { position: absolute; left: 0; right: 0; height: 2.8rem; display: flex; justify-content: space-between; align-items: center; padding: 0 .9rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .d1 { top: 0; } .d2 { top: 3.4rem; } .d3 { top: 6.8rem; } .d4 { top: 10.2rem; } .ru { text-align: center; font-family: var(--mono); font-size: .9rem; }`,
      lang: 'js', code: "const list = [...menu]\n  .filter((d) => d.price < 15)\n  .sort((a, b) => a.price - b.price)\n  .map((d) => d.name);",
      steps: [
        { say: 'Four dishes. Each one is an object with a name and a price, and together they are an array.', lines: [1], on: ['.ru'] },
        { say: '`filter` asks a question about each item: is the price under 15? The octopus says no.', lines: [2], set: { '.d3': 'opacity:.3;text-decoration:line-through' }, text: { '.ru': 'filter: price < 15' }, on: ['.d3'] },
        { say: 'It is not in the new array. The original menu still has it.', lines: [2], set: { '.d3': 'opacity:0', '.d4': 'top:6.8rem' }, text: { '.ru': '3 dishes are left' }, on: ['.ru'] },
        { say: '`sort` puts them in order: the lowest price first.', lines: [3], set: { '.d4': 'top:0', '.d1': 'top:3.4rem', '.d2': 'top:6.8rem' }, text: { '.ru': 'sort: a.price - b.price' }, on: ['.d4', '.d1', '.d2'] },
        { say: '`map` makes something new from each item: here, only the name.', lines: [4], text: { '.d1 small': '', '.d2 small': '', '.d4 small': '', '.ru': "['Fava', 'Gemista', 'Moussaka']" }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which method?', task: 'What do you want from the list?',
        groups: [['filter', 'filter'], ['map', 'map'], ['find', 'find'], ['sort', 'sort']],
        items: [
          ['Only the dishes without meat', 'filter', 'Keep some of the items.'],
          ['The name of every dish', 'map', 'One new value for each item.'],
          ['The one dish called Fava', 'find', 'It gives one item, not a list.'],
          ['The cheapest first', 'sort', 'It puts them in order.'],
          ['Every price with VAT', 'map', 'The same number of items, each one changed.'],
        ] },
      { kind: 'gaps', title: 'Cheap dishes, in order', task: 'Do not change the original menu.', lang: 'js',
        code: "const dish = { name: 'Fava', [[price]]: 7 };\n\nconst cheap = [[[...menu]]]\n  .filter((d) [[=>]] d.price < 15)\n  .sort((a, b) => [[a.price - b.price]]);", extra: ['cost', 'menu', 'a > b'],
        hints: ['The key that the code below reads.', '`sort` changes the array itself, so work on a copy.', 'The arrow of an arrow function.', 'A negative number means that a comes first.'] },
    ],
  },

  js09: {
    motion: {
      title: 'What happens when the form is sent', before: 'A live character counter',
      html: `<div class="mv-page fm"><b>Email</b><span class="fl">anna@</span><span class="er">Enter an email address like name@example.com</span><span class="sb">Book</span></div><div class="mv-out ru">…</div>`,
      css: `.fm { display: grid; gap: .4rem; max-width: 18rem; width: 100%; margin: 0 auto .9rem; justify-items: start; } .fl { width: 100%; border: 2px solid #8a8fa0; border-radius: 8px; padding: .35rem .6rem; min-height: 2.5rem; } .er { color: #b3261e; font-weight: 600; font-size: .88rem; opacity: 0; min-height: 2.6rem; } .sb { background: #2746b8; color: #fff; padding: .4rem 1.1rem; border-radius: 8px; font-weight: 700; } .ru { text-align: center; }`,
      lang: 'js', code: "form.addEventListener('submit', (event) => {\n  event.preventDefault();\n  if (!email.checkValidity()) {\n    error.textContent = 'Enter an email…';\n    email.setAttribute('aria-invalid', 'true');\n    email.focus();\n    return;\n  }\n  thankYou();\n});",
      steps: [
        { say: 'Someone presses Book, or Enter. Both send a `submit` event to the form. (The script has set `form.noValidate = true`, so the browser leaves the messages to your code.)', lines: [1], text: { '.ru': '⚡ submit' }, on: ['.sb'] },
        { say: '`preventDefault()` stops the old way, where the browser loads a new page. You stay here.', lines: [2], text: { '.ru': 'stay on this page' }, on: ['.ru'] },
        { say: 'You ask the browser: is this field valid? `type="email"` has already checked it. The answer is no.', lines: [3], text: { '.ru': 'checkValidity() → false' }, on: ['.fl'] },
        { say: 'A message in words says how to fix it, and `aria-invalid` tells screen readers.', lines: [4, 5], set: { '.er': 'opacity:1', '.fl': 'border-color:#b3261e' }, text: { '.ru': 'show the message' }, on: ['.er'] },
        { say: 'The focus moves to the field with the problem, so the person can type at once.', lines: [6, 7], text: { '.ru': 'focus()', '.fl': 'anna@|' }, on: ['.fl'] },
        { say: 'Fixed and sent again: now the check says yes, and the thank-you message appears.', lines: [9], set: { '.er': 'opacity:0', '.fl': 'border-color:#1e6b3a' }, text: { '.fl': 'anna@example.gr', '.ru': '✓ Thank you, Anna!' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'Send with an error', task: 'The name is empty and someone presses Book. What does good code do?',
        items: [
          ['The form gets a `submit` event', 'It starts with the button, or the Enter key.'],
          ['`preventDefault()` keeps the page open', 'Otherwise the browser would load a new page.'],
          ['The code checks each field', 'Now you can look at the answers.'],
          ['A message appears under the empty field', 'A problem was found. Tell the person in words.'],
          ['The focus moves to that field', 'Help the person start typing.'],
        ] },
      { kind: 'sort', title: 'A good error message?', task: 'Does it help the person?',
        groups: [['good', 'It helps'], ['bad', 'It does not']],
        items: [
          ['“Choose a date from today on”', 'good', 'It says how to fix it.'],
          ['“Invalid input”', 'bad', 'What is wrong? How do I fix it?'],
          ['Only a red border', 'bad', 'Some people cannot see it, and screen readers say nothing.'],
          ['A text linked with `aria-describedby`', 'good', 'Screen readers read it with the field.'],
          ['An error after the first letter you type', 'bad', 'Wait until the person has finished.'],
        ] },
    ],
  },

  js10: {
    motion: {
      title: 'Follow the focus into a dialog', before: 'Pattern 3: tabs',
      html: `<div class="mv-page pgx"><div class="ln3"></div><span class="op">Opening hours</span><div class="ln3"></div><div class="ln3 s"></div><div class="veil"></div><div class="dlg"><b>Opening hours</b><span>Every day, 12:00 to 00:00</span><span class="cl">Close</span></div></div><div class="mv-out ru">focus: the button</div>`,
      css: `.pgx { position: relative; height: 13rem; max-width: 20rem; width: 100%; margin: 0 auto .9rem; overflow: hidden; } .ln3 { height: .55rem; border-radius: 9px; background: #d3d8e4; margin: .9rem 0; } .s { width: 60%; } .op, .cl { display: inline-block; background: #2746b8; color: #fff; border-radius: 8px; padding: .3rem .8rem; font-weight: 600; font-size: .9rem; }
        .veil { position: absolute; inset: 0; background: #0b1020; opacity: 0; } .dlg { position: absolute; left: 1.4rem; right: 1.4rem; top: 2.6rem; background: #fff; border-radius: 12px; padding: .9rem; display: grid; gap: .5rem; justify-items: start; opacity: 0; translate: 0 1.2rem; } .ru { text-align: center; }
        .op.is-on, .cl.is-on { outline: 4px solid #e08a00; }`,
      lang: 'js', code: "openButton.addEventListener('click', () => {\n  dialog.showModal();\n});\ncloseButton.addEventListener('click', () => {\n  dialog.close();\n});",
      steps: [
        { say: 'Follow the orange ring: it is the keyboard focus. Someone presses Enter on the button.', lines: [1], on: ['.op'] },
        { say: '`showModal()` opens the dialog in front of the page and dims the rest.', lines: [2], set: { '.veil': 'opacity:.55', '.dlg': 'opacity:1;translate:0 0' }, text: { '.ru': 'the dialog opens' } },
        { say: 'The focus moves **into** the dialog by itself.', lines: [2], text: { '.ru': 'focus: Close' }, on: ['.cl'] },
        { say: 'The page behind is **inert**: Tab cannot reach it, and screen readers ignore it.', text: { '.ru': 'Tab stays inside' }, on: ['.cl'] },
        { say: 'Escape or the Close button closes it, and the focus goes back to the button that opened it. Nobody gets lost.', lines: [4, 5], set: { '.veil': 'opacity:0', '.dlg': 'opacity:0;translate:0 1.2rem' }, text: { '.ru': 'focus: back on the button' }, on: ['.op'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'HTML first', task: 'Does HTML already have it, or do you build it?',
        groups: [['details', '<details>'], ['popover', 'popover'], ['dialog', '<dialog>'], ['self', 'Build it with ARIA']],
        items: [
          ['Questions that open to show their answers', 'details', 'With `summary`, and no JavaScript.'],
          ['A menu that opens on a phone', 'popover', 'No JavaScript: `popovertarget` on the button, `popover` on the panel.'],
          ['“Do you really want to cancel?” in front of the page', 'dialog', 'Open it with `showModal()`.'],
          ['Tabs: Starters, Mains, Desserts', 'self', 'HTML has no tabs yet, so add roles, states and keys.'],
        ] },
      { kind: 'gaps', title: 'A menu button', task: 'Each click opens or closes the nav, and screen readers hear the state.', lang: 'js',
        code: "button.addEventListener('click', () => {\n  const open = nav.classList.[[toggle]]('open');\n  button.[[setAttribute]]('[[aria-expanded]]', open);\n});\n\ndocument.addEventListener('keydown', (event) => {\n  if (event.key === '[[Escape]]') closeMenu();\n});", extra: ['add', 'aria-label', 'Tab'],
        hints: ['On if it was off, off if it was on.', 'Change an attribute.', 'Which attribute says open or closed?', 'The key that closes things.'] },
    ],
  },

  js11: {
    motion: {
      title: 'Is it in view yet?', before: 'ResizeObserver: the size of one element',
      html: `<div class="view"><div class="strip"><div class="se">Welcome</div><div class="se">Our rooms</div><div class="se map">🗺️ Map</div><div class="se">Contact</div></div></div><div class="mv-out ru">isIntersecting: false</div>`,
      css: `.view { position: relative; height: 9.5rem; max-width: 15rem; width: 100%; margin: 0 auto .9rem; border: .35rem solid #2b2f3a; border-radius: 14px; overflow: hidden; background: #fff; color: #1b1f2a; } .strip { padding: .5rem; display: grid; gap: .5rem; } .se { height: 4.6rem; display: grid; place-items: center; background: #e6eaf3; border-radius: 8px; font-weight: 700; } .map { color: transparent; border: 2px dashed #8a8fa0; } .ru { text-align: center; font-family: var(--mono); font-size: .9rem; }`,
      lang: 'js', code: "const observer = new IntersectionObserver(\n  (entries) => {\n    for (const entry of entries) {\n      if (entry.isIntersecting) {\n        loadMap();\n        observer.unobserve(map);\n      }\n    }\n  });\nobserver.observe(map);",
      steps: [
        { say: 'The page is longer than the screen. The map is further down, so it is not loaded yet.', lines: [10], on: ['.view'] },
        { say: '`observe(map)` asks the browser to watch the map. It calls your function once right away: not in view yet. Then you do nothing while the reader scrolls.', lines: [10], set: { '.strip': 'translate:0 -1.5rem' }, on: ['.ru'] },
        { say: 'The map comes into view. The browser calls your function, and `isIntersecting` is true.', lines: [2, 3, 4], set: { '.strip': 'translate:0 -5rem' }, text: { '.ru': 'isIntersecting: true' }, on: ['.map', '.ru'] },
        { say: 'Now you load the map. People who never scroll here do not download it.', lines: [5], set: { '.map': 'color:#1b1f2a;background:#cdebd6;border-style:solid' }, text: { '.ru': 'loadMap()' }, on: ['.map'] },
        { say: 'Once is enough, so `unobserve` stops watching it.', lines: [6], set: { '.strip': 'translate:0 -9.4rem' }, text: { '.ru': 'done watching' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'CSS or JavaScript?', task: 'Ask first: can CSS (or HTML) do it?',
        groups: [['css', 'CSS or HTML'], ['mm', 'matchMedia'], ['io', 'IntersectionObserver']],
        items: [
          ['Three columns on wide screens', 'css', 'A media query is enough.'],
          ['Images that load only when needed', 'css', '`loading="lazy"` does it.'],
          ['Close the open phone menu when the screen turns wide', 'mm', 'Behaviour that depends on the width.'],
          ['Start a counter when it scrolls into view', 'io', 'It tells you when an element is visible.'],
          ['No slideshow for people who want less motion', 'mm', 'Ask for `prefers-reduced-motion`.'],
        ] },
      { kind: 'gaps', title: 'Watch the width', task: 'Close the menu when the screen becomes 700 pixels or wider.', lang: 'js',
        code: "const wide = [[matchMedia]]('([[min-width]]: 700px)');\n\nwide.addEventListener('[[change]]', () => {\n  if (wide.[[matches]]) closeMenu();\n});", extra: ['resize', 'innerWidth', 'max-width'],
        hints: ['Media queries in JavaScript.', '700 pixels or more.', 'It fires only when the answer is different.', 'Is it true now?'] },
    ],
  },

  js12: {
    motion: {
      title: 'A list goes into storage and comes back', before: 'When storage fails',
      html: `<div class="duo"><div class="pn tabx"><small>Your script</small><span class="va">['Balos', 'Elafonisi']</span></div><div class="ar">⇄</div><div class="pn sto"><small>localStorage</small><span class="vb">empty</span></div></div><div class="mv-out ru">two favourites</div>`,
      css: `.duo { display: grid; gap: .5rem; justify-items: center; margin-bottom: .9rem; } .pn { width: 100%; max-width: 18rem; min-height: 4.8rem; display: grid; gap: .3rem; place-content: center; text-align: center; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); padding: .5rem; font: 700 .92rem var(--mono); } .ar { rotate: 90deg; font-size: 1.2rem; line-height: 1; } .ru { text-align: center; font-family: var(--mono); font-size: .9rem; }`,
      lang: 'js', code: "const text = JSON.stringify(favourites);\nlocalStorage.setItem('favourites', text);\n\n// the next visit\nconst saved =\n  localStorage.getItem('favourites');\nconst list = JSON.parse(saved) || [];",
      steps: [
        { say: 'Your script has an array with two beaches. Storage can hold only **text**.', on: ['.tabx'] },
        { say: '`JSON.stringify` turns the array into text.', lines: [1], text: { '.va': '\'["Balos","Elafonisi"]\'', '.ru': 'array → text' }, on: ['.tabx'] },
        { say: '`setItem` saves the text under a name.', lines: [2], text: { '.vb': '["Balos","Elafonisi"]', '.ru': 'setItem' }, on: ['.sto'] },
        { say: 'The tab is closed. Every variable is gone, but the storage stays.', set: { '.tabx': 'opacity:.3' }, text: { '.va': '(closed)', '.ru': 'the tab is closed' }, on: ['.sto'] },
        { say: 'The next day, `getItem` reads the text, and `JSON.parse` makes an array again.', lines: [5, 6, 7], set: { '.tabx': 'opacity:1' }, text: { '.va': "['Balos', 'Elafonisi']", '.ru': 'text → array' }, on: ['.tabx'] },
        { say: 'On someone’s **first** visit there is nothing saved. `getItem` gives `null`, so `|| []` starts with an empty list.', lines: [7], text: { '.vb': 'empty', '.va': '[]', '.ru': 'null || [] → []' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Will it still be there?', task: 'What does `localStorage` remember?',
        groups: [['yes', 'It is there'], ['no', 'It is not']],
        items: [
          ['You close the tab and open the page again', 'yes', 'It stays until it is removed.'],
          ['You restart the computer', 'yes', 'It is kept on the disk.'],
          ['You open the page on your phone instead', 'no', 'Each browser has its own storage.'],
          ['Another website asks for it', 'no', 'Each site sees only its own.'],
          ['You called `removeItem` for it', 'no', 'You told the browser to forget it.'],
        ] },
      { kind: 'gaps', title: 'Save and load', task: 'Save the settings object, and read it again on the next visit.', lang: 'js',
        code: "localStorage.[[setItem]]('settings', JSON.[[stringify]](settings));\n\nconst saved = localStorage.[[getItem]]('settings');\nconst settings2 = JSON.[[parse]](saved) [[||]] { theme: 'light' };", extra: ['textContent', 'removeItem', '&&'],
        hints: ['Put it into storage.', 'Object to text.', 'Read it.', 'Text to object.', 'On the first visit there is nothing, so give a default.'] },
    ],
  },

  git08: {
    motion: {
      title: 'The way of one change', before: 'Do it once from the beginning to the end',
      html: `<div class="pr-g"><div class="pr-b"><small>main</small><div class="pr-d"><i>A</i><i>B</i><i class="pr-m">M</i></div></div><div class="pr-b pr-w"><small>phone-link</small><div class="pr-d"><i class="pr-c">C</i><i class="pr-e">D</i></div></div></div><div class="pr-p"><b>Pull request #2</b><span class="pr-t">…</span></div><div class="mv-out pr-o">Issue #1: no phone link</div>`,
      css: `.pr-g { display: grid; gap: .6rem; } .pr-b { padding: .5rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .pr-d { display: flex; justify-content: center; gap: .7rem; margin-top: .3rem; } .pr-d i { display: grid; place-items: center; width: 2.3rem; height: 2.3rem; border: 2px solid var(--accent); border-radius: 50%; font: 700 1rem var(--mono); } .pr-w, .pr-c, .pr-e, .pr-m, .pr-p { opacity: 0; } .pr-p { display: grid; gap: .2rem; margin-top: .7rem; padding: .6rem; border: 2px solid var(--accent); border-radius: 12px; text-align: center; } .pr-o { margin-top: .7rem; text-align: center; }`,
      steps: [
        { say: 'Somebody writes an issue. `main` works, and everybody can use the page.', on: ['.pr-o'] },
        { say: 'You make a branch for this one thing, and commit C there. `main` does not notice.', set: { '.pr-w': 'opacity:1', '.pr-c': 'opacity:1' }, text: { '.pr-o': 'git switch -c, git commit, git push' }, on: ['.pr-w', '.pr-c'] },
        { say: 'You open a pull request: “Please look at my branch.” Now there is a place to talk.', set: { '.pr-p': 'opacity:1' }, text: { '.pr-t': 'waiting for a review', '.pr-o': 'on GitHub' }, on: ['.pr-p'] },
        { say: 'The review finds a wrong number.', text: { '.pr-t': '✗ changes requested' }, on: ['.pr-p'] },
        { say: 'You correct it with commit D in the same branch, and push. The pull request shows it at once.', set: { '.pr-e': 'opacity:1' }, text: { '.pr-t': '✓ approved', '.pr-o': 'git commit, git push' }, on: ['.pr-e', '.pr-p'] },
        { say: 'The button makes the merge commit M in `main`. The issue is closed, and the branch can go.', set: { '.pr-m': 'opacity:1', '.pr-w': 'opacity:.35' }, text: { '.pr-t': 'merged', '.pr-o': 'Issue #1: closed' }, on: ['.pr-m', '.pr-o'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'From the idea to main', task: 'Tap the steps of one change in order.',
        items: [
          ['Get the newest `main`', 'Where does the new branch begin?'],
          ['Make a branch', 'Nobody works on `main`.'],
          ['Commit and push the branch', 'The others can only see what is on GitHub.'],
          ['Open a pull request', 'Now you ask for something.'],
          ['Correct what the review found', 'In the same branch.'],
          ['Merge', 'Only when it is approved.'],
          ['Delete the branch', 'It has done its job.'],
        ] },
      { kind: 'sort', title: 'A helpful comment?', task: 'You get this comment in a review. Does it help you?',
        groups: [['yes', 'It helps'], ['no', 'It does not help']],
        items: [
          ['“On my phone the button is behind the photo.”', 'yes', 'You know what is wrong, and where to look.'],
          ['“Ugly.”', 'no', 'What is ugly, and what would be better?'],
          ['“I do not understand this line. Can you explain it?”', 'yes', 'Often the line can become simpler.'],
          ['“Everybody knows that you do not do this.”', 'no', 'It hurts, and says nothing about the code.'],
          ['“Good idea with the `dialog`. I did not know that.”', 'yes', 'It is good to know what should stay.'],
        ] },
    ],
  },

  sql03: {
    motion: {
      title: 'The table guards its door', before: 'Rules',
      html: `<div class="kc-in"><small>A new row wants to come in</small><b class="kc-row">…</b></div><div class="mv-out kc-rule">…</div><div class="kc-t"><div class="kc-h"><b>name</b><b>email</b><b>seats</b></div><div class="kc-1"><span>Eleni</span><span>eleni@…</span><span>2</span></div><div class="kc-2"><span>Nikos</span><span>nikos@…</span><span>1</span></div></div>`,
      css: `& { width: min(21rem, 78vw); margin: 0 auto; } .kc-in { display: grid; gap: .2rem; padding: .55rem .8rem; border: 2px dashed var(--line); border-radius: 12px; } .kc-row { font: 700 .85rem var(--mono); min-height: 1.3rem; } .kc-rule { margin: .7rem 0; text-align: center; font-size: .92rem; } .kc-t { display: grid; gap: .3rem; font: 600 .85rem var(--mono); } .kc-t > div { display: grid; grid-template-columns: 1fr 1.4fr .7fr; padding: .4rem .7rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); } .kc-t > .kc-h { border-color: transparent; background: none; } .kc-1, .kc-2 { opacity: 0; }`,
      steps: [
        { say: 'The table is empty, but it already has rules: a name and an email must be there, each email only once, and at least one seat.', text: { '.kc-rule': 'NOT NULL · UNIQUE · CHECK' }, on: ['.kc-rule'] },
        { say: 'The first row follows all the rules. It comes in.', set: { '.kc-1': 'opacity:1' }, text: { '.kc-row': 'Eleni, eleni@…, 2', '.kc-rule': '✓ All rules are kept' }, on: ['.kc-1'] },
        { say: 'Somebody forgot the email. `NOT NULL` refuses the row, and the table stays as it was.', set: { '.kc-rule': 'color:#c62828' }, text: { '.kc-row': 'Nikos, (nothing), 1', '.kc-rule': '✗ NOT NULL: email' }, on: ['.kc-rule'] },
        { say: 'This email is there already. `UNIQUE` refuses it.', text: { '.kc-row': 'Nikos, eleni@…, 1', '.kc-rule': '✗ UNIQUE: email' }, on: ['.kc-rule', '.kc-1'] },
        { say: 'Minus three seats? `CHECK` refuses it.', text: { '.kc-row': 'Nikos, nikos@…, -3', '.kc-rule': '✗ CHECK: seats > 0' }, on: ['.kc-rule'] },
        { say: 'Now the row is right, and it comes in. Whoever sends it, a form, a script or a person, meets the same rules.', set: { '.kc-rule': 'color:inherit', '.kc-2': 'opacity:1' }, text: { '.kc-row': 'Nikos, nikos@…, 1', '.kc-rule': '✓ All rules are kept' }, on: ['.kc-2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which type?', task: 'You plan a table in SQLite. Which type fits?',
        groups: [['int', 'INTEGER'], ['real', 'REAL'], ['text', 'TEXT']],
        items: [
          ['The number of seats of a boat', 'int', 'You count whole seats.'],
          ['A phone number', 'text', 'Nobody calculates with it, and zeros at the start must stay.'],
          ['The hours of a trip, such as 5.5', 'real', 'It has a decimal point, and a tiny error does no harm.'],
          ['A day, such as 2027-07-04', 'text', 'SQLite has no type for dates. In this form, text sorts correctly.'],
          ['A price in cents', 'int', 'Whole cents are exact.'],
          ['Has the customer paid, yes or no?', 'int', 'In SQLite this is 1 or 0.'],
        ] },
      { kind: 'gaps', title: 'A table with rules', task: 'The name must be there, no email may come twice, and age may not be negative.', lang: 'sql',
        code: 'CREATE [[TABLE]] members (\n  id INTEGER [[PRIMARY KEY]],\n  name TEXT [[NOT NULL]],\n  email TEXT [[UNIQUE]],\n  age INTEGER [[CHECK]] (age >= 0)\n) [[STRICT]];', extra: ['NULL', 'WHERE'],
        hints: ['What do you create?', 'Which column says which member is meant?', 'There must be a value.', 'No two rows may have the same.', 'A condition that every row must meet.', 'Now SQLite also checks the types.'] },
    ],
  },

  sql04: {
    motion: {
      title: 'Rows go onto piles', before: 'WHERE or HAVING?', lang: 'sql',
      code: 'SELECT island, SUM(seats)\nFROM sales\nGROUP BY island\nHAVING SUM(seats) >= 3;',
      html: `<div class="kd-t"><div class="kd-1"><span>Naxos</span><b>2</b></div><div class="kd-2"><span>Tinos</span><b>1</b></div><div class="kd-3"><span>Paros</span><b>3</b></div><div class="kd-4"><span>Naxos</span><b>2</b></div><div class="kd-5"><span>Naxos</span><b>1</b></div><div class="kd-6"><span>Tinos</span><b>1</b></div></div><div class="kd-r"><div class="kd-n">Naxos <b>5</b></div><div class="kd-m">Tinos <b>2</b></div><div class="kd-p">Paros <b>3</b></div></div>`,
      css: `.kd-t { display: grid; gap: .3rem; width: 10rem; margin: 0 auto; font: 600 .9rem var(--mono); } .kd-t > div { display: flex; justify-content: space-between; align-items: center; height: 2rem; padding: 0 .7rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); box-sizing: border-box; } .kd-r { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: center; margin-top: .8rem; font: 600 .9rem var(--mono); } .kd-r > div { padding: .4rem .7rem; border-radius: 999px; background: var(--accent-soft); opacity: 0; }`,
      steps: [
        { say: 'Six bookings, each with an island and a number of seats.', lines: [2], on: ['.kd-t'] },
        { say: '`GROUP BY island` moves the rows with the same island together. Now there are three piles.', lines: [3], set: { '.kd-2': 'translate:0 4.6rem;border-color:#0277bd', '.kd-3': 'translate:0 6.9rem;border-color:#ad5f00', '.kd-4': 'translate:0 -4.6rem;border-color:#2e7d32', '.kd-5': 'translate:0 -4.6rem;border-color:#2e7d32', '.kd-6': 'translate:0 -2.3rem;border-color:#0277bd', '.kd-1': 'border-color:#2e7d32' } },
        { say: '`SUM(seats)` adds up each pile. Every pile becomes one row of the result.', lines: [1], set: { '.kd-n': 'opacity:1', '.kd-m': 'opacity:1', '.kd-p': 'opacity:1' }, on: ['.kd-r'] },
        { say: '`HAVING` looks at the finished piles. Tinos has only 2 seats in total, so its pile drops out.', lines: [4], set: { '.kd-m': 'opacity:.2' }, on: ['.kd-n', '.kd-p'] },
        { say: 'Look: Naxos stays, although one of its bookings has only 1 seat. `HAVING` asks about the pile, not about a row.', lines: [4], on: ['.kd-n'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'WHERE or HAVING?', task: 'You make groups by island. Where does the condition go?',
        groups: [['w', 'WHERE'], ['h', 'HAVING']],
        items: [
          ['Only bookings in July', 'w', 'Every single booking knows its day.'],
          ['Only islands with more than 100 seats sold', 'h', 'The total exists only for the whole group.'],
          ['Only ferries of Blue Star', 'w', 'Every booking knows its company.'],
          ['Only islands with an average of 4 stars or more', 'h', 'An average belongs to a group.'],
          ['Only bookings with 2 seats or more', 'w', 'This is about one booking at a time.'],
        ] },
      { kind: 'gaps', title: 'Seats per company', task: 'How many seats did each company sell? The best one first.', lang: 'sql',
        code: 'SELECT company, [[SUM]](seats) [[AS]] total\nFROM sales\n[[GROUP BY]] company\n[[ORDER BY]] total [[DESC]];', extra: ['COUNT', 'WHERE'],
        hints: ['Add up the seats, do not count the rows.', 'Give the new column its name.', 'One row per company.', 'Now sort.', 'The largest number first.'] },
    ],
  },

  sql05: {
    motion: {
      title: 'Split the table, join it again', before: 'Put it together again: JOIN',
      html: `<div class="ke-old"><div>Naxos · 2 seats · Eleni · <b>eleni@old</b></div><div>Andros · 2 seats · Eleni · <b>eleni@old</b></div><div>Paros · 3 seats · Ioanna · <b>ioanna@…</b></div></div><div class="ke-two"><div><small>customers</small><div class="ke-c1"><i>1</i> Eleni · <b class="ke-m">eleni@old</b></div><div class="ke-c2"><i>2</i> Ioanna · <b>ioanna@…</b></div></div><div><small>bookings</small><div class="ke-b1">Naxos · 2 seats · <i>1</i></div><div class="ke-b2">Andros · 2 seats · <i>1</i></div><div class="ke-b3">Paros · 3 seats · <i>2</i></div></div></div><div class="mv-out ke-out">…</div>`,
      css: `& { width: min(25rem, 78vw); margin: 0 auto; font-size: .86rem; } .ke-old, .ke-two > div { display: grid; gap: .3rem; align-content: start; } .ke-old > div, .ke-two > div > div { padding: .4rem .6rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); } .ke-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: .8rem; margin: .9rem 0; opacity: 0; } .ke-two i { display: inline-block; font-style: normal; font-weight: 700; min-width: 1.2rem; text-align: center; border-radius: 5px; background: var(--accent-soft); color: var(--m3-on-primary-container); } .ke-out { text-align: center; }`,
      steps: [
        { say: 'One table for everything. Eleni’s email stands in two rows, once for each booking.', text: { '.ke-out': 'One row = a booking and a customer' }, on: ['.ke-old'] },
        { say: 'Split it: each customer gets one row and a number, the primary key.', set: { '.ke-two': 'opacity:1' }, text: { '.ke-out': 'customers: one row = one customer' }, on: ['.ke-c1', '.ke-c2'] },
        { say: 'A booking holds only this number. It is the foreign key: “the customer is number 1”.', text: { '.ke-out': 'bookings: one row = one booking' }, on: ['.ke-b1', '.ke-b2'] },
        { say: 'Eleni has a new email. You change one cell, in one place. In the old table, you would have to find every row.', set: { '.ke-old': 'opacity:.35' }, text: { '.ke-m': 'eleni@new', '.ke-out': 'UPDATE: 1 row' }, on: ['.ke-c1'] },
        { say: '`JOIN` takes the first booking, looks for the customer with the same number, and puts the two side by side.', text: { '.ke-out': 'Naxos · 2 seats · Eleni · eleni@new' }, on: ['.ke-b1', '.ke-c1'] },
        { say: 'Then the next booking, with the same customer again. The new email is there too, although nobody touched the booking.', text: { '.ke-out': 'Andros · 2 seats · Eleni · eleni@new' }, on: ['.ke-b2', '.ke-c1'] },
        { say: 'And the last one, with customer 2. The result looks like the old table, but every fact is stored only once.', text: { '.ke-out': 'Paros · 3 seats · Ioanna · ioanna@…' }, on: ['.ke-b3', '.ke-c2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does the foreign key go?', task: 'Think: who has many of the other?',
        groups: [['a', 'Into the first table'], ['b', 'Into the second table'], ['c', 'Into a table in between']],
        items: [
          ['`bookings` and `customers`', 'a', 'A customer has many bookings, so each booking points to its customer.'],
          ['`companies` and `boats`', 'b', 'A company has many boats, so each boat points to its company.'],
          ['`students` and `courses`', 'c', 'A student takes many courses, and a course has many students.'],
          ['`comments` and `photos`', 'a', 'A photo has many comments, so each comment points to its photo.'],
          ['`recipes` and `ingredients`', 'c', 'A recipe needs many ingredients, and one ingredient is in many recipes.'],
        ] },
      { kind: 'gaps', title: 'Bookings with names', task: 'Connect each booking with its customer.', lang: 'sql',
        code: 'SELECT customers.name, bookings.day\nFROM bookings\n[[JOIN]] customers [[ON]] customers.[[id]] = bookings.[[customer_id]];', extra: ['name', 'WITH'],
        hints: ['Which word puts two tables side by side?', 'Which word comes before the condition?', 'The primary key of the customer.', 'The foreign key in the booking.'] },
    ],
  },
});
