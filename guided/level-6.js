/* Guided parts of the Level 6 chapters. The format is described at the top of level-1.js. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part Q · Working with AI ---------- */
  ai01: {
    motion: {
      title: 'One token at a time', before: 'Text becomes tokens',
      html: `<div class="desk6"><small>Everything the model can look at</small><p class="sofar">Name an island near Athens.</p><p class="ans6"><span class="t1">Aegina</span><span class="t2"> is</span><span class="t3"> close</span><span class="t4">.</span></p></div>
        <div class="odds"><div class="o1"><b class="w1">?</b><i class="b1"></i></div><div class="o2"><b class="w2">?</b><i class="b2"></i></div><div class="o3"><b class="w3">?</b><i class="b3"></i></div></div>`,
      css: `.desk6 { padding: .8rem 1rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); min-height: 7.5rem; } .desk6 p { margin: .35rem 0; } .ans6 { font-weight: 700; min-height: 1.6em; white-space: pre-wrap; } .ans6 span { opacity: 0; }
        .odds { display: grid; gap: .45rem; margin-top: 1rem; } .odds div { display: grid; grid-template-columns: 5.5rem 1fr; align-items: center; gap: .6rem; padding: .15rem .4rem; border-radius: 8px; } .odds b { font: 700 .92rem var(--mono); } .odds i { height: 1rem; width: 0; border-radius: 5px; background: var(--accent); }`,
      steps: [
        { say: 'You send a question. It is cut into tokens and lies in the context window. To keep it simple, every word here is one token.', on: ['.sofar'] },
        { say: 'The model reads it and gives every token that it knows a probability. These are three of many. The numbers here are invented.', text: { '.w1': 'Aegina', '.w2': 'Salamis', '.w3': 'The' }, set: { '.b1': 'width:62%', '.b2': 'width:24%', '.b3': 'width:9%' }, on: ['.odds'] },
        { say: 'One is drawn. Likely tokens win more often, but not every time. This time it is “Aegina”.', set: { '.t1': 'opacity:1' }, on: ['.o1', '.t1'] },
        { say: 'The new token goes into the context. The model reads **everything** again, its own word too, and works out new probabilities.', text: { '.w1': 'is', '.w2': ',', '.w3': '.' }, set: { '.b1': 'width:55%', '.b2': 'width:20%', '.b3': 'width:17%' }, on: ['.desk6'] },
        { say: 'The next one is drawn, and the next. The answer grows from left to right. That is why you see it appear bit by bit.', text: { '.w1': 'close', '.w2': 'a', '.w3': 'the' }, set: { '.t2': 'opacity:1', '.t3': 'opacity:1', '.b1': 'width:41%', '.b2': 'width:33%', '.b3': 'width:15%' }, on: ['.ans6'] },
        { say: 'At some point a special token wins: “the end”. The answer is complete. Nothing in these steps looked up whether it is true.', text: { '.w1': '(end)', '.w2': 'It', '.w3': 'You' }, set: { '.t4': 'opacity:1', '.b1': 'width:78%', '.b2': 'width:11%', '.b3': 'width:6%' }, on: ['.o1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does the model get it?', task: 'A new chat, no web search and no memory feature. Can the model know this?',
        groups: [['train', 'From its training'], ['give', 'Only if you give it']],
        items: [
          ['What `display: grid` does', 'train', 'It has been described countless times on the web.'],
          ['The name of your `main` file', 'give', 'Your project was not in the training text.'],
          ['How a `for` loop looks in JavaScript', 'train', 'It is in every tutorial.'],
          ['What you decided in yesterday’s chat', 'give', 'A new conversation starts with an empty desk.'],
          ['A change in a library that came out this morning', 'give', 'It came after the knowledge cutoff.'],
          ['The error message on your screen', 'give', 'It cannot see your screen. Paste the message.'],
        ] },
      { kind: 'order', title: 'From Send to the answer', task: 'Tap the steps in the order in which they happen.',
        items: [
          ['Your message is cut into tokens', 'The model does not read letters. What happens first?'],
          ['The model works out how likely each next token is', 'The tokens are in the context. Now the network runs.'],
          ['One token is drawn', 'There are many candidates. What has to happen now?'],
          ['The token is added to the context', 'The model must see its own words too.'],
          ['The same steps repeat until the end token', 'One token is not an answer yet.'],
          ['You check the answer', 'The text is complete. Whose job comes last?'],
        ] },
    ],
  },

  ai02: {
    motion: {
      title: 'Fewer guesses', before: 'What each part changes',
      html: `<div class="ask6"><small>Your prompt</small><p class="q1">Make a button.</p><p class="q2">It is for our ferry page: it opens the booking form.</p><p class="q3">People tap it on a phone, in the sun.</p><p class="q4">Only HTML and CSS. At least 44 px high.</p></div>
        <div class="mv-page shown6"><span class="btn6">Click me</span></div><div class="mv-out left6">?</div>`,
      css: `.ask6 { padding: .7rem 1rem; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); min-height: 10.5rem; } .ask6 p { margin: .3rem 0; border-radius: 6px; } .q2, .q3, .q4 { opacity: 0; }
        .shown6 { margin: 1rem 0; min-height: 5.6rem; display: grid; place-items: center; } .btn6 { display: inline-block; padding: 2px 8px; border: 1px solid #8a8fa0; border-radius: 4px; background: #efeff4; color: #1b1f2a; font-size: .85rem; } .left6 { text-align: center; }`,
      steps: [
        { say: 'Three words. The model can do it, but it has to guess almost everything.', text: { '.left6': 'Guessed: the text, the size, the colours, the job' }, on: ['.q1'] },
        { say: 'Now it knows **what for**. The text on the button is no longer a guess.', set: { '.q2': 'opacity:1' }, text: { '.btn6': 'Book a ferry', '.left6': 'Guessed: the size, the colours' }, on: ['.q2', '.btn6'] },
        { say: 'Now it knows **who and where**. In the sun you need strong contrast, and a thumb needs space.', set: { '.q3': 'opacity:1', '.btn6': 'background:#0b3d91;color:#ffffff;border-color:#0b3d91;font-size:1.05rem;font-weight:700;padding:.5rem 1.1rem' }, text: { '.left6': 'Guessed: the exact size, the kind of code' }, on: ['.q3', '.btn6'] },
        { say: 'The last line gives the **form**, and a number that you can measure. Now you can check the answer, not only like it.', set: { '.q4': 'opacity:1', '.btn6': 'background:#0b3d91;color:#ffffff;border-color:#0b3d91;font-size:1.05rem;font-weight:700;padding:.75rem 1.4rem;border-radius:10px' }, text: { '.left6': 'Small choices are left, such as the round corners' }, on: ['.q4', '.btn6'] },
        { say: 'You wrote four lines and no magic words. Each line says something that the model could not know.', on: ['.ask6'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which part is it?', task: 'These sentences are from one prompt for an opening-hours box. What does each one give?',
        groups: [['goal', 'Goal'], ['ctx', 'Context'], ['form', 'Form']],
        items: [
          ['Write the opening-hours box for our bakery page.', 'goal', 'It says what you want.'],
          ['We open at 7:00 and close at 15:00, and we are closed on Sunday.', 'ctx', 'These are facts that only you have.'],
          ['Only HTML, no CSS.', 'form', 'It says what you want back.'],
          ['Most visitors only want to know whether we are open now.', 'ctx', 'It says why people come, so the model can decide what is important.'],
          ['At most five lines.', 'form', 'A limit that you can check.'],
        ] },
      { kind: 'gaps', title: 'Complete the prompt', task: 'Each gap takes a guess away from the model.', lang: 'txt',
        code: 'Write the text for our 404 page.\n\n<context>\nThe visitor probably [[followed an old link from a search]].\nWe are a ferry company, so most people look for [[the timetable]].\n</context>\n\nGive me [[a heading and two sentences]], in [[simple English]].\nIf you need a fact that is not here, [[ask me]].', extra: ['be amazing', 'IMPORTANT!!!'],
        hints: ['Why is the visitor on this page?', 'What do people want from a ferry company’s site?', 'How long is the text, and which parts does it have?', 'Which kind of language?', 'What is better than an invented fact?'] },
    ],
  },
});
