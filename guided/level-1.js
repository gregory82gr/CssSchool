/* Guided parts of the Level 1 chapters: one animation and one warm-up per chapter.
   They are added to a chapter when it is drawn; the chapter itself lives in CHAPTERS in index.html.
   If this file does not load, the chapters work without them.

   GUIDED[chapter id] = { motion, warmup }

   motion  An animation in steps, or an array of several.
     title    what it shows
     before   where it goes: the text of the heading it comes before, or '@type' for the first block of that type
     html     the stage. Shared pieces: mv-row, mv-box, mv-page (always white, like a web page), mv-screen (a small white screen that cuts off what sticks out), mv-tag, mv-out
     css      styles of this stage only (nested, so start selectors with & or a class)
     code     optional code beside the stage, with lang
     steps    [{ say, set, text, on, lines }]
                say    one or two sentences: what happens now
                set    { selector: 'css declarations' }  stays on in the next steps
                text   { selector: 'new text' }          stays in the next steps
                on     [selectors] to highlight in this step only
                lines  [numbers] of the code to highlight in this step, from 1

   warmup  Short tasks without typing, before the exercises.
     { kind: 'order', title, task, items: [[text, hint that leads to it]] }        tap what comes next
     { kind: 'sort',  title, task, groups: [[key, label]], items: [[text, key, why]] }
     { kind: 'gaps',  title, task, lang, code with [[answer]], extra: [wrong words], hints: [one per gap] }

   In say, task, hints and items: `code` becomes code and **word** becomes bold. Everything else is plain text.
   tools/check-guided.cjs checks all of it in a real browser. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part A · HTML foundations ---------- */
  ch01: {
    motion: {
      title: 'From a tap to a page', before: 'Three languages, three jobs',
      html: `<div class="mv-row far"><div class="mv-box browser">📱<small>Browser</small></div><div class="mv-box server">🗄️<small>Server</small></div>
          <span class="mv-tag packet">example.com?</span></div>
        <div class="mv-page draw"><b class="a">Shopping list</b><span class="b">• Bread</span><span class="b2">• Milk</span><span class="c">🐱</span></div>`,
      css: `.far { position: relative; justify-content: space-between; }
        .packet { position: absolute; top: 50%; left: 5.1rem; translate: 0 -50%; opacity: 0; }
        .draw { width: 11rem; min-height: 8.2rem; margin: 1rem auto 0; display: grid; gap: .2rem; align-content: start; }
        .draw > * { opacity: 0; translate: 0 .5rem; } .a { font-size: 1.15rem; } .c { font-size: 1.8rem; line-height: 1.2; }`,
      steps: [
        { say: 'You type an address or tap a link. The browser now has a question: “may I have this page?”', set: { '.packet': 'opacity:1' }, on: ['.browser'] },
        { say: '**You ask.** The question travels over the internet to a server, a computer that keeps the files of the site.', set: { '.packet': 'left:calc(100% - 4.6rem);translate:-100% -50%' }, on: ['.server'] },
        { say: '**The server answers.** It sends back a text file, usually `index.html`.', set: { '.packet': 'left:5.1rem;translate:0 -50%' }, text: { '.packet': 'index.html' }, on: ['.browser'] },
        { say: '**The browser reads** the file from top to bottom, and starts to draw: first the heading, then the list.', set: { '.packet': 'opacity:0', '.a': 'opacity:1;translate:0 0', '.b': 'opacity:1;translate:0 0;transition-delay:.3s', '.b2': 'opacity:1;translate:0 0;transition-delay:.6s' } },
        { say: 'It finds an image in the HTML, so it asks the server again, this time for the image file.', set: { '.packet': 'opacity:1;left:calc(100% - 4.6rem);translate:-100% -50%' }, text: { '.packet': 'cat.jpg?' }, on: ['.server'] },
        { say: '**The browser draws** the image too. The page is ready, in less than a second.', set: { '.packet': 'left:5.1rem;translate:0 -50%', '.c': 'opacity:1;translate:0 0;transition-delay:.4s' }, text: { '.packet': 'cat.jpg' }, on: ['.draw'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Three languages, three jobs', task: 'Which language does each job?',
        groups: [['html', 'HTML'], ['css', 'CSS'], ['js', 'JavaScript']],
        items: [
          ['This text is the main heading', 'html', 'HTML says what each part of the page is.'],
          ['Headings are dark blue', 'css', 'Colours are part of the look.'],
          ['A menu opens when you tap a button', 'js', 'Something happens, so it is behaviour.'],
          ['These three lines are a list', 'html', 'A list is structure.'],
          ['More space between the paragraphs', 'css', 'Spacing is part of the look.'],
          ['A form checks your answers', 'js', 'The page reacts to what you do.'],
        ] },
      { kind: 'gaps', title: 'Close every tag', task: 'Tap the missing pieces. Close the inner element before the outer one.', lang: 'html',
        code: '<p>This is <b>very important[[</b>]][[</p>]]\n<a [[href]]="https://example.com">Visit the example site</a>', extra: ['<b>', 'src'],
        hints: ['The bold element started last. Which tag closes it?', 'Now close the paragraph.', 'Which attribute says where a link goes?'] },
    ],
  },

  ch02: {
    motion: {
      title: 'One line that makes a phone honest', before: 'The title',
      html: `<div class="handset"><div class="screen"><div class="doc"><b>Fresh bread every morning</b><span>Our bakery is open from 7 am. Come and try our olive bread, our cheese pies and our famous koulouri.</span></div></div></div>
        <div class="mv-out width">?</div>`,
      css: `& { text-align: center; }
        .handset { width: 10.5rem; height: 13rem; margin: 0 auto .7rem; border: .45rem solid #2b2f3a; border-radius: 1.3rem; overflow: hidden; background: #fff; text-align: left; }
        .doc { width: 26.4rem; padding: 1.5rem; scale: .364; transform-origin: 0 0; display: grid; gap: .5rem; color: #1b1f2a; line-height: 1.4; }
        .doc b { font-size: 1.25rem; } .screen { width: 9.6rem; }`,
      lang: 'html', code: '<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n</head>',
      steps: [
        { say: 'First, a page **without** the viewport line. The phone does its old trick: it pretends to be 980 pixels wide.', text: { '.width': 'The phone pretends: 980px' }, on: ['.width'] },
        { say: 'The whole page is drawn at that width and shrunk to fit. The text is there, but it is tiny.', on: ['.handset'] },
        { say: 'Now add the viewport line. `width=device-width` says: “use your real width”.', lines: [3], set: { '.doc': 'width:9.6rem;padding:.6rem;scale:1' }, text: { '.width': 'The real width: 360px' }, on: ['.width'] },
        { say: 'The text has a normal size, and it wraps to fit the screen. The words did not change: only the width the phone uses.', lines: [3], on: ['.handset'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Head or body?', task: 'Information about the page goes in the head. The page itself goes in the body.',
        groups: [['head', 'In the head'], ['body', 'In the body']],
        items: [
          ['`<title>My first page</title>`', 'head', 'The title is shown on the browser tab, not on the page.'],
          ['`<h1>Hello!</h1>`', 'body', 'The reader sees it on the page.'],
          ['`<meta charset="utf-8">`', 'head', 'It tells the browser how to read the file.'],
          ['`<p>We open at 7 am.</p>`', 'body', 'It is content.'],
          ['The viewport line', 'head', 'It tells phones which width to use.'],
        ] },
      { kind: 'order', title: 'Build the skeleton', task: 'Tap the lines in the order they have in the file.',
        items: [
          ['`<!DOCTYPE html>`', 'The very first line tells the browser to use modern rules.'],
          ['`<html lang="en">`', 'Next comes the root element, which holds everything.'],
          ['`<head>`', 'Before the content comes the information about the page.'],
          ['`<title>My first page</title>`', 'The head is open. What goes inside it?'],
          ['`</head>`', 'The head is complete, so close it.'],
          ['`<body>`', 'Now open the part that the reader sees.'],
          ['`<h1>Hello!</h1>`', 'The body is open. Add some content.'],
        ] },
    ],
  },

  ch03: {
    motion: {
      title: 'What happens to your spaces', before: 'Emphasis: strong and em',
      html: `<div class="mv-tag">Your code</div><div class="src">Fresh<i class="s">····</i>bread<i class="nl">↵</i><br class="br">every<i class="s">···</i>morning,<i class="nl">↵</i><br class="br">since 1982</div>
        <div class="mv-tag">In the browser</div><div class="mv-page out"><span>Fresh bread every morning, since 1982</span></div>`,
      css: `.src { font-family: var(--mono); font-size: .95rem; line-height: 1.7; min-height: 5.4rem; margin: .4rem 0 1rem; }
        .src i { font-style: normal; color: var(--accent); font-weight: 700; border-radius: 4px; } .src .is-on { background: var(--accent-soft); }
        .out { width: 100%; max-width: 21rem; margin-top: .4rem; min-height: 6rem; } .out span { opacity: 0; }`,
      steps: [
        { say: 'Here is some text in an HTML file. The dots are spaces, and ↵ is a new line. There are too many of both.' },
        { say: 'Many spaces in a row become **one** space.', text: { '.s': '·' }, on: ['.s'] },
        { say: 'A new line in your code becomes a space too.', text: { '.nl': '·' }, on: ['.nl'] },
        { say: 'So the browser shows one ordinary sentence.', set: { '.out span': 'opacity:1' }, on: ['.out'] },
        { say: 'On a narrow screen the browser chooses new places to break the line. You wrote the text once, and it fits every width.', set: { '.out': 'width:9rem' }, on: ['.out'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'Read the outline', task: 'Tap the headings in the order of a good outline: one h1, and no skipped levels.',
        items: [
          ['`<h1>` Athens Bakery', 'What is the whole page about?'],
          ['`<h2>` Our bread', 'The first big section. It is about food.'],
          ['`<h3>` Olive bread', 'One kind of bread, inside that section.'],
          ['`<h2>` Opening hours', 'A new big section, back at level 2.'],
        ] },
      { kind: 'sort', title: 'Which element fits?', task: 'Choose by meaning, not by look.',
        groups: [['ul', '<ul>'], ['ol', '<ol>'], ['strong', '<strong>'], ['br', '<br>']],
        items: [
          ['The steps of a recipe', 'ol', 'The order matters, so the list has numbers.'],
          ['The ingredients of a recipe', 'ul', 'The order does not matter.'],
          ['A safety warning inside a sentence', 'strong', 'It is important, not only bold.'],
          ['The lines of a postal address', 'br', 'Here the line breaks are part of the content.'],
          ['Directions from the port to the hotel', 'ol', 'You follow them one after the other.'],
        ] },
    ],
  },

  ch04: {
    motion: {
      title: 'Follow a relative path', before: 'Other kinds of links',
      html: `<div class="path"><span class="p1">../</span><span class="p2">images/</span><span class="p3">bread.svg</span></div>
        <div class="tree"><div class="t root">📁 my-site/</div><div class="t l1 index">📄 index.html</div><div class="t l1 images">📁 images/</div><div class="t l2 bread">🖼️ bread.svg</div><div class="t l1 shop">📁 shop/</div><div class="t l2 order">📄 order.html</div><span class="walk">👣</span></div>`,
      css: `.path { font: 700 1.15rem var(--mono); text-align: center; margin-bottom: .8rem; } .path span { padding: .1rem .15rem; border-radius: 6px; }
        .tree { position: relative; width: 16rem; max-width: 100%; margin: 0 auto; font-family: var(--mono); font-size: .92rem; }
        .t { height: 2rem; display: flex; align-items: center; padding: 0 .5rem; border-radius: 8px; } .l1 { margin-left: 1.3rem; } .l2 { margin-left: 2.6rem; }
        .walk { position: absolute; right: .4rem; top: 10.2rem; font-size: 1.1rem; }`,
      steps: [
        { say: 'You are writing `shop/order.html`, and you want to show `bread.svg`. A relative path starts from the file you are in.', on: ['.order'] },
        { say: '`../` means “the folder above”. You leave `shop/` and stand in `my-site/`.', set: { '.walk': 'top:.2rem' }, on: ['.p1', '.root'] },
        { say: '`images/` goes down into that folder.', set: { '.walk': 'top:4.2rem' }, on: ['.p2', '.images'] },
        { say: '`bread.svg` is the file. You have arrived.', set: { '.walk': 'top:6.2rem' }, on: ['.p3', '.bread'] },
        { say: 'From `index.html` the walk is shorter: you already stand in `my-site/`, so the path has no `../`.', set: { '.walk': 'top:2.2rem', '.p1': 'opacity:.15' }, on: ['.index', '.p2', '.p3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What does this link do?', task: 'Look at the start of each `href`.',
        groups: [['site', 'Another website'], ['own', 'Your own site'], ['page', 'Same page'], ['app', 'Phone or email']],
        items: [
          ['`https://www.visitgreece.gr`', 'site', 'A full address, so it is an absolute path.'],
          ['`menu.html`', 'own', 'A relative path to a file in the same folder.'],
          ['`#contact`', 'page', 'It jumps to the element with that id.'],
          ['`tel:+302101234567`', 'app', 'One tap calls the number.'],
          ['`../index.html`', 'own', 'One folder up, in your own site.'],
          ['`mailto:info@example.com`', 'app', 'It opens a new email.'],
        ] },
      { kind: 'gaps', title: 'An image from the shop folder', task: 'This page is `shop/order.html`. Complete the image. It is a photo of a product.', lang: 'html',
        code: '<img [[src]]="[[../]]images/bread.svg"\n     alt="[[Olive bread with a dark crust]]"\n     width="300" height="200">', extra: ['href', 'image of bread', './'],
        hints: ['Which attribute says which file to show?', 'The images folder is not inside shop. How do you go one folder up?', 'Describe what someone would need to know. Do not say that it is an image.'] },
    ],
  },

  ch05: {
    motion: {
      title: 'From boxes to meaning', before: 'Block and inline',
      html: `<div class="plan"><div class="z top">div</div><div class="z menu">div</div><div class="z core">div</div><div class="z side">div</div><div class="z foot">div</div></div>`,
      css: `.plan { position: relative; width: 17rem; max-width: 100%; height: 15rem; margin: 0 auto; font: 600 .88rem var(--mono); }
        .z { position: absolute; display: grid; place-items: center; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); left: 0; width: 100%; height: 2.4rem; }
        .top { top: 0; } .menu { top: 2.7rem; } .core { top: 5.4rem; height: 4rem; } .side { top: 9.7rem; } .foot { top: 12.4rem; }`,
      steps: [
        { say: 'A page made of five boxes. Each one is a `div`, so nothing says what the boxes are for.' },
        { say: 'The top box introduces the site: `header`. The main links go in `nav`.', text: { '.top': '<header>', '.menu': '<nav>' }, on: ['.top', '.menu'] },
        { say: 'The reason this page exists is `main`. There is only one per page.', text: { '.core': '<main>' }, on: ['.core'] },
        { say: 'Related tips go in `aside`, and the contact details in `footer`. It looks the same, but now people and programs know what each part is.', text: { '.side': '<aside>', '.foot': '<footer>' }, on: ['.side', '.foot'] },
        { say: 'This is the order on a phone: one under the other. On a wide screen, CSS can move `aside` beside `main`. The HTML does not change.', set: { '.core': 'width:64%;height:6.7rem', '.side': 'left:67%;width:33%;top:5.4rem;height:6.7rem' }, on: ['.core', '.side'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Name the parts', task: 'Which element fits each part of a news site?',
        groups: [['header', '<header>'], ['nav', '<nav>'], ['article', '<article>'], ['aside', '<aside>'], ['footer', '<footer>']],
        items: [
          ['The logo and the site name', 'header', 'The introduction of the page.'],
          ['Links to Home, Sport and Weather', 'nav', 'The main links for moving around.'],
          ['One news story', 'article', 'You could share it on its own.'],
          ['A box of related links', 'aside', 'Related, but not essential.'],
          ['Copyright and contact details', 'footer', 'They close the page.'],
        ] },
      { kind: 'sort', title: 'Block or inline?', task: 'Does it take a whole line, or does it flow inside the text?',
        groups: [['block', 'Block'], ['inline', 'Inline']],
        items: [
          ['`<p>`', 'block', 'A paragraph starts on a new line.'],
          ['`<a>`', 'inline', 'A link sits inside a sentence.'],
          ['`<strong>`', 'inline', 'It marks words inside the text.'],
          ['`<section>`', 'block', 'All the landmarks are blocks.'],
          ['`<h1>`', 'block', 'A heading takes the whole line.'],
          ['`<span>`', 'inline', 'The small inline cousin of `div`.'],
        ] },
    ],
  },

  /* ---------- Part B · CSS foundations ---------- */
  ch06: {
    motion: {
      title: 'The browser reads your CSS', before: 'When CSS has a mistake',
      html: `<div class="mv-page doc"><div class="h">Athens Bakery</div><div class="t">Fresh bread every morning.</div></div>`,
      css: `.doc { width: 100%; max-width: 20rem; min-height: 8rem; margin: 0 auto; } .h { font: 700 1.6rem/1.3 Georgia, "Times New Roman", serif; color: #000; margin-bottom: .5rem; } .t { font-family: Georgia, "Times New Roman", serif; }`,
      lang: 'css', code: 'body {\n  background: cornsilk;\n}\nh1 {\n  color: navy;\n  text-align: center;\n}\nh1 {\n  color: chocolate;\n}',
      steps: [
        { say: 'Before your CSS, the page already has a look: the browser’s **default styles** make the heading big, bold and black.' },
        { say: 'The browser reads your CSS from the top. The first rule finds `body` and changes its background.', lines: [1, 2, 3], set: { '.doc': 'background:cornsilk' }, on: ['.doc'] },
        { say: 'The next rule finds the `h1` and makes it navy.', lines: [4, 5], set: { '.h': 'color:navy' } },
        { say: 'The same rule has a second declaration: the text moves to the centre.', lines: [6], set: { '.h': 'text-align:center' } },
        { say: 'Another rule for the `h1`, with a different colour. It comes **later**, so it wins. The heading stays centred, because nothing changed that.', lines: [8, 9, 10], set: { '.h': 'color:chocolate' } },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'Your first rule', task: 'Make every `h1` navy and centred.', lang: 'css',
        code: '[[h1]] {\n  [[color]]: navy[[;]]\n  text-align: [[center]];\n}', extra: ['colour', 'centre', ':'],
        hints: ['Which elements should change?', 'CSS uses American English.', 'What ends every declaration?', 'American English again.'] },
      { kind: 'sort', title: 'Will it work?', task: 'The browser skips what it does not understand. Find the lines that do nothing.',
        groups: [['ok', 'It works'], ['skip', 'It is skipped']],
        items: [
          ['`color: red;`', 'ok', 'Property, colon, value, semicolon.'],
          ['`colour: red;`', 'skip', 'The property is spelled `color`.'],
          ['`font-size 20px;`', 'skip', 'The colon is missing.'],
          ['`text-align: center;`', 'ok', 'This one is correct.'],
          ['`bakground: gold;`', 'skip', 'It should be `background`.'],
        ] },
    ],
  },

  ch07: {
    motion: {
      title: 'Which elements does it select?', before: 'Classes make components',
      html: `<div class="rule mv-out">p</div><div class="els"><div class="e e1">&lt;h1&gt;</div><div class="e e2">&lt;h2&gt;</div><div class="e e3">&lt;p&gt;</div><div class="e e4">&lt;p class="note"&gt;</div><div class="e e5">&lt;li class="note"&gt;</div><div class="e e6">&lt;p id="hours"&gt;</div></div>`,
      css: `.rule { font: 700 1.2rem var(--mono); text-align: center; margin-bottom: .8rem; }
        .els { display: grid; grid-template-columns: repeat(auto-fit, minmax(9.2rem, 1fr)); gap: .5rem; } .e { font: .88rem var(--mono); padding: .6rem .5rem; text-align: center; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); }`,
      steps: [
        { say: 'Six elements on a page. A **type** selector is the name of an element: `p` selects every paragraph, with or without a class.', on: ['.e3', '.e4', '.e6'] },
        { say: 'A **class** selector starts with a dot. `.note` selects every element with that class, of any type.', text: { '.rule': '.note' }, on: ['.e4', '.e5'] },
        { say: '`p.note`, without a space, asks for both: a paragraph that also has the class.', text: { '.rule': 'p.note' }, on: ['.e4'] },
        { say: 'An **id** selector starts with a hash. An id is unique, so it selects one element.', text: { '.rule': '#hours' }, on: ['.e6'] },
        { say: 'A comma makes a **group**: this rule is for both kinds of heading.', text: { '.rule': 'h1, h2' }, on: ['.e1', '.e2'] },
        { say: 'And without the dot? `note` looks for a `<note>` element. There is none, so nothing is selected. This is a very common mistake.', text: { '.rule': 'note' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does .card match?', task: 'The rule is `.card { … }`. Which elements get its styles?',
        groups: [['yes', 'Yes'], ['no', 'No']],
        items: [
          ['`<div class="card">`', 'yes', 'It has exactly this class.'],
          ['`<div class="Card">`', 'no', 'Class names are case-sensitive.'],
          ['`<li class="card sale">`', 'yes', 'It has two classes, and one of them is `card`.'],
          ['`<div id="card">`', 'no', 'That is an id. Its selector is `#card`.'],
          ['`<p class="cards">`', 'no', '`cards` is another class.'],
        ] },
      { kind: 'gaps', title: 'Choose the selector', task: 'Complete the three selectors.', lang: 'css',
        code: '/* every element with class="price" */\n[[.price]] { font-weight: bold; }\n\n/* the one element with id="hours" */\n[[#hours]] { color: navy; }\n\n/* both h1 and h2 */\n[[h1, h2]] { color: chocolate; }', extra: ['price', '.hours', 'h1 h2'],
        hints: ['Which sign stands in front of a class?', 'Which sign stands in front of an id?', 'What separates the selectors in a group?'] },
    ],
  },

  ch08: {
    motion: {
      title: 'A pixel box and a percent box on a shrinking screen', before: 'Why rem for text',
      html: `<div class="scr"><div class="lab">Desktop · 1000px</div><div class="bx px">500px</div><div class="bx pc">90%</div></div>`,
      css: `.scr { width: 17.5rem; max-width: 100%; height: 10.5rem; margin: 0 auto 0 0; border: 3px solid #2b2f3a; border-radius: 10px; background: #fff; color: #1b1f2a; padding: 0; }
        .lab { font-size: .76rem; padding: .4rem .3rem; text-align: center; white-space: nowrap; height: 2rem; }
        .bx { height: 2.6rem; margin-bottom: .8rem; display: grid; place-items: center; border-radius: 6px; font: 700 .9rem var(--mono); color: #fff; }
        .px { width: 8.75rem; background: #b3401a; } .pc { width: 90%; background: #1e6b3a; margin-inline: auto; }`,
      steps: [
        { say: 'A desktop screen, 1000 pixels wide, drawn small. One box is `500px` wide, the other is `90%`. Both fit.' },
        { say: 'The screen gets narrower. The percent box follows it. The pixel box does not move.', set: { '.scr': 'width:11rem' }, text: { '.lab': 'Tablet · 630px' }, on: ['.pc'] },
        { say: 'On a 360 pixel phone, the 500 pixel box sticks out. The reader has to scroll sideways.', set: { '.scr': 'width:6.6rem' }, text: { '.lab': 'Phone · 360px' }, on: ['.px'] },
        { say: 'Add `max-width: 100%` to the pixel box: it is 500 pixels where there is room, and it shrinks where there is not.', set: { '.px': 'max-width:100%' }, text: { '.px': 'max 100%' }, on: ['.px'] },
        { say: 'Back on the desktop, it is 500 pixels wide again. One rule, right on every screen.', set: { '.scr': 'width:17.5rem' }, text: { '.lab': 'Desktop · 1000px', '.px': '500px' }, on: ['.px'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which unit when?', task: 'Choose a good unit for each job.',
        groups: [['rem', 'rem'], ['pc', '%'], ['px', 'px'], ['ch', 'ch']],
        items: [
          ['The font size of the text', 'rem', 'It follows the size the reader has chosen.'],
          ['A column that is half of its container', 'pc', 'Measured against the parent.'],
          ['A thin border', 'px', 'A small, fixed detail.'],
          ['The longest line of an article', 'ch', 'It counts characters.'],
          ['The space around a card’s text', 'rem', 'Good for spacing too.'],
        ] },
      { kind: 'gaps', title: 'A box that can shrink', task: 'The box is 700 pixels on a desktop, but it may shrink on a phone. Its text is the default size, and its background is black, half see-through.', lang: 'css',
        code: '.offer {\n  [[max-width]]: 700px;\n  font-size: [[1rem]];\n  background: rgb(0 0 0 / [[50%]]);\n}', extra: ['width', '1%', '500px'],
        hints: ['“At most 700 pixels”: which property says that?', 'The root font size, once.', 'Half see-through.'] },
    ],
  },

  ch09: {
    motion: {
      title: 'The browser walks down the font stack', before: 'Size and weight',
      html: `<div class="st"><span class="f f1">"Segoe UI"</span><span class="f f2">Roboto</span><span class="f f3">Helvetica</span><span class="f f4">sans-serif</span></div><div class="mv-out device">💻 A Windows computer</div><div class="mv-page smp">Good morning, Naxos</div>`,
      css: `.st { display: grid; gap: .35rem; width: 13rem; margin: 0 auto .8rem; } .f { font: 600 .92rem var(--mono); padding: .35rem .7rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); }
        .device { text-align: center; } .smp { margin-top: .6rem; text-align: center; font: 600 1.2rem system-ui, sans-serif; opacity: 0; }`,
      steps: [
        { say: 'A font stack is a list of wishes. The browser starts at the top and asks: “does this device have this font?”' },
        { say: 'On a Windows computer, the first one is there. The browser uses it and stops looking.', set: { '.smp': 'opacity:1' }, on: ['.f1', '.device'] },
        { say: 'On an Android phone there is no Segoe UI, so the browser tries the next name. Roboto is there.', set: { '.f1': 'opacity:.4;text-decoration:line-through' }, text: { '.device': '📱 An Android phone' }, on: ['.f2', '.device'] },
        { say: 'On another device, none of the names is there.', set: { '.f2': 'opacity:.4;text-decoration:line-through', '.f3': 'opacity:.4;text-decoration:line-through', '.smp': 'opacity:.2' }, text: { '.device': '🖥️ Another device' }, on: ['.device'] },
        { say: 'That is why the last item is a **generic family**. Every device has some font without feet for `sans-serif`.', set: { '.smp': 'opacity:1' }, on: ['.f4'] },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'Comfortable text', task: 'Complete good settings for the text of an article.', lang: 'css',
        code: 'article {\n  font-family: Roboto, Arial, [[sans-serif]];\n  font-size: [[1rem]];\n  line-height: [[1.6]];\n  max-width: [[65ch]];\n}', extra: ['"sans-serif"', '10px', '200ch'],
        hints: ['The stack ends with a generic family, without quotes.', 'Never smaller than this on a phone.', 'A number without a unit gives the lines room to breathe.', 'About 45 to 75 characters in a line.'] },
      { kind: 'sort', title: 'Helpful or harmful?', task: 'Is each choice good for the reader?',
        groups: [['good', 'Good'], ['bad', 'Bad']],
        items: [
          ['Body text of 12px on a phone', 'bad', 'People have to zoom in. Use at least `1rem`.'],
          ['Line height 1.6 for paragraphs', 'good', 'Between 1.5 and 1.7 is easy to read.'],
          ['No underline on links inside paragraphs', 'bad', 'The underline shows that the text is a link.'],
          ['`overflow-wrap: anywhere` for a long web address', 'good', 'The address can break, so the phone does not scroll sideways.'],
          ['Four different web fonts', 'bad', 'Each one is a file to download. Use one or two families.'],
        ] },
    ],
  },

  ch10: {
    motion: {
      title: 'The box grows, layer by layer', before: 'Margins: centring and collapsing',
      html: `<div class="area"><div class="mar"><div class="box"><div class="con">content</div></div></div></div><div class="mv-out sum">300px</div>`,
      css: `.area { height: 12rem; display: grid; place-items: center; }
        .mar { background: repeating-linear-gradient(45deg, transparent 0 6px, color-mix(in srgb, var(--muted) 30%, transparent) 6px 8px); border-radius: 4px; }
        .box { box-sizing: content-box; width: 150px; background: #ffd98a; border: 0 solid #a34a12; }
        .con { background: #bfe3ff; color: #14202b; height: 3.4rem; display: grid; place-items: center; font: 600 .9rem var(--mono); } .sum { text-align: center; }`,
      lang: 'css', code: '.box {\n  width: 300px;\n  padding: 20px;\n  border: 5px solid brown;\n  margin: 30px;\n  box-sizing: border-box;\n}',
      steps: [
        { say: 'The **content**: `width` sets how wide it is. (The drawing is half size.)', lines: [2], on: ['.sum'] },
        { say: '**Padding** adds space inside the box, on every side. It shows the background colour of the box.', lines: [3], set: { '.box': 'padding:10px' }, text: { '.sum': '300 + 20 + 20 = 340px' }, on: ['.sum'] },
        { say: 'The **border** goes around the padding, 5 pixels on each side.', lines: [4], set: { '.box': 'border-width:2.5px' }, text: { '.sum': '340 + 5 + 5 = 350px' }, on: ['.sum'] },
        { say: 'The **margin** is outside: it keeps other boxes away. It is always transparent, and it does not count in the size of the box.', lines: [5], set: { '.mar': 'padding:15px' }, text: { '.sum': 'the box is still 350px' }, on: ['.sum'] },
        { say: 'You asked for 300 and got 350. With `border-box`, `width` means the whole box: the content shrinks, and the box is 300 pixels.', lines: [6], set: { '.box': 'width:125px' }, text: { '.sum': '5 + 20 + 250 + 20 + 5 = 300px' }, on: ['.sum'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'From the inside out', task: 'Tap the four layers, starting in the middle.',
        items: [
          ['Content', 'What is the box for? The text or image itself.'],
          ['Padding', 'The space inside the box, around the content.'],
          ['Border', 'The line around the padding.'],
          ['Margin', 'The space outside, between this box and the others.'],
        ] },
      { kind: 'gaps', title: 'Short forms', task: 'Centre the card, count the padding in its width, and use the short forms.', lang: 'css',
        code: '.card {\n  max-width: 30rem;\n  /* nothing above and below, equal space left and right */\n  margin: [[0 auto]];\n  /* 1rem above and below, 2rem left and right */\n  padding: [[1rem 2rem]];\n  box-sizing: [[border-box]];\n}', extra: ['auto 0', '2rem 1rem', 'content-box'],
        hints: ['With two values, the first is for top and bottom.', 'First top and bottom, then left and right.', 'Which value makes the width include padding and border?'] },
    ],
  },

  ch11: {
    motion: {
      title: 'A plain box becomes a card', before: '@buildalong',
      html: `<div class="desk"><div class="c"><div class="im"></div><b>Naxos in June</b><span>Seven nights by the sea</span></div></div>`,
      css: `.desk { background: #eef1f6; border-radius: 10px; display: grid; place-items: center; min-height: 13.5rem; }
        .c { width: 12.5rem; padding: 1rem; background: #eef1f6; color: #1b1f2a; border: 0 solid #c4cbd8; display: grid; justify-items: center; gap: .3rem; text-align: center; font-size: .92rem; } .c b { font-size: 1.1rem; }
        .im { width: 4.4rem; height: 4.4rem; background: #8fa3b8; }`,
      lang: 'css', code: '.card {\n  background: white;\n  border: 1px solid #c4cbd8;\n  border-radius: 16px;\n  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);\n}\n.photo {\n  background: linear-gradient(gold, teal);\n  border-radius: 50%;\n}',
      steps: [
        { say: 'Some content with padding. It has no edge, so it is hard to see where the card ends.' },
        { say: 'A **background** separates it from the page.', lines: [2], set: { '.c': 'background:#fff' } },
        { say: 'A thin **border**: width, style and colour. Without a style, there is no border at all.', lines: [3], set: { '.c': 'border-width:1px' } },
        { say: '`border-radius` makes the corners round.', lines: [4], set: { '.c': 'border-radius:16px' } },
        { say: 'A soft **shadow** lifts the card from the page: no sideways move, a little down, a big blur, 15% black.', lines: [5], set: { '.c': 'box-shadow:0 4px 12px rgb(0 0 0 / 15%)' } },
        { say: 'A **gradient** is a background drawn by CSS, with no file to download. And `50%` turns a square into a circle.', lines: [8, 9], set: { '.im': 'background:linear-gradient(gold,teal);border-radius:50%' } },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'The image rule', task: 'Complete the rule you will write in every stylesheet.', lang: 'css',
        code: 'img {\n  [[max-width]]: 100%;\n  height: [[auto]];\n  display: [[block]];\n}', extra: ['min-width', '100%', 'inline'],
        hints: ['Never wider than its container.', 'The height follows the width, so the image keeps its shape.', 'This removes the small gap under images.'] },
      { kind: 'sort', title: 'Which property does it?', task: 'Match each effect with its property.',
        groups: [['radius', 'border-radius'], ['shadow', 'box-shadow'], ['size', 'background-size'], ['border', 'border']],
        items: [
          ['A round profile picture', 'radius', '`50%` on a square gives a circle.'],
          ['A card that looks lifted from the page', 'shadow', 'Soft and light looks best.'],
          ['A photo that fills the whole banner', 'size', 'With the value `cover`.'],
          ['A thin grey line around a button', 'border', 'Width, style and colour.'],
          ['A button shaped like a pill', 'radius', 'A very big value, such as `999px`.'],
        ] },
    ],
  },

  /* ---------- Part C · JavaScript first steps ---------- */
  js01: {
    motion: {
      title: 'One line of JavaScript, piece by piece', before: '@buildalong',
      html: `<div class="ln"><span class="a">document</span><span class="b">.querySelector('.today')</span><span class="c">.textContent</span> <span class="d">= 'Closed today'</span></div>
        <div class="mv-page doc"><b class="h">Athens Bakery</b><span class="t">Fresh bread every morning.</span><small class="f">12 Market Street</small></div>`,
      css: `.ln { font: 600 .92rem/2 var(--mono); text-align: center; margin-bottom: .8rem; } .ln span { padding: .15rem .1rem; border-radius: 6px; overflow-wrap: anywhere; }
        .doc { max-width: 18rem; margin: 0 auto; display: grid; gap: .4rem; border: 2px solid transparent; } .h { font-size: 1.2rem; } .doc > * { padding: .15rem .3rem; border-radius: 6px; }`,
      steps: [
        { say: 'Read the line from left to right, like a sentence. This is the page before it runs.' },
        { say: '`document` means “this page”. The search starts here.', on: ['.a', '.doc'] },
        { say: '`querySelector` finds the first element that matches a CSS selector: here, the one with the class `today`.', on: ['.b', '.t'] },
        { say: '`textContent` is the text inside that element.', on: ['.c', '.t'] },
        { say: 'The `=` puts the new text there. The page changes at once, without loading again.', text: { '.t': 'Closed today' }, on: ['.d', '.t'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Who does the job?', task: 'JavaScript changes the page, and CSS decides how the change looks.',
        groups: [['html', 'HTML'], ['css', 'CSS'], ['js', 'JavaScript']],
        items: [
          ['The page has a Menu button', 'html', 'The button is part of the structure.'],
          ['A tap adds the class `open` to the menu', 'js', 'It reacts to what you do.'],
          ['A menu with the class `open` is visible', 'css', 'How the class looks is the job of CSS.'],
          ['The button is green', 'css', 'A colour is part of the look.'],
          ['A message goes to the console', 'js', 'With `console.log()`.'],
        ] },
      { kind: 'gaps', title: 'Find it and change it', task: 'Change the text of the element with the class `today`, then give it the class `important`.', lang: 'js',
        code: "document.[[querySelector]]('[[.today]]').[[textContent]] = 'Closed today';\ndocument.querySelector('.today').[[classList]].add('important');", extra: ['today', 'textcontent', 'console'],
        hints: ['Which word finds an element?', 'Use a CSS selector for the class.', 'Capitals matter in JavaScript.', 'The list of classes of the element.'] },
    ],
  },

  js02: {
    motion: {
      title: 'Boxes with names', before: 'Good names',
      html: `<div class="mv-row bxs"><div class="v v1"><span class="lbl">name</span><span class="val x1">'Maria'</span><small>const 🔒</small></div><div class="v v2"><span class="lbl">visits</span><span class="val x2">3</span><small>let</small></div></div><div class="mv-out calc">waiting…</div>`,
      css: `.bxs { justify-content: center; gap: 1.2rem; } .v { width: 7.5rem; padding: .6rem .4rem; text-align: center; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); opacity: 0; translate: 0 -.8rem; display: grid; gap: .3rem; }
        .lbl { font: 700 .95rem var(--mono); } .val { font: 700 1.15rem var(--mono); padding: .4rem; border-radius: 8px; background: var(--accent-soft); } .calc { margin-top: 1rem; font-family: var(--mono); text-align: center; }`,
      lang: 'js', code: "const name = 'Maria';\nlet visits = 3;\n\nvisits = visits + 1;\nconsole.log(name, visits);",
      steps: [
        { say: '`const name` makes a box called name, and `=` puts the text Maria in it. A `const` stays closed: you cannot give it a new value.', lines: [1], set: { '.v1': 'opacity:1;translate:0 0' }, on: ['.v1'] },
        { say: '`let visits` makes a second box, with the number 3. A `let` can change later.', lines: [2], set: { '.v2': 'opacity:1;translate:0 0' }, on: ['.v2'] },
        { say: 'JavaScript does the right side first: take what is in visits, 3, and add 1.', lines: [4], text: { '.calc': '3 + 1 → 4' }, on: ['.calc'] },
        { say: 'Then `=` puts the answer in the box. The old value is gone.', lines: [4], text: { '.x2': '4' }, on: ['.v2'] },
        { say: 'To use a value, write the name of its box, without quotes.', lines: [5], text: { '.calc': 'Maria 4' }, on: ['.calc'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What kind of value?', task: 'Look for the quotes.',
        groups: [['str', 'String'], ['num', 'Number'], ['bool', 'Boolean']],
        items: [
          ["`'Crete'`", 'str', 'Text between quotes.'],
          ['`2.5`', 'num', 'No quotes, with a full stop for decimals.'],
          ['`true`', 'bool', 'The answer to a yes or no question.'],
          ["`'5'`", 'str', 'The quotes make it text, even if it looks like a number.'],
          ['`-10`', 'num', 'Numbers can be negative.'],
          ["`'false'`", 'str', 'With quotes it is only a word.'],
        ] },
      { kind: 'gaps', title: 'A small bill', task: 'The price never changes, the quantity does. Then turn the text from a form into a number.', lang: 'js',
        code: "[[const]] price = 12;\n[[let]] quantity = 1;\nquantity = quantity + 1;\nconst total = price [[*]] quantity;\n\nconst typed = '5';\nconst sum = [[Number]](typed) + 3;   // 8", extra: ['x', 'String', 'var'],
        hints: ['It never gets a new value.', 'It gets a new value on the next line.', 'The sign for “times” in JavaScript.', 'Without it, + joins the two and gives 53.'] },
    ],
  },

  js03: {
    motion: {
      title: 'A loop, one item at a time', before: 'From a list to HTML',
      html: `<div class="mv-row arr"><div class="i i0"><b>4</b><small>[0]</small></div><div class="i i1"><b>7.5</b><small>[1]</small></div><div class="i i2"><b>3</b><small>[2]</small></div><span class="ptr">▲<small>price</small></span></div><div class="mv-out tot">total: 0</div>`,
      css: `.arr { position: relative; justify-content: center; gap: .5rem; padding-bottom: 3.8rem; } .i { width: 4.5rem; padding: .7rem 0; text-align: center; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); display: grid; } .i b { font: 700 1.2rem var(--mono); }
        .ptr { position: absolute; bottom: .7rem; left: calc(50% - 5rem); translate: -50% 0; display: grid; text-align: center; line-height: 1.2; color: var(--accent); opacity: 0; font-weight: 700; } .tot { text-align: center; font: 700 1.1rem var(--mono); }`,
      lang: 'js', code: 'const prices = [4, 7.5, 3];\nlet total = 0;\n\nfor (const price of prices) {\n  total = total + price;\n}\nconsole.log(total);',
      steps: [
        { say: 'An array with three prices. The numbers in brackets are the indexes, and they start from 0. The total starts at 0 too.', lines: [1, 2], on: ['.tot'] },
        { say: 'The loop takes the first item. Now `price` is 4, and the total becomes 0 + 4.', lines: [4, 5], set: { '.ptr': 'opacity:1' }, text: { '.tot': 'total: 4' }, on: ['.i0', '.tot'] },
        { say: 'The same block runs again with the next item: 4 + 7.5.', lines: [4, 5], set: { '.ptr': 'left:50%' }, text: { '.tot': 'total: 11.5' }, on: ['.i1', '.tot'] },
        { say: 'And once more: 11.5 + 3.', lines: [4, 5], set: { '.ptr': 'left:calc(50% + 5rem)' }, text: { '.tot': 'total: 14.5' }, on: ['.i2', '.tot'] },
        { say: 'No items are left, so the loop ends and the code after it runs. With a hundred prices, the code would be the same.', lines: [7], set: { '.ptr': 'opacity:0' }, on: ['.tot'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'True or false?', task: 'It is two in the afternoon: `hour` is `14`.',
        groups: [['t', 'true'], ['f', 'false']],
        items: [
          ['`hour > 12`', 't', '14 is bigger than 12.'],
          ['`hour === 12`', 'f', '14 is not the same as 12.'],
          ['`hour >= 9 && hour < 17`', 't', 'Both parts are true.'],
          ['`hour < 8 || hour > 22`', 'f', 'Neither part is true.'],
          ['`hour !== 9`', 't', '14 is different from 9.'],
        ] },
      { kind: 'order', title: 'From an array to a list on the page', task: 'Tap the lines in the order they have in the code.',
        items: [
          ["`const islands = ['Crete', 'Naxos'];`", 'First you need the array.'],
          ['`for (const island of islands) {`', 'Do something for each item.'],
          ["`const li = document.createElement('li');`", 'Inside the loop: make a new, empty item.'],
          ['`li.textContent = island;`', 'It is empty. Give it its text.'],
          ['`list.append(li);`', 'It is not on the page yet.'],
          ['`}`', 'The block is complete.'],
        ] },
    ],
  },

  js04: {
    motion: {
      title: 'A function is a small machine', before: 'Functions that change the page',
      html: `<div class="line"><span class="mv-tag inn">10</span><div class="mv-box mach">⚙️<small>withVat</small></div><span class="mv-tag outt">12.4</span></div><div class="mv-out wk">waiting…</div>`,
      css: `.line { position: relative; height: 7rem; display: grid; place-items: center; } .mach { z-index: 1; width: 7.5rem; } .mv-tag { position: absolute; top: 50%; translate: -50% -50%; opacity: 0; }
        .inn { left: 10%; } .outt { left: 50%; background: var(--good-soft); color: var(--good); } .wk { font-family: var(--mono); text-align: center; }`,
      lang: 'js', code: 'function withVat(price) {\n  return price * 1.24;\n}\n\nconst a = withVat(10);\nconst b = withVat(100);',
      steps: [
        { say: 'You **declare** the function: you build the machine. Nothing runs yet.', lines: [1, 2, 3], on: ['.mach'] },
        { say: 'You **call** it with `withVat(10)`. The value 10 is the argument.', lines: [5], set: { '.inn': 'opacity:1' }, on: ['.inn'] },
        { say: 'The value goes in. Inside the function its name is `price`, the parameter.', lines: [1], set: { '.inn': 'left:50%;opacity:0' }, text: { '.wk': 'price is 10' }, on: ['.mach', '.wk'] },
        { say: 'The machine does its work, and `return` sends the answer out.', lines: [2], set: { '.outt': 'left:90%;opacity:1' }, text: { '.wk': '10 * 1.24 → 12.4' }, on: ['.wk'] },
        { say: 'The answer takes the place of the call, so `a` is now 12.4.', lines: [5], text: { '.wk': 'a is 12.4' }, on: ['.outt', '.wk'] },
        { say: 'Call it again with another value. It is the same machine, with a new answer.', lines: [6], text: { '.outt': '124', '.wk': '100 * 1.24 → b is 124' }, on: ['.mach', '.outt'] },
      ],
    },
    warmup: [
      { kind: 'gaps', title: 'Build and use a function', task: 'Write a function that doubles a number, then call it with 4.', lang: 'js',
        code: '[[function]] double([[n]]) {\n  [[return]] n * 2;\n}\n\nconst answer = [[double(4)]];   // 8', extra: ['double', 'const', '4'],
        hints: ['The word that starts the declaration.', 'The name for the value that goes in. Look at the next line.', 'The word that sends the answer out.', 'Without the brackets you have the machine, not its answer.'] },
      { kind: 'order', title: 'What runs first?', task: 'The code is: `function hello() { console.log(\'Hi\'); }`, then `console.log(\'Start\');`, then `hello();`, then `console.log(\'End\');`. Tap what happens, in order.',
        items: [
          ['The function `hello` is ready, but nothing is printed', 'Declaring a function does not run it.'],
          ['The console shows Start', 'The first line that prints something.'],
          ['The function is called', 'The next line is `hello();`.'],
          ['The console shows Hi', 'Now the code inside the function runs.'],
          ['The console shows End', 'The function has finished. The next line runs.'],
        ] },
    ],
  },

  js05: {
    motion: {
      title: 'What happens at every click', before: 'Show and hide: toggle and hidden',
      html: `<div class="flow3"><div class="mv-page ui"><span class="bt">👍 Like</span><b class="n">0</b><span class="tap">👆</span></div><div class="mv-out ev">👂 listening for click…</div><div class="mv-out mem">count: 0</div></div>`,
      css: `.flow3 { display: grid; gap: .7rem; } .ui { position: relative; display: flex; align-items: center; justify-content: center; gap: 1rem; min-height: 6.5rem; } .bt { background: #2746b8; color: #fff; padding: .55rem 1.1rem; border-radius: 999px; font-weight: 700; } .n { font-size: 1.7rem; min-width: 2rem; }
        .tap { position: absolute; left: 62%; top: 4.6rem; font-size: 1.6rem; opacity: 0; } .ev, .mem { text-align: center; font-family: var(--mono); }`,
      lang: 'js', code: "let count = 0;\n\nbutton.addEventListener('click', () => {\n  count = count + 1;\n  output.textContent = count;\n});",
      steps: [
        { say: 'The code runs once, when the page loads. It makes `count` and tells the button to **listen** for clicks. The function waits.', lines: [1, 3], on: ['.ev', '.mem'] },
        { say: 'Someone taps the button. The browser sends a **click event**.', lines: [3], set: { '.tap': 'opacity:1;left:42%;top:3.6rem', '.bt': 'scale:.94' }, text: { '.ev': '⚡ click!' }, on: ['.ev'] },
        { say: 'The browser runs your function. First, `count` goes up by 1.', lines: [4], set: { '.bt': 'scale:1' }, text: { '.mem': 'count: 1' }, on: ['.mem'] },
        { say: 'Then the new number goes on the page.', lines: [5], set: { '.tap': 'opacity:0' }, text: { '.n': '1' }, on: ['.n'] },
        { say: 'Another click, and the same function runs again. `count` lives **outside** the function, so it remembers the 1 and becomes 2.', lines: [1, 4, 5], set: { '.tap': 'opacity:1' }, text: { '.mem': 'count: 2', '.n': '2' }, on: ['.mem', '.n'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'One tap on the Menu button', task: 'The menu is closed on a phone. What happens when someone opens it?',
        items: [
          ['The page loads and the button starts to listen', 'Before any tap, the code runs once.'],
          ['Someone taps the button', 'Now the person does something.'],
          ['The browser runs your function', 'The event has a listener. What happens to it?'],
          ['The class `open` is added to the menu', 'The first thing your function does.'],
          ['CSS shows the menu', 'The class is there. Which language makes it visible?'],
        ] },
      { kind: 'gaps', title: 'Count the clicks', task: 'Complete the counter. It has to remember its number between clicks.', lang: 'js',
        code: "[[let]] count = 0;\n\nbutton.[[addEventListener]]('[[click]]', () => {\n  count = count + 1;\n  output.[[textContent]] = count;\n});", extra: ['const', 'input', 'querySelector'],
        hints: ['The number changes.', 'Ask the button to listen.', 'Which event is a tap or a click?', 'The text inside the element.'] },
    ],
  },

  git01: {
    motion: {
      title: 'A save point, a mistake, and back', before: 'Three places',
      html: `<div class="gs-ed"><small>style.css, in your folder</small><b class="gs-tx">h1 { color: navy; }</b></div><div class="mv-page gs-pg"><b class="gs-h">Eleni Pappa</b><span>I bake bread.</span></div><div class="gs-hi"><small>History</small><div><i class="gs-c1">●</i><b class="gs-m1"></b></div><div><i class="gs-c2">●</i><b class="gs-m2"></b></div></div><div class="mv-out gs-cm">…</div>`,
      css: `.gs-ed, .gs-hi { display: grid; gap: .25rem; padding: .55rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .gs-tx { font: 700 .92rem var(--mono); min-height: 1.4rem; } .gs-pg { display: grid; margin: .7rem 0; } .gs-h { font-size: 1.2rem; color: #000080; } .gs-hi > div { display: flex; gap: .5rem; align-items: center; min-height: 1.6rem; } .gs-hi i { font-style: normal; font-size: 1.2rem; line-height: 1; color: var(--accent); } .gs-c1, .gs-c2 { opacity: 0; } .gs-hi b { font-size: .9rem; } .gs-cm { margin-top: .7rem; text-align: center; font: 700 .88rem var(--mono); }`,
      steps: [
        { say: 'The page works. The heading is dark blue. The history is still empty, so nothing is safe yet.', on: ['.gs-pg'] },
        { say: '`git add` and `git commit` make the first save point. The message says what it is.', set: { '.gs-c1': 'opacity:1' }, text: { '.gs-m1': 'Add my profile page', '.gs-cm': 'git commit -m "Add my profile page"' }, on: ['.gs-hi'] },
        { say: 'You try green. It looks good, so you make a second save point.', set: { '.gs-h': 'color:#1b6b3a', '.gs-c2': 'opacity:1' }, text: { '.gs-tx': 'h1 { color: green; }', '.gs-m2': 'Make the heading green', '.gs-cm': 'git commit -m "Make the heading green"' }, on: ['.gs-tx', '.gs-hi'] },
        { say: 'Then you delete something by mistake and save. The colour is gone from the page. The history did not change.', set: { '.gs-h': 'color:#000000' }, text: { '.gs-tx': 'h1 {', '.gs-cm': '…' }, on: ['.gs-tx', '.gs-h'] },
        { say: '`git status` sees that the file is different from the last save point.', text: { '.gs-cm': 'modified:   style.css' }, on: ['.gs-cm'] },
        { say: '`git restore style.css` brings the file back from there. The mistake is gone, and the good work is not.', set: { '.gs-h': 'color:#1b6b3a' }, text: { '.gs-tx': 'h1 { color: green; }', '.gs-cm': 'git restore style.css' }, on: ['.gs-tx', '.gs-h'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'One change on its way into the history', task: 'You want to make the headings green and keep that version.',
        items: [
          ['Change `style.css` in the editor', 'There must be a change first.'],
          ['Save the file', 'Git sees only what is saved.'],
          ['`git diff`', 'Look at what you did before you choose it.'],
          ['`git add style.css`', 'Choose what goes into the next commit.'],
          ['`git commit -m "Make the headings green"`', 'It is chosen. Now save it in the history.'],
        ] },
      { kind: 'sort', title: 'Which command?', task: 'What do you type to get this?',
        groups: [['status', 'git status'], ['diff', 'git diff'], ['log', 'git log'], ['restore', 'git restore']],
        items: [
          ['Which files have I changed today?', 'status', 'It lists the files, without the details.'],
          ['Which words did I change in this file?', 'diff', 'It shows the old and the new lines.'],
          ['What did I commit last week?', 'log', 'The log is the list of your commits.'],
          ['Take away what I just did to this file', 'restore', 'It brings the file back. Your last changes are lost.'],
          ['Is there anything that is not committed yet?', 'status', 'If not, it says “working tree clean”.'],
        ] },
    ],
  },

  git02: {
    motion: {
      title: 'A chain of snapshots', before: 'The id: a fingerprint',
      html: `<div class="gc-row"><div class="gc-c gc-1"><b>3f2a</b><i class="gc-h">index</i><i class="gc-s">style</i><small>first page</small></div><div class="gc-c gc-2"><b>5d0e</b><i class="gc-h2">index</i><i class="gc-s gc-old">style</i><small>the hours</small></div><div class="gc-c gc-3"><b>8b41</b><i class="gc-h2 gc-old2">index</i><i class="gc-s2">style</i><small>green heads</small></div></div><div class="gc-names"><span class="mv-tag gc-main">HEAD → main</span></div><div class="mv-out gc-o">…</div>`,
      css: `.gc-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: .9rem; } .gc-c { position: relative; display: grid; gap: .25rem; padding: .5rem .4rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; opacity: 0; } .gc-c + .gc-c::before { content: '←'; position: absolute; left: -1.05rem; top: .35rem; font-weight: 700; } .gc-c b { font: 700 .9rem var(--mono); } .gc-c i { font: 600 .78rem var(--mono); padding: .1rem; border-radius: 6px; background: var(--accent-soft); } .gc-c small { font-size: .76rem; line-height: 1.2; } .gc-h2, .gc-s2 { background: var(--good-soft) !important; } .gc-names { position: relative; height: 2.2rem; margin-top: .5rem; } .gc-main { position: absolute; left: 0; opacity: 0; font-size: .78rem; white-space: nowrap; } .gc-o { text-align: center; }`,
      steps: [
        { say: 'The first commit. It holds **both** files of the project, and it has no parent.', set: { '.gc-1': 'opacity:1', '.gc-main': 'opacity:1' }, text: { '.gc-o': '2 files' }, on: ['.gc-1'] },
        { say: 'You change only `index.html` and commit. The new snapshot has the new page, and `style.css` as well, although nobody touched it.', set: { '.gc-2': 'opacity:1', '.gc-main': 'left:34%;opacity:1' }, text: { '.gc-o': '2 files, 1 of them new' }, on: ['.gc-2'] },
        { say: 'The file that did not change is not stored again. Both snapshots use the same copy.', set: { '.gc-old': 'opacity:.55' }, on: ['.gc-1 .gc-s', '.gc-old'] },
        { say: 'Now `style.css` changes. A third snapshot, tied to the second one. `main` moves along.', set: { '.gc-3': 'opacity:1', '.gc-old2': 'opacity:.55', '.gc-main': 'left:calc(100% - 7rem);opacity:1' }, text: { '.gc-o': '2 files, 1 of them new' }, on: ['.gc-3', '.gc-main'] },
        { say: '`git show` compares a commit with its parent. The difference is calculated now, it was never saved.', text: { '.gc-o': '- h1 { color: navy; }   + h1 { color: green; }' }, on: ['.gc-2', '.gc-3'] },
        { say: 'And because every commit is complete, you can compare any two of them, also the first with the last.', text: { '.gc-o': 'git diff HEAD~2 HEAD' }, on: ['.gc-1', '.gc-3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which commit is it?', task: 'The history, from old to new: “first page”, “the hours”, “green heads”, “the phone”. HEAD is at the newest one.',
        groups: [['0', 'the phone'], ['1', 'green heads'], ['2', 'the hours'], ['3', 'first page']],
        items: [
          ['`HEAD`', '0', 'HEAD is where you are: at the newest commit.'],
          ['`HEAD~1`', '1', 'One step back is the parent of the newest one.'],
          ['`main`', '0', 'main points to the newest commit of your work.'],
          ['`HEAD~3`', '3', 'Three steps back, and there is no step before it.'],
          ['The parent of `HEAD~1`', '2', 'One step back from HEAD~1 is HEAD~2.'],
        ] },
      { kind: 'gaps', title: 'Ask the past', task: 'Complete the three questions to the history.', lang: 'sh',
        code: '# the newest commit with its changes\n$ git [[show]]\n\n# from two steps ago until today\n$ git diff [[HEAD~2]] HEAD\n\n# the old text of one file\n$ git show HEAD~3[[:]]style.css', extra: ['add', 'HEAD~0', '/'],
        hints: ['It shows one commit.', 'The older version stands first.', 'This sign stands between the commit and the file.'] },
    ],
  },

  git03: {
    motion: {
      title: 'Amend replaces, revert adds', before: 'An older commit: revert',
      html: `<div class="gu-l"><small>git commit --amend</small><div class="gu-row"><b class="gu-c">A</b><b class="gu-c">B</b><b class="gu-c gu-x">C</b><b class="gu-c gu-y">C′</b></div></div><div class="gu-l"><small>git revert</small><div class="gu-row"><b class="gu-c">A</b><b class="gu-c gu-b">B</b><b class="gu-c">C</b><b class="gu-c gu-r">B⁻¹</b></div></div><div class="mv-out gu-o">…</div>`,
      css: `.gu-l { margin-bottom: .9rem; } .gu-l small { font: 700 .85rem var(--mono); } .gu-row { display: flex; gap: 1.5rem; margin-top: .35rem; } .gu-c { position: relative; display: grid; place-items: center; width: 2.9rem; height: 2.9rem; border: 2px solid var(--accent); border-radius: 50%; background: var(--panel); } .gu-c + .gu-c::before { content: ''; position: absolute; right: 100%; width: 1.5rem; border-top: 2px solid var(--line); } .gu-y, .gu-r { opacity: 0; } .gu-o { text-align: center; }`,
      steps: [
        { say: 'Two copies of the same history: A, B and C. C is the newest.', text: { '.gu-o': 'main → C' } },
        { say: 'The message of C has a mistake. `--amend` makes a new commit C′ with the same parent.', set: { '.gu-y': 'opacity:1' }, on: ['.gu-y'] },
        { say: '`main` now points to C′. The old C belongs to no branch any more. If a friend still has it, you two have different histories.', set: { '.gu-x': 'opacity:.35;border-style:dashed' }, text: { '.gu-o': 'main → C′' }, on: ['.gu-x'] },
        { say: 'In the second history, B was the mistake, and C is good. You type `git revert` and the id of B.', on: ['.gu-b'], text: { '.gu-o': 'git revert B' } },
        { say: 'Git works out the opposite of B and adds it as a new commit. Nothing disappears, and C is untouched.', set: { '.gu-r': 'opacity:1;border-color:var(--good)' }, text: { '.gu-o': 'A, B, C are still there' }, on: ['.gu-r'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which way back?', task: 'Something went wrong. Which command repairs it?',
        groups: [['restore', 'git restore'], ['staged', 'git restore --staged'], ['amend', 'git commit --amend'], ['revert', 'git revert']],
        items: [
          ['I broke `style.css` and saved it. Nothing is staged.', 'restore', 'The mistake is only in the folder.'],
          ['There is a spelling error in the last message. Nobody has seen the commit.', 'amend', 'It is the last one, and it is still only yours.'],
          ['`notes.txt` waits for the commit, and it should not.', 'staged', 'Take it out of the staging area. The file stays.'],
          ['The commit from Monday was wrong. The ones from Tuesday are good.', 'revert', 'An older commit: add its opposite.'],
          ['The last commit is wrong, and my friend has already downloaded it.', 'revert', 'What others have is never replaced, even if it is the last one.'],
          ['I forgot one file in the commit that I made a minute ago.', 'amend', 'Add the file, then make the last commit again.'],
        ] },
    ],
  },

  git04: {
    motion: {
      title: 'The rule at the door', before: 'How to write a .gitignore',
      html: `<div class="gi-r"><div class="gi-d gi-from"><small>Your folder</small><b class="gi-f gi-a">index.html</b><b class="gi-f gi-p">passwords.txt</b><b class="gi-f gi-z">cake.psd</b></div><div class="gi-g"><small>.gitignore</small><b class="gi-t">(empty)</b></div><div class="gi-d gi-to"><small>Next commit</small><b class="gi-f gi-a2">index.html</b><b class="gi-f gi-p2">passwords.txt</b><b class="gi-f gi-z2">cake.psd</b></div></div><div class="mv-out gi-o">git add .</div>`,
      css: `.gi-r { display: grid; grid-template-columns: 1fr auto 1fr; gap: .5rem; align-items: stretch; } .gi-d { display: grid; gap: .35rem; align-content: start; padding: .5rem; border: 2px solid var(--line); border-radius: 12px; min-width: 0; } .gi-to { border-style: dashed; } .gi-f { font: 600 .74rem var(--mono); padding: .3rem .2rem; border-radius: 7px; background: var(--accent-soft); text-align: center; overflow-wrap: anywhere; } .gi-to .gi-f { opacity: 0; } .gi-g { display: grid; align-content: center; justify-items: center; gap: .3rem; padding: 0 .3rem; border-inline: 4px double var(--line); } .gi-g b { font: 700 .74rem/1.5 var(--mono); white-space: pre-line; text-align: center; } .gi-g small { font-size: .72rem; } .gi-o { margin-top: .8rem; text-align: center; }`,
      steps: [
        { say: 'Three files are in the folder. One of them is a secret, and one has 38 MB.', on: ['.gi-p', '.gi-z'] },
        { say: 'Without rules, `git add .` takes everything.', set: { '.gi-a2': 'opacity:1', '.gi-p2': 'opacity:1', '.gi-z2': 'opacity:1' }, on: ['.gi-to'] },
        { say: 'So we start again. First the rules: one name, and one pattern for all `.psd` files.', set: { '.gi-a2': 'opacity:0', '.gi-p2': 'opacity:0', '.gi-z2': 'opacity:0' }, text: { '.gi-t': 'passwords.txt\n*.psd' }, on: ['.gi-g'] },
        { say: 'Now the same `git add .` stops at the door for two of them.', set: { '.gi-a2': 'opacity:1', '.gi-p': 'opacity:.45', '.gi-z': 'opacity:.45' }, on: ['.gi-a2', '.gi-g'] },
        { say: 'The files are still in your folder. Only Git does not see them.', text: { '.gi-o': 'git status: nothing about the two' }, on: ['.gi-from'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'In or out?', task: 'You make a web page and put it into Git. Where does each file belong?',
        groups: [['in', 'Into Git'], ['out', 'Into .gitignore']],
        items: [
          ['`style.css`', 'in', 'You wrote it, and the page needs it.'],
          ['`passwords.txt`', 'out', 'Everybody with a copy could read it.'],
          ['The photo of the bakery that the page shows', 'in', 'Without it the page has a hole.'],
          ['The original of that photo, 42 MB', 'out', 'Big, and no visitor needs it.'],
          ['`.DS_Store`', 'out', 'Your Mac made it, for itself.'],
          ['`.gitignore`', 'in', 'The rules belong to the project.'],
        ] },
      { kind: 'gaps', title: 'Write the rules', task: 'Leave out the file with the key, the folder with drafts, and all PDF files except the price list.', lang: 'txt',
        code: '[[.env]]\n[[drafts/]]\n[[*.pdf]]\n[[!price-list.pdf]]', extra: ['drafts.txt', '#price-list.pdf', '.pdf*'],
        hints: ['The file with the key.', 'A folder ends in a slash.', 'The star stands for any name.', 'An exception begins with this sign.'] },
    ],
  },

  git05: {
    motion: {
      title: 'Two lines, and a merge', before: 'Merge: bring it home',
      html: `<div class="gb-w"><svg viewBox="0 0 300 130" aria-hidden="true"><path class="gb-p gb-p0" d="M30 40H90"/><path class="gb-p gb-p1" d="M90 40C115 40 115 95 140 95"/><path class="gb-p gb-p2" d="M140 95H195"/><path class="gb-p gb-p3" d="M90 40H165"/><path class="gb-p gb-p4" d="M165 40H250"/><path class="gb-p gb-p5" d="M195 95C220 95 225 40 250 40"/><circle class="gb-c" cx="30" cy="40" r="9"/><circle class="gb-c" cx="90" cy="40" r="9"/><circle class="gb-c gb-d1" cx="140" cy="95" r="9"/><circle class="gb-c gb-d2" cx="195" cy="95" r="9"/><circle class="gb-c gb-m1" cx="165" cy="40" r="9"/><circle class="gb-c gb-mm" cx="250" cy="40" r="11"/></svg><span class="mv-tag gb-main">main</span><span class="mv-tag gb-dark">dark-mode</span></div><div class="mv-out gb-o">You are on: main</div>`,
      css: `.gb-w { position: relative; width: 300px; max-width: 100%; margin: 0 auto; } .gb-w svg { display: block; width: 100%; } .gb-p { fill: none; stroke: var(--accent); stroke-width: 3; } .gb-p1, .gb-p2, .gb-p5 { stroke: var(--good); } .gb-c { fill: var(--accent); } .gb-d1, .gb-d2 { fill: var(--good); } .gb-p1, .gb-p2, .gb-p3, .gb-p4, .gb-p5, .gb-d1, .gb-d2, .gb-m1, .gb-mm, .gb-dark { opacity: 0; } .gb-w .mv-tag { position: absolute; transform: translateX(-50%); font-size: .8rem; white-space: nowrap; } .gb-main { left: 30%; top: 0; } .gb-dark { left: 30%; top: 46%; } .gb-o { margin-top: .6rem; text-align: center; }`,
      steps: [
        { say: 'Two commits, and one name: `main`.', on: ['.gb-main'] },
        { say: '`git switch -c dark-mode` writes a second name on the same commit. Nothing is copied.', set: { '.gb-dark': 'opacity:1' }, text: { '.gb-o': 'You are on: dark-mode' }, on: ['.gb-dark'] },
        { say: 'You commit twice. Only the name of the branch where you are moves along.', set: { '.gb-p1': 'opacity:1', '.gb-p2': 'opacity:1', '.gb-d1': 'opacity:1', '.gb-d2': 'opacity:1', '.gb-dark': 'opacity:1;left:65%;top:84%' }, on: ['.gb-dark'] },
        { say: 'Back to `main`. Your folder shows the old files again, and here you correct the opening hours.', set: { '.gb-p3': 'opacity:1', '.gb-m1': 'opacity:1', '.gb-main': 'left:55%' }, text: { '.gb-o': 'You are on: main' }, on: ['.gb-main'] },
        { say: '`git merge dark-mode` makes a commit with **two** parents. It holds the new hours and the dark colours.', set: { '.gb-p4': 'opacity:1', '.gb-p5': 'opacity:1', '.gb-mm': 'opacity:1', '.gb-main': 'left:83%' }, on: ['.gb-main'] },
        { say: 'The second name has done its work: `git branch -d dark-mode`. Its commits stay in the history.', set: { '.gb-dark': 'opacity:0;left:65%;top:84%' }, text: { '.gb-o': 'main has everything' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Fast-forward or merge commit?', task: 'You are on `main` and merge a branch. What does Git do?',
        groups: [['ff', 'Fast-forward'], ['merge', 'Merge commit'], ['none', 'Nothing to do']],
        items: [
          ['The branch has two new commits. `main` has none since it began.', 'ff', 'The label can simply move forward.'],
          ['The branch has one new commit, and `main` has one too.', 'merge', 'Two lines have to be joined.'],
          ['The branch has no commit of its own.', 'none', 'Git says “Already up to date”.'],
          ['`main` has five new commits, and the branch has three.', 'merge', 'Both have moved, so a commit with two parents is needed.'],
          ['You made the branch a minute ago and committed once.', 'ff', 'main has not moved in this minute.'],
        ] },
      { kind: 'gaps', title: 'From the idea to main', task: 'Complete the commands in the right order.', lang: 'sh',
        code: '$ git switch [[-c]] gallery\n  … work …\n$ git commit -am "Add a gallery"\n$ git switch [[main]]\n$ git [[merge]] gallery\n$ git branch [[-d]] gallery', extra: ['-m', 'add', 'gallery', 'push'],
        hints: ['This option creates the branch.', 'Go to the branch that receives.', 'Bring the other branch in.', 'Delete the name.'] },
    ],
  },

  git06: {
    motion: {
      title: 'Three versions of one line', before: 'How to read the file',
      html: `<div class="gm-b"><small>Base</small><code class="gm-base">White bread: €2</code></div><div class="gm-r"><div class="gm-b gm-l"><small>Yours</small><code class="gm-ours">White bread: €2</code></div><div class="gm-b gm-t"><small>Theirs</small><code class="gm-theirs">White bread: €2</code></div></div><div class="mv-out gm-o">…</div>`,
      css: `.gm-b { display: grid; justify-items: center; gap: .25rem; padding: .6rem .4rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .gm-b code { font-size: .82rem; overflow-wrap: anywhere; } .gm-r { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; margin: .7rem 0; } .gm-o { text-align: center; white-space: pre-line; min-height: 3.2rem; }`,
      steps: [
        { say: 'Two branches begin at the same commit. This is the line there: the **base**.', on: ['.gm-b'] },
        { say: 'On their branch the price goes up. You did not touch the line. Git takes their change without asking.', text: { '.gm-theirs': 'White bread: €2.50', '.gm-o': 'White bread: €2.50' }, on: ['.gm-t', '.gm-o'] },
        { say: 'Now you change the same line too: the bread is organic. Both sides are different from the base.', text: { '.gm-ours': 'Organic bread: €2', '.gm-o': '?' }, on: ['.gm-l', '.gm-t'] },
        { say: 'Which one is right? Git cannot know. It stops and puts both into the file.', text: { '.gm-o': '<<<<<<<  Organic bread: €2\n=======\nWhite bread: €2.50  >>>>>>>' }, on: ['.gm-o'] },
        { say: 'You know the bakery. The right line takes something from each side.', text: { '.gm-o': 'Organic bread: €2.50' }, on: ['.gm-o'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does Git ask?', task: 'Two branches are merged. Is there a conflict?',
        groups: [['no', 'Git joins it alone'], ['yes', 'Conflict']],
        items: [
          ['One changed `index.html`, the other `style.css`.', 'no', 'Different files are never a problem.'],
          ['Both changed the main heading, in different ways.', 'yes', 'One line, two answers.'],
          ['Both corrected the same spelling mistake in the same way.', 'no', 'Two equal answers are one answer.'],
          ['One deleted `offers.html`, the other changed a price in it.', 'yes', 'Keep the file or not? Only you know.'],
          ['One changed the first line of a long file, the other the last line.', 'no', 'The places are far apart.'],
        ] },
      { kind: 'gaps', title: 'Answer the question', task: 'A merge stopped. Complete the way to the end.', lang: 'sh',
        code: '$ git [[status]]            # which files?\n  … write the right line, delete the markers …\n$ git [[add]] index.html    # this one is solved\n$ git [[commit]] --no-edit  # finish the merge\n\n# or: stop, everything as before\n$ git merge [[--abort]]', extra: ['restore', '--delete', 'switch'],
        hints: ['This command always tells you where you are.', 'It puts your answer into the staging area.', 'A merge ends with this.', 'The word means “break off”.'] },
    ],
  },

  git07: {
    motion: {
      title: 'What travels, and when', before: 'An account and an empty repository',
      html: `<div class="gh-r"><div class="gh-b gh-gh"><small>GitHub</small><div class="gh-d"><i>A</i><i>B</i><i class="gh-c1">C</i><i class="gh-d1">D</i></div></div><div class="gh-b gh-me"><small>Your computer</small><div class="gh-d"><i>A</i><i>B</i><i class="gh-c2">C</i><i class="gh-d2">D</i></div><div class="gh-n"><span class="mv-tag gh-o1">origin/main → B</span> <span class="mv-tag gh-m1">main → B</span></div></div></div><div class="mv-out gh-o">…</div>`,
      css: `.gh-r { display: grid; gap: .7rem; } .gh-b { padding: .6rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); text-align: center; } .gh-d { display: flex; justify-content: center; gap: .7rem; margin: .4rem 0; } .gh-d i { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border: 2px solid var(--accent); border-radius: 50%; font: 700 1rem var(--mono); } .gh-c1, .gh-d1, .gh-c2, .gh-d2 { opacity: 0; } .gh-n { display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem; } .gh-n .mv-tag { font-size: .8rem; } .gh-o { margin-top: .7rem; text-align: center; }`,
      steps: [
        { say: 'Two full copies of one history. Both end with commit B.', text: { '.gh-o': 'the same on both sides' } },
        { say: 'You commit C. GitHub does not notice: `main` moves only on your computer.', set: { '.gh-c2': 'opacity:1' }, text: { '.gh-m1': 'main → C', '.gh-o': 'git commit' }, on: ['.gh-c2', '.gh-m1'] },
        { say: '`git push` sends C up. Now your note about GitHub, `origin/main`, moves too.', set: { '.gh-c1': 'opacity:1' }, text: { '.gh-o1': 'origin/main → C', '.gh-o': 'git push' }, on: ['.gh-c1', '.gh-o1'] },
        { say: 'At the bakery you commit D on the other computer and push it. Your computer at home knows nothing.', set: { '.gh-d1': 'opacity:1' }, text: { '.gh-o': 'a push from somewhere else' }, on: ['.gh-d1'] },
        { say: '`git fetch` gets D and moves only the note. Your branch and your files are as before.', set: { '.gh-d2': 'opacity:.5' }, text: { '.gh-o1': 'origin/main → D', '.gh-o': 'git fetch' }, on: ['.gh-o1'] },
        { say: '`git pull` also merges. Now `main` and your files have D. Both sides are the same again.', set: { '.gh-d2': 'opacity:1' }, text: { '.gh-m1': 'main → D', '.gh-o': 'git pull' }, on: ['.gh-m1', '.gh-d2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Here or there?', task: 'Which side does each command change?',
        groups: [['here', 'Only your computer'], ['there', 'GitHub too']],
        items: [
          ['`git commit`', 'here', 'A commit is made on your computer and stays there for now.'],
          ['`git push`', 'there', 'This is the one that sends.'],
          ['`git fetch`', 'here', 'It asks GitHub, and only you learn something new.'],
          ['`git pull`', 'here', 'It gets commits and merges them here. Nothing is sent.'],
          ['`git clone`', 'here', 'It makes a new copy on your computer.'],
          ['`git switch -c idea`', 'here', 'The branch is only yours, until you push it.'],
        ] },
      { kind: 'gaps', title: 'Put it online', task: 'The repository on GitHub is empty. Connect it and send your work.', lang: 'sh',
        code: '$ git [[remote]] add [[origin]] https://github.com/eleni/profile.git\n$ git [[push]] -u origin [[main]]\n\n# on the new laptop\n$ git [[clone]] https://github.com/eleni/profile.git', extra: ['pull', 'copy', 'github'],
        hints: ['The word for a copy in another place.', 'The usual short name for it.', 'Send!', 'The name of your branch.', 'A full copy with its history.'] },
    ],
  },

  sql01: {
    motion: {
      title: 'Two clerks and the last seat', before: 'Tables, rows and columns',
      html: `<div class="sa-f"><small class="sa-k">bookings.txt</small><b class="sa-v">seats left: 1</b></div><div class="mv-row sa-two"><div class="mv-box sa-a">👩‍💼<small>Maria</small><b class="sa-am">…</b></div><div class="mv-box sa-b">👨‍💼<small>Petros</small><b class="sa-bm">…</b></div></div><div class="mv-out sa-o">Tickets sold: 0</div>`,
      css: `.sa-f { display: grid; justify-items: center; gap: .2rem; width: 12rem; margin: 0 auto 1rem; padding: .6rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .sa-v { font: 700 1rem var(--mono); } .sa-two { gap: 1rem; justify-content: center; } .sa-two > * { width: 8rem; } .sa-am, .sa-bm { font-size: .88rem; min-height: 1.4rem; } .sa-o { margin-top: 1rem; text-align: center; }`,
      steps: [
        { say: 'One seat is left on the ferry to Naxos. The number is in a text file, and two clerks have a customer on the phone.', on: ['.sa-f'] },
        { say: 'Maria’s program reads the file: one seat left. “Yes, I have a seat for you.”', text: { '.sa-am': 'I read: 1' }, on: ['.sa-a'] },
        { say: 'A moment later, Petros’s program reads the same file. Nothing has changed yet, so it also finds one seat.', text: { '.sa-bm': 'I read: 1' }, on: ['.sa-b'] },
        { say: 'Maria sells the seat. Her program writes the new number, 0.', text: { '.sa-am': 'I write: 0', '.sa-v': 'seats left: 0', '.sa-o': 'Tickets sold: 1' }, on: ['.sa-a', '.sa-f'] },
        { say: 'Petros sells it too, and writes 0. The file looks fine. But **two** people have a ticket for one seat.', set: { '.sa-o': 'color:#c62828' }, text: { '.sa-bm': 'I write: 0', '.sa-o': 'Tickets sold: 2' }, on: ['.sa-b', '.sa-o'] },
        { say: 'Now the same with a database. Again one seat is left, but this time the programs do not touch the file. They ask the DBMS.', set: { '.sa-o': 'color:inherit' }, text: { '.sa-k': 'DBMS', '.sa-v': 'seats left: 1', '.sa-am': '…', '.sa-bm': '…', '.sa-o': 'Tickets sold: 0' }, on: ['.sa-f'] },
        { say: 'Maria sends one command: take a seat, but only **if there is one**. The DBMS checks and writes without letting anybody in between.', text: { '.sa-am': 'Sold ✓', '.sa-v': 'seats left: 0', '.sa-o': 'Tickets sold: 1' }, on: ['.sa-a', '.sa-f'] },
        { say: 'Petros sends the same command. His turn comes after Maria’s, there is no seat, and he can say so to his customer. One seat, one ticket.', text: { '.sa-bm': 'Full ✗' }, on: ['.sa-b', '.sa-o'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Row, column or table?', task: 'What is each of these in the timetable?',
        groups: [['row', 'Row'], ['col', 'Column'], ['tab', 'Table']],
        items: [
          ['The ferry to Kea at 08:00', 'row', 'It is one ferry, with all its values.'],
          ['`price`', 'col', 'Every ferry has one.'],
          ['`routes`', 'tab', 'It is the name of the whole list.'],
          ['`company`', 'col', 'It is one property of every ferry.'],
          ['1, Piraeus, Naxos, 07:25, 5.5, 39, Blue Star', 'row', 'These are the values of one ferry, in the order of the columns.'],
          ['All customers of the office', 'tab', 'These are many things of one kind.'],
        ] },
      { kind: 'gaps', title: 'Your first query', task: 'Show the island and the price of every ferry.', lang: 'sql',
        code: '[[SELECT]] to_island[[,]] price\n[[FROM]] routes[[;]]', extra: ['TABLE', '.'],
        hints: ['Which word starts a question?', 'What stands between two columns?', 'Which word comes before the name of the table?', 'What ends the statement?'] },
    ],
  },

  sql02: {
    motion: {
      title: 'What happens to the rows', before: 'In order, and only the first few', lang: 'sql',
      code: "SELECT depart, price\nFROM routes\nWHERE to_island = 'Naxos'\nORDER BY price\nLIMIT 1;",
      html: `<div class="sb-t"><div class="sb-h"><b class="sb-i0">to_island</b><b>depart</b><b>price</b></div><div class="sb-r1"><span class="sb-i1">Naxos</span><span>15:30</span><span>72</span></div><div class="sb-r2"><span class="sb-i2">Paros</span><span>07:25</span><span>36</span></div><div class="sb-r3"><span class="sb-i3">Naxos</span><span>07:25</span><span>39</span></div><div class="sb-r4"><span class="sb-i4">Kea</span><span>08:00</span><span>13</span></div></div>`,
      css: `.sb-t { display: grid; gap: .3rem; max-width: 19rem; margin: 0 auto; font: 600 .9rem var(--mono); } .sb-t > div { display: grid; grid-template-columns: 1.4fr 1fr .8fr; height: 2.1rem; align-items: center; padding: 0 .6rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); box-sizing: border-box; } .sb-t > .sb-h { border-color: transparent; background: none; }`,
      steps: [
        { say: 'The database starts with `FROM`: this is the table. (Here only four of its rows.)', lines: [2], on: ['.sb-t'] },
        { say: '`WHERE` looks at each row and asks: is the island Naxos? The ferries to Paros and Kea drop out.', lines: [3], set: { '.sb-r2': 'opacity:.12', '.sb-r4': 'opacity:.12' }, on: ['.sb-r1', '.sb-r3'] },
        { say: '`SELECT` says which columns you see. The island is not one of them, although `WHERE` has used it.', lines: [1], set: { '.sb-i0': 'opacity:.12', '.sb-i1': 'opacity:.12', '.sb-i3': 'opacity:.12' }, on: ['.sb-r1', '.sb-r3'] },
        { say: '`ORDER BY` puts the rows that are left in order. 39 is less than 72, so the two change places.', lines: [4], set: { '.sb-r1': 'translate:0 4.8rem', '.sb-r3': 'translate:0 -4.8rem' }, on: ['.sb-r3'] },
        { say: '`LIMIT 1` keeps the first row and drops the rest.', lines: [5], set: { '.sb-r1': 'opacity:.12' }, on: ['.sb-r3'] },
        { say: 'The answer: the ferry at 07:25, for 39 €. The table itself has not changed. A `SELECT` only looks.', on: ['.sb-r3'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'The parts of a query', task: 'Build the query for the two cheapest ferries from Rafina, from top to bottom.',
        items: [
          ['`SELECT to_island, price`', 'First say what you want to see.'],
          ['`FROM routes`', 'Which table?'],
          ["`WHERE from_port = 'Rafina'`", 'Choose the rows before you sort them.'],
          ['`ORDER BY price`', 'Now put them in order.'],
          ['`LIMIT 2;`', 'The last part: when to stop.'],
        ] },
      { kind: 'gaps', title: 'Change one price, not all', task: 'The ferry to Kea now costs 15 €.', lang: 'sql',
        code: "[[UPDATE]] routes\n[[SET]] price = 15\n[[WHERE]] to_island = [['Kea']];", extra: ['Kea', 'INSERT'],
        hints: ['Which command changes rows that are already there?', 'Which word comes before the new value?', 'Without this word, every ferry would cost 15 €.', 'A text needs something around it.'] },
    ],
  },
});
