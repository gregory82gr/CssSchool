/* Guided parts of the Level 3 chapters: one animation and one warm-up per chapter.
   The format is described at the top of level-1.js. */
window.GUIDED = window.GUIDED || {};
Object.assign(window.GUIDED, {

  /* ---------- Part I · Motion, themes and modern CSS ---------- */
  ch36: {
    motion: {
      title: 'Moving a box, with and without its neighbours', before: 'What is cheap to animate',
      html: `<div class="mv-screen scr"><b class="i a">Card A</b><b class="i b">Card B</b><b class="i c">Card C</b></div><div class="mv-out ru">at rest</div>`,
      css: `.scr { width: 15rem; max-width: 100%; height: 14rem; margin: 0 auto .9rem; padding: .8rem; } .i { display: grid; place-items: center; height: 2.8rem; margin-top: .6rem; border-radius: 8px; color: #fff; } .a { background: #2746b8; margin-top: 0; } .b { background: #b3401a; } .c { background: #1e6b3a; } .ru { text-align: center; font-family: var(--mono); }`,
      steps: [
        { say: 'Three cards. We want to move Card B down a little, in two different ways.', on: ['.b'] },
        { say: 'First with `margin-top`. The layout changes, so Card C has to move too. In an animation, the browser repeats this work for every frame.', set: { '.b': 'margin-top:2.2rem' }, text: { '.ru': 'margin-top: 2.2rem' }, on: ['.b', '.c'] },
        { say: 'Back to the start.', set: { '.b': 'margin-top:.6rem' }, text: { '.ru': 'at rest' } },
        { say: 'Now with a transform. Card B is **drawn** lower, but in the layout it keeps its old place, so Card C does not move.', set: { '.b': 'translate:0 1.6rem;opacity:.9' }, text: { '.ru': 'translate: 0 1.6rem' }, on: ['.b'] },
        { say: 'It can turn and grow in the same way. The neighbours never notice, and the graphics chip can often do the work alone.', set: { '.b': 'translate:0 0;rotate:-6deg;scale:1.08;opacity:1' }, text: { '.ru': 'rotate: -6deg; scale: 1.08' }, on: ['.b'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Cheap or costly?', task: 'What does the browser have to do again in every frame?',
        groups: [['cheap', 'Cheap'], ['costly', 'Costly: new layout']],
        items: [
          ['`transform`', 'cheap', 'Only the drawing changes.'],
          ['`height`', 'costly', 'Everything below it has to move.'],
          ['`opacity`', 'cheap', 'The same picture, more or less see-through.'],
          ['`margin-left`', 'costly', 'The layout is calculated again.'],
          ['`left`', 'costly', 'Use `translate` instead.'],
        ] },
      { kind: 'gaps', title: 'A button that lifts', task: 'The change takes 0.2 seconds in both directions, and nothing around the button moves.', lang: 'css',
        code: '.btn {\n  [[transition]]: transform [[0.2s]] ease-out;\n}\n.btn:hover,\n.btn:[[focus-visible]] {\n  transform: [[translateY(-3px)]];\n}', extra: ['margin-top: -3px', 'animation', '2'],
        hints: ['It goes on the normal state, not on `:hover`.', 'A time needs its unit.', 'The keyboard gets the same effect.', 'Up means a negative number.'] },
    ],
  },

  ch37: {
    motion: {
      title: 'A delay, and the flash before it', before: 'Less motion for those who need it',
      html: `<div class="mv-screen scr"><b class="hi">Welcome</b></div><div class="tl"><i class="z z1">delay</i><i class="z z2">animation</i><span class="now"></span></div><div class="mv-out ru">0.0 s</div>`,
      css: `.scr { width: 14rem; height: 6rem; margin: 0 auto 1.2rem; display: grid; place-items: center; } .hi { font-size: 1.7rem; color: #2746b8; } .tl { position: relative; display: flex; width: 16rem; max-width: 100%; margin: 0 auto 1.1rem; } .z { font: 600 .82rem var(--font); text-align: center; padding: .3rem 0; } .z1 { flex: 1; background: var(--panel); border: 1px solid var(--line); } .z2 { flex: 1; background: var(--accent-soft); border: 1px solid var(--accent); }
        .now { position: absolute; top: -.4rem; bottom: -.4rem; left: 0; width: 4px; margin-left: -2px; border-radius: 9px; background: var(--accent); } .ru { text-align: center; }`,
      lang: 'css', code: '@keyframes appear {\n  from { opacity: 0; }\n}\n.hello {\n  animation: appear 1s 1s;\n}\n.hello {\n  animation: appear 1s 1s both;\n}',
      steps: [
        { say: 'The text should fade in, one second after the page opens. The first time in the shorthand is the duration, the second is the delay.', lines: [5], on: ['.tl'] },
        { say: 'During the delay, the animation has not started. So the text simply shows, although it should be hidden.', lines: [5], set: { '.now': 'left:25%' }, text: { '.ru': '0.5 s: it is already visible' }, on: ['.hi', '.z1'] },
        { say: 'At one second the animation starts with `opacity: 0`, and the text suddenly disappears. This is the flash.', lines: [2], set: { '.now': 'left:50%', '.hi': 'opacity:0' }, text: { '.ru': '1.0 s: it vanishes!' }, on: ['.ru'] },
        { say: 'Then it fades in. There is no `to`, so it ends with the normal style of the text.', lines: [2], set: { '.now': 'left:100%', '.hi': 'opacity:1' }, text: { '.ru': '2.0 s: visible again' }, on: ['.z2'] },
        { say: 'With `both`, the first keyframe already counts during the delay. The text stays hidden from the start.', lines: [8], set: { '.now': 'left:25%', '.hi': 'opacity:0' }, text: { '.ru': 'both: hidden during the delay' }, on: ['.z1'] },
        { say: 'Now it fades in only once, with no flash.', lines: [8], set: { '.now': 'left:100%', '.hi': 'opacity:1' }, text: { '.ru': 'both: one smooth fade' }, on: ['.z2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Transition or animation?', task: 'Does it need a change to start, or does it run by itself?',
        groups: [['tr', 'Transition'], ['an', 'Animation']],
        items: [
          ['A button gets darker when you point at it', 'tr', 'Two states, and a smooth way between them.'],
          ['A loading spinner that keeps turning', 'an', 'It repeats, and nobody starts it.'],
          ['A dot that grows, shrinks and changes colour', 'an', 'More than two steps: use keyframes.'],
          ['A menu slides in when a class is added', 'tr', 'The class makes the change.'],
        ] },
      { kind: 'gaps', title: 'A calm spinner', task: 'One turn per second, always at the same speed, for ever. People who asked for less motion get a slower one.', lang: 'css',
        code: '@[[keyframes]] spin {\n  to { transform: rotate(360deg); }\n}\n.spinner {\n  animation: spin 1s [[linear]] [[infinite]];\n}\n@media ([[prefers-reduced-motion]]: reduce) {\n  .spinner { animation-duration: 4s; }\n}', extra: ['ease-out', 'transition', 'prefers-color-scheme'],
        hints: ['The steps of an animation, with a name.', 'The same speed all the way.', 'It never stops.', 'The setting for people whom motion makes ill.'] },
    ],
  },

  ch38: {
    motion: {
      title: 'Change the value, not the rules', before: 'Responsive variables',
      html: `<div class="mv-page pg0"><div class="cd c1"><b>Naxos</b><span class="bt">Book</span></div><div class="cd c2"><b>Offer</b><span class="bt">Book</span></div></div><div class="mv-out ru">--brand: blue</div>`,
      css: `.pg0 { --b: #2746b8; display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; max-width: 19rem; width: 100%; margin: 0 auto .9rem; } .cd { display: grid; gap: .8rem; padding: .8rem .7rem; border: 3px solid var(--b); border-radius: 10px; justify-items: start; } .bt { background: var(--b); color: #fff; font-weight: 700; padding: .3rem .8rem; border-radius: 8px; } .ru { text-align: center; font-family: var(--mono); }`,
      lang: 'css', code: ':root {\n  --brand: blue;\n}\n.card {\n  border: 3px solid var(--brand);\n}\n.btn {\n  background: var(--brand);\n}\n.card--offer {\n  --brand: firebrick;\n}',
      steps: [
        { say: 'The colour has one name, `--brand`, and it is set in one place. The borders and the buttons all read it with `var()`.', lines: [2, 5, 8], on: ['.ru'] },
        { say: 'Change that one line, and everything that uses the name follows.', lines: [2], set: { '.pg0': '--b:#1e6b3a' }, text: { '.ru': '--brand: green' }, on: ['.c1', '.c2'] },
        { say: 'A custom property is inherited, like `color`. So one card can give the name another value, for itself and for everything inside it.', lines: [10, 11], set: { '.c2': '--b:#b22222' }, text: { '.ru': '.card--offer: firebrick' }, on: ['.c2'] },
        { say: 'Its button turned red too, although no rule says so. It reads `--brand` from its parent.', lines: [8], on: ['.c2 .bt'] },
        { say: 'Change the main colour again: the offer keeps its own value, because the nearest one counts.', lines: [2, 11], set: { '.pg0': '--b:#6a2d8f' }, text: { '.ru': '--brand: purple' }, on: ['.c1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does it work?', task: 'With `--pad: 2` and `--gap: 1rem` on `:root`.',
        groups: [['yes', 'It works'], ['no', 'It does not']],
        items: [
          ['`padding: calc(var(--pad) * 1rem)`', 'yes', 'A number times a unit.'],
          ['`padding: var(--pad)rem`', 'no', 'CSS does not glue the pieces together.'],
          ['`gap: var(--gap)`', 'yes', 'The unit is part of the value.'],
          ['`gap: var(--Gap)`', 'no', 'Capitals matter: this is another name.'],
          ['`gap: var(--space, 2rem)`', 'yes', '`--space` is not set, so the fallback is used.'],
        ] },
      { kind: 'gaps', title: 'One switch for all the spaces', task: 'Small spaces on a phone, bigger ones on wide screens. Only the value changes.', lang: 'css',
        code: '[[:root]] {\n  [[--space]]: 1rem;\n}\n@media (min-width: 768px) {\n  :root { --space: 1.5rem; }\n}\nsection { padding: [[var(--space)]]; }\n.grid { [[gap]]: var(--space); }', extra: ['$space', '.root', 'space'],
        hints: ['The `html` element, so that the whole page can read it.', 'A name with two dashes.', 'To read a value you need a function.', 'The space between grid items.'] },
    ],
  },

  ch39: {
    motion: {
      title: 'Layers decide before specificity', before: '@playground',
      html: `<div class="stk"><div class="ly u"><b>no layer</b><span class="cu"></span></div><div class="ly l3"><b>components</b><span class="c3">.btn → green</span></div><div class="ly l2"><b>base</b><span class="c2x">#main a → navy</span></div><div class="ly l1"><b>reset</b><span></span></div></div><div class="res0">Book now</div>`,
      css: `.stk { display: grid; gap: .45rem; max-width: 19rem; width: 100%; margin: 0 auto 1rem; } .ly { display: flex; justify-content: space-between; align-items: center; gap: .5rem; min-height: 2.5rem; padding: .3rem .8rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .ly b { font-size: .9rem; } .ly span { font: 600 .84rem var(--mono); } .u { border-style: dashed; opacity: .45; }
        .res0 { justify-self: center; width: max-content; margin: 0 auto; padding: .5rem 1.4rem; border-radius: 8px; background: #e6e8ef; color: #1b1f2a; font-weight: 700; }`,
      lang: 'css', code: '@layer reset, base, components;\n\n@layer base {\n  #main a { background: navy; }\n}\n@layer components {\n  .btn { background: green; }\n}\n\n.btn { background: purple; }',
      steps: [
        { say: 'The first line fixes the order of the layers. The later a layer is in the list, the stronger it is. (Here the strongest is on top.)', lines: [1], on: ['.l1', '.l2', '.l3'] },
        { say: 'In the layer `base`, a strong selector with an id wants a navy button: (1, 0, 1).', lines: [3, 4], on: ['.l2'] },
        { say: 'In `components`, a weak selector with one class wants green: (0, 1, 0).', lines: [6, 7], on: ['.l3'] },
        { say: 'Green wins. The browser compares the layers **before** the selectors, and `components` comes later in the list. (Only `!important` turns this around: there the earlier layer wins.)', lines: [1, 7], set: { '.res0': 'background:green;color:#fff', '.c2x': 'text-decoration:line-through' }, on: ['.l3', '.res0'] },
        { say: 'A rule outside every layer is stronger than all of them. That is good for a quick fix, but surprising if you forget it.', lines: [10], set: { '.u': 'opacity:1', '.res0': 'background:purple;color:#fff', '.c3': 'text-decoration:line-through' }, text: { '.cu': '.btn → purple' }, on: ['.u', '.res0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Read the new selectors', task: 'Which element gets the style?',
        groups: [['par', 'The outer element'], ['chi', 'An element inside it']],
        items: [
          ['`.card:has(img)`', 'par', 'The card, if it holds an image.'],
          ['`.card img`', 'chi', 'The image in the card.'],
          ['`.field:has(input:invalid)`', 'par', 'The field around a wrong input.'],
          ['`.card { h3 { … } }`', 'chi', 'Nested: the same as `.card h3`.'],
          ['`.card { &:hover { … } }`', 'par', '`&` is the card itself.'],
        ] },
      { kind: 'gaps', title: 'Order, once and for all', task: 'Your components must beat the framework, however strong its selectors are.', lang: 'css',
        code: '[[@layer]] framework, [[components]];\n\n@import url("framework.css") [[layer]](framework);\n\n@layer components {\n  .card {\n    [[&]]:hover { border-color: navy; }\n  }\n}', extra: ['!important', '@media', '#card'],
        hints: ['It names the layers in order.', 'The later layer wins.', 'Put the imported file into a layer.', 'The card itself, not something inside it.'] },
    ],
  },

  ch40: {
    motion: {
      title: 'The same page, for different people', before: 'Letting people choose',
      html: `<div class="set"><i class="st s1">🌙 Dark</i><i class="st s2">◐ Contrast</i><i class="st s3">Aa Bigger</i></div><div class="pga"><b class="ti">Ferry to Naxos</b><span class="mu">Every day, 5 hours</span><i class="bb">Book</i></div><div class="mv-out ru">no settings</div>`,
      css: `.set { display: flex; justify-content: center; gap: .4rem; margin-bottom: .9rem; } .st { font: 600 .84rem var(--font); padding: .3rem .55rem; border: 2px solid var(--line); border-radius: 99px; background: var(--panel); }
        .pga { display: grid; gap: .35rem; justify-items: start; align-content: start; width: 16rem; max-width: 100%; height: 10.5rem; margin: 0 auto .9rem; padding: 1rem; border-radius: 12px; background: #ffffff; color: #1f2a33; border: 1px solid #8a8fa0; font-size: 1rem; line-height: 1.4; } .mu { color: #5b6475; font-size: .9em; } .bb { font: 700 .95em var(--font); background: #3a5bd9; color: #fff; border: 2px solid transparent; border-radius: 8px; padding: .3em .9em; margin-top: .4em; } .ru { text-align: center; font: 600 .86rem var(--mono); }`,
      lang: 'css', code: ':root {\n  color-scheme: light dark;\n  --bg: #fff;     --text: #1f2a33;\n  --muted: #5b6475;\n}\n@media (prefers-color-scheme: dark) {\n  :root { --bg: #10151f; --text: #e6e9ef;\n          --muted: #a3adbd; }\n}\n@media (prefers-contrast: more) {\n  :root { --muted: var(--text); }\n  .btn { border-color: currentColor; }\n}\nh1 { font-size: 1.5rem; }',
      steps: [
        { say: 'Every colour on this page is a token. A person can set wishes in the system, and the page can read them.', lines: [3, 4], on: ['.set'] },
        { say: 'This person uses dark mode. The media query gives the tokens a second set of values: background **and** text.', lines: [6, 7, 8], set: { '.s1': 'border-color:var(--accent);background:var(--accent-soft)', '.pga': 'background:#10151f;color:#e6e9ef', '.mu': 'color:#a3adbd', '.bb': 'background:#9db2ff;color:#10151f' }, text: { '.ru': 'prefers-color-scheme: dark' }, on: ['.s1'] },
        { say: 'They also want more contrast. The grey text becomes as strong as the rest, and the button gets a visible border.', lines: [10, 11, 12], set: { '.s2': 'border-color:var(--accent);background:var(--accent-soft)', '.mu': 'color:#e6e9ef', '.bb': 'border-color:#e6e9ef' }, text: { '.ru': 'prefers-contrast: more' }, on: ['.s2'] },
        { say: 'And bigger text. There is no media query for this: sizes in `rem` follow the setting by themselves.', lines: [14], set: { '.s3': 'border-color:var(--accent);background:var(--accent-soft)', '.pga': 'font-size:1.25rem' }, text: { '.ru': 'rem follows the setting' }, on: ['.s3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which query hears it?', task: 'Match each wish with its media feature.',
        groups: [['cs', 'prefers-color-scheme'], ['rm', 'prefers-reduced-motion'], ['ct', 'prefers-contrast'], ['pr', 'print']],
        items: [
          ['“My screen is too bright at night”', 'cs', 'Dark mode.'],
          ['“Things that slide make me dizzy”', 'rm', 'Stop the big movements.'],
          ['“I cannot read light grey text”', 'ct', 'Stronger text and borders.'],
          ['“I need the timetable on paper”', 'pr', 'Hide the menu and the buttons.'],
        ] },
      { kind: 'gaps', title: 'Dark mode in pairs', task: 'Switch the background together with the text, and tell the browser that its own parts may be dark too.', lang: 'css',
        code: ':root {\n  [[color-scheme]]: light dark;\n  --bg: #ffffff;\n  --text: #1f2a33;\n}\n@media ([[prefers-color-scheme]]: [[dark]]) {\n  :root {\n    --bg: #10151f;\n    [[--text]]: #e6e9ef;\n  }\n}', extra: ['min-width', 'light', '--bg'],
        hints: ['Scrollbars and form fields follow this property.', 'What does the system say?', 'The value we wait for.', 'A dark background needs light text.'] },
    ],
  },

  /* ---------- Part J · Accessible, findable, tidy ---------- */
  ch41: {
    motion: {
      title: 'What a screen reader gets', before: 'Rule 1: use the right element',
      html: `<div class="mv-page two2"><span class="k0">×</span><small>what you see</small></div><div class="tre"><div class="rw0"><small>Role</small><b class="r0">?</b></div><div class="rw0"><small>Name</small><b class="n0">?</b></div><div class="rw0"><small>Can Tab reach it?</small><b class="f0">?</b></div></div><div class="mv-out ear0">🔊 …</div>`,
      css: `.two2 { width: 9rem; margin: 0 auto .8rem; display: grid; justify-items: center; gap: .2rem; } .k0 { display: grid; place-items: center; width: 2.8rem; height: 2.8rem; font-size: 1.6rem; border: 2px solid #1b1f2a; border-radius: 8px; } .tre { display: grid; gap: .35rem; max-width: 18rem; width: 100%; margin: 0 auto .8rem; } .rw0 { display: flex; justify-content: space-between; align-items: center; padding: .35rem .8rem; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); } .ear0 { text-align: center; }`,
      lang: 'html', code: '<div onclick="closeMenu()">×</div>\n\n<button type="button">×</button>\n\n<button type="button"\n  aria-label="Close menu">×</button>',
      steps: [
        { say: 'A small × that closes a menu. On the screen, all three versions look the same.', on: ['.k0'] },
        { say: 'As a `div`, it has no role and Tab cannot reach it. A screen reader just reads a character.', lines: [1], text: { '.r0': 'none (generic)', '.n0': 'none', '.f0': 'no', '.ear0': '🔊 “times”' }, on: ['.tre'] },
        { say: 'As a `button`, it gets the role, keyboard focus, and Enter and Space for free.', lines: [3], text: { '.r0': 'button', '.n0': '×', '.f0': 'yes', '.ear0': '🔊 “times, button”' }, on: ['.r0', '.f0'] },
        { say: 'But “times” says nothing. `aria-label` gives it a real name. Now role and name together make sense.', lines: [5, 6], text: { '.n0': 'Close menu', '.ear0': '🔊 “Close menu, button”' }, on: ['.n0', '.ear0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Where does the name come from?', task: 'Every control needs a name. What gives it here?',
        groups: [['text', 'Its own text'], ['label', 'A label'], ['alt', 'alt'], ['aria', 'aria-label']],
        items: [
          ['A button that says “Book now”', 'text', 'The best name is visible text.'],
          ['A field for an email address', 'label', 'The same words that everyone sees.'],
          ['A link that is only a logo image', 'alt', 'The text of the image becomes the name of the link.'],
          ['A button with only a 🔍', 'aria', 'There is no text, so give it a name.'],
        ] },
      { kind: 'gaps', title: 'A page to jump through', task: 'Add the pieces that help people move around quickly.', lang: 'html',
        code: '<a class="skip-link" href="[[#main]]">Skip to content</a>\n<header>\n  <[[nav]] [[aria-label]]="Main">…</nav>\n</header>\n<main id="[[main]]">\n  <h1>Ferry timetable</h1>\n  <[[h2]]>Summer</h2>\n</main>', extra: ['h4', 'div', 'alt'],
        hints: ['It jumps past the menu, to an id.', 'The landmark for menus.', 'It names this menu, because a page can have several.', 'The target of the skip link.', 'After h1, do not skip a level.'] },
    ],
  },

  ch42: {
    motion: {
      title: 'The focus that jumps around', before: 'Text that can be adjusted',
      html: `<div class="mv-screen scr"><i class="b0 x1">1 Name</i><i class="b0 x2">2 Email</i><i class="b0 x3">3 Date</i><i class="b0 x4">4 Send</i></div><div class="mv-out ru">order in the HTML: 1 2 3 4</div>`,
      css: `.scr { position: relative; width: 17rem; max-width: 100%; height: 9.6rem; margin: 0 auto .9rem; } .b0 { position: absolute; width: 7.4rem; height: 3.4rem; display: grid; place-items: center; font: 700 .95rem var(--font); background: #e6eaf3; border: 2px solid #8a8fa0; border-radius: 8px; } .x1 { left: .7rem; top: .8rem; } .x2 { left: 8.7rem; top: .8rem; } .x3 { left: .7rem; top: 5rem; } .x4 { left: 8.7rem; top: 5rem; } .ru { text-align: center; }
        .b0.is-on { outline: 4px solid #e08a00; outline-offset: 0; }`,
      steps: [
        { say: 'Four parts of a form. The orange ring is the keyboard focus. Tab follows the order of the **HTML**.', on: ['.x1'] },
        { say: 'Tab: to the second. The eye goes the same way.', text: { '.ru': 'Tab' }, on: ['.x2'] },
        { say: 'Now someone changes the places with CSS, using `order` or grid placement. The HTML stays the same.', set: { '.x2': 'left:8.7rem;top:5rem', '.x3': 'left:8.7rem;top:.8rem', '.x4': 'left:.7rem;top:.8rem', '.x1': 'left:.7rem;top:5rem' }, text: { '.ru': 'order: …' } },
        { say: 'Tab again, from the start. The first stop is at the bottom.', text: { '.ru': 'Tab: 1' }, on: ['.x1'] },
        { say: 'The next one is beside it…', text: { '.ru': 'Tab: 2' }, on: ['.x2'] },
        { say: '…then up, and then to the left. The ring jumps, and people get lost. A screen reader reads in this order too. If the order matters, change the HTML.', text: { '.ru': 'Tab: 3, then 4' }, on: ['.x3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Who gets it?', task: 'Some ways of hiding are for the eyes, some for screen readers, some for both.',
        groups: [['none', 'Hidden from everyone'], ['sr', 'Only heard'], ['eye', 'Only seen']],
        items: [
          ['`display: none`', 'none', 'It is not there for anybody.'],
          ['`class="visually-hidden"`', 'sr', 'Good for the name of an icon button.'],
          ['`aria-hidden="true"`', 'eye', 'Good for decoration.'],
          ['The `hidden` attribute', 'none', 'Like `display: none`.'],
        ] },
      { kind: 'sort', title: 'Enough contrast?', task: 'WCAG level AA asks for 4.5 : 1 for normal text, and 3 : 1 for large text and for the borders of fields.',
        groups: [['ok', 'Enough'], ['no', 'Not enough']],
        items: [
          ['Normal text with 7 : 1', 'ok', 'Well above 4.5 : 1.'],
          ['Normal text with 3.2 : 1', 'no', 'It needs 4.5 : 1.'],
          ['A big heading with 3.2 : 1', 'ok', 'Large text needs 3 : 1.'],
          ['The border of a field with 1.6 : 1', 'no', 'It needs 3 : 1.'],
        ] },
    ],
  },

  ch43: {
    motion: {
      title: 'A shared link builds its card', before: 'Icons and theme colour',
      html: `<div class="mv-page cht"><div class="msg">Look at this! 👇</div><div class="crd0"><div class="im0">?</div><div class="tx0"><b class="t0">thalassa.example</b><span class="d0"></span><small class="u0"></small></div></div></div>`,
      css: `.cht { width: 16.5rem; max-width: 100%; margin: 0 auto; min-height: 15.5rem; background: #e8f0e4; } .msg { width: max-content; background: #fff; border-radius: 12px; padding: .3rem .7rem; margin-bottom: .5rem; } .crd0 { background: #fff; border-radius: 12px; overflow: hidden; } .im0 { height: 6.4rem; display: grid; place-items: center; background: #d3d8e4; font-size: 2rem; font-weight: 700; color: #50525d; } .tx0 { padding: .5rem .7rem .6rem; display: grid; gap: .3rem; min-height: 5.6rem; align-content: start; line-height: 1.35; } .d0 { font-size: .88rem; }`,
      lang: 'html', code: '<meta property="og:title"\n  content="Kayak at sunset in Chania">\n<meta property="og:description"\n  content="Two hours, small groups.">\n<meta property="og:image"\n  content="https://thalassa.example/share.jpg">\n<meta property="og:url"\n  content="https://thalassa.example/sunset">',
      steps: [
        { say: 'Someone pastes a link in a chat. Without Open Graph tags, the app has to guess, and the card is poor.', on: ['.crd0'] },
        { say: '`og:title` gives the card its title. It can be friendlier than the title of the page.', lines: [1, 2], text: { '.t0': 'Kayak at sunset in Chania' }, on: ['.t0'] },
        { say: '`og:description` adds one short sentence.', lines: [3, 4], text: { '.d0': 'Two hours, small groups.' }, on: ['.d0'] },
        { say: '`og:image` is the big picture. It needs the **full** address, because the app is not on your site.', lines: [5, 6], set: { '.im0': 'background:linear-gradient(#ffb36b,#e8734a 55%,#2b5f8a 56%)' }, text: { '.im0': '🛶' }, on: ['.im0'] },
        { say: '`og:url` says which address is the real one, without tracking codes.', lines: [7, 8], text: { '.u0': 'thalassa.example' }, on: ['.u0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Who reads this line?', task: 'All of them are in the head. Who uses each one most?',
        groups: [['search', 'Search engines'], ['chat', 'Chat apps'], ['phone', 'The browser']],
        items: [
          ['`<meta name="description" …>`', 'search', 'Often the grey text under a result.'],
          ['`<meta property="og:image" …>`', 'chat', 'The picture of the link card.'],
          ['`<meta name="theme-color" …>`', 'phone', 'The colour of the browser’s bar.'],
          ['`<link rel="canonical" …>`', 'search', 'The real address of the page.'],
          ['`<link rel="icon" …>`', 'phone', 'The small icon on the tab.'],
        ] },
      { kind: 'gaps', title: 'A good head', task: 'The title is unique and starts with the important words. People can zoom.', lang: 'html',
        code: '<meta name="[[viewport]]" content="width=device-width, [[initial-scale=1]]">\n<title>[[Sunset kayak tours in Chania]] | Thalassa</title>\n<meta name="[[description]]" content="Paddle along the old harbour with a guide.">', extra: ['Home', 'user-scalable=no', 'og:title'],
        hints: ['The line that makes phones use their real width.', 'Nothing here may block zoom.', 'What is this page? “Home” does not say it.', 'The sentence for the search result.'] },
    ],
  },

  ch44: {
    motion: {
      title: 'From general to specific', before: 'Naming: say what it is, not how it looks',
      html: `<div class="mv-page prev"><b class="h0">Tours</b><div class="ca0"><span class="p0">Sunset cruise</span><span class="b1">Book</span></div></div><div class="mv-out ru">the browser’s own styles</div>`,
      css: `.prev { width: 16rem; max-width: 100%; min-height: 11.6rem; margin: 0 auto .9rem; padding: .5rem; font-family: "Times New Roman", serif; box-shadow: none; border: 1px solid #8a8fa0; } .h0 { display: block; font-size: 1.6rem; margin: 1rem 0; } .ca0 { display: grid; justify-items: start; gap: .1rem; border: 1px solid transparent; border-radius: 10px; } .b1 { background: #e4e4e4; border: 1px solid #777; padding: 0 .4rem; border-radius: 3px; } .ru { text-align: center; font-family: var(--mono); }`,
      lang: 'css', code: '@layer reset, base, layout, components;\n:root { --brand: #3a5bd9; }\n@layer reset {\n  h1, p { margin: 0; }\n}\n@layer base {\n  body { font-family: system-ui; }\n}\n@layer layout {\n  main { padding: 1rem; }\n}\n@layer components {\n  .card { … }  .btn { … }\n}',
      steps: [
        { say: 'A page without your CSS. A tidy stylesheet goes from the most general rules to the most specific, and each group only adds.', lines: [1], on: ['.prev'] },
        { say: '**Reset:** remove what differs from what you want, such as big margins.', lines: [3, 4, 5], set: { '.h0': 'margin:0' }, text: { '.ru': 'reset' }, on: ['.h0'] },
        { say: '**Base:** how plain elements look everywhere.', lines: [6, 7, 8], set: { '.prev': 'font-family:var(--font)' }, text: { '.ru': 'base' }, on: ['.prev'] },
        { say: '**Layout:** where the big parts go.', lines: [9, 10, 11], set: { '.prev': 'padding:1rem', '.h0': 'margin:0 0 .7rem' }, text: { '.ru': 'layout' }, on: ['.prev'] },
        { say: '**Components:** the small parts with a name. They use the tokens, so a new brand colour is still one line.', lines: [2, 12, 13], set: { '.ca0': 'padding:.8rem;border-color:#b8bfd0;gap:.6rem', '.b1': 'background:#3a5bd9;border-color:#3a5bd9;color:#fff;font-weight:700;padding:.3rem .9rem;border-radius:8px' }, text: { '.ru': 'components' }, on: ['.ca0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Will the name survive?', task: 'Imagine a new design next year.',
        groups: [['good', 'Good name'], ['bad', 'It will lie or confuse']],
        items: [
          ['`.error-message`', 'good', 'It says what it is for.'],
          ['`.red-text`', 'bad', 'What if errors become orange?'],
          ['`.card__title`', 'good', 'BEM: the title part of a card.'],
          ['`.left-col`', 'bad', 'On a phone it is not on the left.'],
          ['`.box2`', 'bad', 'It means nothing to the next person.'],
        ] },
      { kind: 'order', title: 'Why is it not blue?', task: 'You wrote `color: blue`, but the text is black. Put the steps in a good order.',
        items: [
          ['Right-click the text and choose Inspect', 'Start by finding the element.'],
          ['Look for your rule in the Styles panel', 'You have the element. Does your rule reach it at all?'],
          ['See that your line is crossed out', 'The rule is there. Did it win?'],
          ['Find the stronger rule above it', 'Something else won. What?'],
          ['Lower the specificity of that rule', 'Fix the cause, without `!important`.'],
        ] },
    ],
  },

  /* ---------- Part L · JavaScript in depth ---------- */
  js21: {
    motion: {
      title: 'The round trip of a for loop', before: 'Walking through an array by index',
      html: `<div class="lpv">i = <b class="lpi">–</b></div><div class="lpq">i &lt;= 3 ?</div><div class="mv-out lpo">console:</div>`,
      css: `& { text-align: center; } .lpv { font: 700 1.5rem var(--mono); margin-bottom: .7rem; } .lpi { display: inline-block; min-width: 1.4em; border: 2px solid var(--accent); border-radius: 8px; padding: .1rem .3rem; }
        .lpq { display: inline-block; font-family: var(--mono); border: 2px solid var(--line); border-radius: 999px; padding: .35rem .9rem; margin-bottom: .9rem; background: var(--panel); } .lpo { white-space: pre-line; text-align: left; }`,
      lang: 'js', code: "for (let i = 1; i <= 3; i++) {\n  console.log('Deck ' + i);\n}\nconsole.log('Done');",
      steps: [
        { say: '**Start.** `let i = 1` runs once, and never again.', lines: [1], text: { '.lpi': '1' }, on: ['.lpi'] },
        { say: '**Condition.** Is 1 at most 3? Yes, so the block may run.', lines: [1], text: { '.lpq': '1 <= 3 ? yes' }, set: { '.lpq': 'border-color:var(--good)' }, on: ['.lpq'] },
        { say: 'The block runs with `i` at 1.', lines: [2], text: { '.lpo': 'Deck 1' }, on: ['.lpo'] },
        { say: '**Step.** `i++` makes `i` 2. Then the condition is checked again: 2 is at most 3.', lines: [1], text: { '.lpi': '2', '.lpq': '2 <= 3 ? yes' }, on: ['.lpi', '.lpq'] },
        { say: 'The second round. After it, the step makes `i` 3, which is still allowed.', lines: [2], text: { '.lpo': 'Deck 1\nDeck 2' }, on: ['.lpo'] },
        { say: 'The third round prints Deck 3.', lines: [2], text: { '.lpi': '3', '.lpq': '3 <= 3 ? yes', '.lpo': 'Deck 1\nDeck 2\nDeck 3' }, on: ['.lpo'] },
        { say: 'The step runs once more: `i` is 4. Now the condition is false. The loop ends, and the code after it goes on.', lines: [1, 4], text: { '.lpi': '4', '.lpq': '4 <= 3 ? no', '.lpo': 'Deck 1\nDeck 2\nDeck 3\nDone' }, set: { '.lpq': 'border-color:var(--warn)' }, on: ['.lpi', '.lpq'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'Two rounds, step by step', task: 'The loop is `for (let i = 0; i < 2; i++) { … }`. Tap what happens, in order.',
        items: [
          ['`i` starts at 0', 'The start part runs first, once.'],
          ['Is 0 < 2? Yes', 'Before any round, the condition is checked.'],
          ['The block runs with `i` = 0', 'The condition was true.'],
          ['`i` becomes 1, and 1 < 2 is true', 'After a round comes the step, then the condition.'],
          ['The block runs with `i` = 1', 'One more round is allowed.'],
          ['`i` becomes 2, and 2 < 2 is false', 'The step, then the condition: this time it says no.'],
          ['The loop is over', 'Nothing is left to do.'],
        ] },
      { kind: 'sort', title: 'Which loop?', task: 'Choose the loop that fits best.',
        groups: [['of', 'for…of'], ['for', 'classic for'], ['while', 'while']],
        items: [
          ['Show every dish of a menu', 'of', 'Every item, no index needed.'],
          ['Print the numbers from 1 to 12', 'for', 'You are counting, and you know the end.'],
          ['Throw dice until you get a six', 'while', 'Nobody knows how many throws it takes.'],
          ['Compare each stop with the next one', 'for', 'You need the index to reach the neighbour.'],
          ['Add up all the prices', 'of', 'Every item once.'],
        ] },
      { kind: 'gaps', title: 'No round too many', task: 'Complete the loop, so that it visits every item of the array.', lang: 'js',
        code: "for (let i = [[0]]; i [[<]] stops.[[length]]; [[i++]]) {\n  console.log(stops[i]);\n}", extra: ['1', '<=', 'size'],
        hints: ['The first index of an array.', 'The last index is one less than the length.', 'How many items there are.', 'Go to the next index.'] },
    ],
  },

  js22: {
    motion: {
      title: 'Two names, one object', before: 'const protects the name, not the object',
      html: `<div class="rfg"><div class="rfn n1">trip</div><div class="rfa a1x">→</div><div class="rfb b1">{ to: 'Naxos', price: <b class="rp">39</b> }</div>
        <div class="rfn n2">other</div><div class="rfa a2x">↗</div><div class="rfb b2">{ to: 'Naxos', price: <b class="rp2">30</b> }</div></div><div class="mv-out rfo">trip.price is 39</div>`,
      css: `.rfg { display: grid; grid-template-columns: auto auto 1fr; gap: 1.1rem .5rem; align-items: center; max-width: 25rem; margin: 0 auto 1rem; } .rfn { font: 700 1rem var(--mono); border: 2px solid var(--accent); border-radius: 8px; padding: .3rem .5rem; text-align: center; } .rfa { font-size: 1.3rem; }
        .rfb { font: .88rem var(--mono); border: 2px solid var(--line); border-radius: 10px; padding: .6rem .5rem; background: var(--panel); } .n2, .a2x, .b2 { opacity: 0; } .rfo { text-align: center; }`,
      lang: 'js', code: "const trip = { to: 'Naxos', price: 39 };\nlet other = trip;\nother.price = 45;\nother = { ...trip, price: 30 };",
      steps: [
        { say: 'The object is somewhere in memory. The name `trip` leads to it: it holds a **reference**, like an address.', lines: [1], on: ['.n1', '.b1'] },
        { say: '`other = trip` copies the address, not the object. Now two names lead to the same place.', lines: [2], set: { '.n2': 'opacity:1', '.a2x': 'opacity:1' }, on: ['.n2', '.a2x', '.b1'] },
        { say: 'We change the price through the name `other`…', lines: [3], text: { '.rp': '45' }, on: ['.n2', '.b1'] },
        { say: '…and `trip.price` is 45 as well. Nobody “updated” `trip`: there was only ever one object.', lines: [3], text: { '.rfo': 'trip.price is 45' }, on: ['.n1', '.rfo'] },
        { say: 'The three dots make a **new** object, and now `other` leads there. From here on, the two are separate.', lines: [4], set: { '.b2': 'opacity:1' }, text: { '.a2x': '→', '.rfo': 'trip.price is still 45' }, on: ['.n2', '.b2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Same object or a new one?', task: 'There is an array `list`. What does each line give you?',
        groups: [['same', 'The same array'], ['new', 'A new array']],
        items: [
          ['`const a = list`', 'same', 'Only the reference is copied.'],
          ['`const b = [...list]`', 'new', 'The square brackets make a new array.'],
          ['`const c = list.sort()`', 'same', 'sort changes the array itself, and gives it back.'],
          ['`const d = list.filter((x) => true)`', 'new', 'filter always makes a new array, also when everything stays.'],
          ['`const e = structuredClone(list)`', 'new', 'A new array, and new objects inside it too.'],
          ['`const f = list.map((x) => x)`', 'new', 'map always makes a new array.'],
        ] },
      { kind: 'gaps', title: 'Change a copy', task: 'Make a new trip with another price. The old one stays as it is.', lang: 'js',
        code: "const trip = { to: 'Naxos', price: 39 };\nconst offer = { [[...]][[trip]], [[price]]: 30 };\nconsole.log(trip.price);   // [[39]]", extra: ['offer', '45', '&&'],
        hints: ['Three characters that copy all the keys.', 'What do you copy from?', 'The key that gets a new value.', 'Did the original change?'] },
    ],
  },

  js23: {
    motion: [
      {
        title: 'Looking for a name, from the inside out', before: 'The place where a function is written decides',
        html: `<div class="scA"><small>the outermost scope</small><span class="scv v1">island = 'Naxos'</span><div class="scB"><small>show()</small><span class="scv v2">price = 39</span><div class="scC"><small>if { }</small><span class="scv v3">note = 'not cheap'</span><div class="scq">?</div></div></div></div>`,
        css: `.scA, .scB, .scC { border: 2px solid var(--line); border-radius: 12px; padding: .55rem .7rem .7rem; } .scA { max-width: 22rem; margin: 0 auto; background: var(--panel); } .scB { margin-top: .6rem; } .scC { margin-top: .6rem; } small { display: block; color: var(--muted); }
          .scv { display: inline-block; font: .92rem var(--mono); padding: .15rem .45rem; border-radius: 6px; border: 1px solid var(--line); } .scq { margin-top: .6rem; font: 700 .98rem var(--mono); }`,
        lang: 'js', code: "const island = 'Naxos';\nfunction show() {\n  const price = 39;\n  if (price > 30) {\n    const note = 'not cheap';\n    console.log(note, island);\n  }\n  console.log(note);\n}",
        steps: [
          { say: 'Three scopes, one inside the other. Each has its own variables.', lines: [1, 3, 5] },
          { say: 'Line 6 needs `note`. JavaScript looks **here** first, inside the `if`. Found at once.', lines: [6], text: { '.scq': 'note? → here' }, set: { '.v3': 'background:var(--accent-soft)' }, on: ['.scC'] },
          { say: 'It also needs `island`. It is not here…', lines: [6], text: { '.scq': 'island? → not here' }, on: ['.scC'] },
          { say: '…so JavaScript goes one step **out**, to the function. Not there either.', lines: [6], text: { '.scq': 'island? → not in show()' }, on: ['.scB'] },
          { say: 'One more step out: there it is. Looking outwards always works like this.', lines: [1, 6], text: { '.scq': 'island? → found outside' }, set: { '.v1': 'background:var(--accent-soft)' }, on: ['.scA'] },
          { say: 'Line 8 is **outside** the `if` and needs `note`. JavaScript looks here and further out, but never into an inner box. So this is a `ReferenceError`.', lines: [8], text: { '.scq': 'note, from line 8? → ReferenceError' }, set: { '.scC': 'border-style:dashed' }, on: ['.scB'] },
        ],
      },
      {
        title: 'The function that leaves home with a backpack', before: 'What a closure is',
        html: `<div class="bkh"><small>makeCounter()</small><span class="bkv kv0">count = 0</span><span class="bkf kf0">next</span></div><div class="bkw"><small>your script</small><div class="bkf2"><b>counter</b><span class="bkp">🎒 count = <b class="bkn">0</b></span></div></div><div class="mv-out bko">console:</div>`,
        css: `.bkh, .bkw { border: 2px solid var(--line); border-radius: 12px; padding: .5rem .7rem .7rem; max-width: 20rem; margin: 0 auto .8rem; min-height: 4.6rem; } .bkw { background: var(--panel); } small { display: block; color: var(--muted); margin-bottom: .3rem; }
          .bkh { opacity: .25; } .bkv, .bkf { display: inline-block; font: .95rem var(--mono); border-radius: 6px; padding: .2rem .5rem; margin-right: .5rem; border: 2px solid var(--line); opacity: 0; } .bkf { border-color: var(--accent); }
          .bkf2 { display: flex; flex-wrap: wrap; gap: .3rem .7rem; align-items: center; font: .95rem var(--mono); opacity: 0; } .bkp { border: 2px solid var(--accent); border-radius: 10px; padding: .2rem .5rem; background: var(--accent-soft); } .bko { white-space: pre-line; }`,
        lang: 'js', code: "function makeCounter() {\n  let count = 0;\n  function next() {\n    count = count + 1;\n    return count;\n  }\n  return next;\n}\nconst counter = makeCounter();\nconsole.log(counter());\nconsole.log(counter());",
        steps: [
          { say: 'Line 9 calls `makeCounter`. A room opens for this call, with its own variables.', lines: [9], set: { '.bkh': 'opacity:1' }, on: ['.bkh'] },
          { say: 'In the room there is a new variable, `count`, with 0 in it.', lines: [2], set: { '.kv0': 'opacity:1' }, on: ['.kv0'] },
          { say: 'And a new function, `next`. It is only **made** here; it does not run yet. It was written next to `count`, so it can use it.', lines: [3, 4, 5, 6], set: { '.kf0': 'opacity:1' }, on: ['.kf0'] },
          { say: '`return next` hands the function out, and `makeCounter` ends. But `next` still needs `count`, so it takes the variable along, as if in a backpack.', lines: [7, 9], set: { '.kf0': 'opacity:.2', '.kv0': 'opacity:.2', '.bkh': 'opacity:.45;border-style:dashed', '.bkf2': 'opacity:1' }, on: ['.bkf2'] },
          { say: 'Line 10 calls `counter()`. The function needs `count`, finds it in the backpack, and makes it 1.', lines: [10, 4], text: { '.bkn': '1', '.bko': '1' }, on: ['.bkp', '.bko'] },
          { say: 'Line 11 calls it again. The variable is still there, with 1 in it, so now it becomes 2. `let count = 0` did **not** run again.', lines: [11, 4], text: { '.bkn': '2', '.bko': '1\n2' }, on: ['.bkp', '.bko'] },
        ],
      },
      {
        title: 'Two calls, two backpacks', before: 'It keeps the variable, not a copy of the value',
        html: `<div class="twg"><div class="twb t1"><b>adults</b><span class="twp p1x">🎒 count = <b class="tn1">0</b></span></div><div class="twb t2"><b>children</b><span class="twp p2x">🎒 count = <b class="tn2">0</b></span></div></div><div class="mv-out two">Nothing called yet</div>`,
        css: `.twg { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; max-width: 22rem; margin: 0 auto .9rem; } .twb { opacity: 0; display: grid; gap: .4rem; justify-items: center; border: 2px solid var(--line); border-radius: 12px; padding: .7rem .3rem; font: .95rem var(--mono); background: var(--panel); } .twp { border: 2px solid var(--accent); border-radius: 10px; padding: .2rem .4rem; background: var(--accent-soft); } .p2x { border-color: var(--warn); } .two { text-align: center; }`,
        lang: 'js', code: "const adults = makeCounter();\nconst children = makeCounter();\nadults();\nadults();\nchildren();\nadults();",
        steps: [
          { say: 'The first call of `makeCounter` makes a variable `count` and a function that keeps it.', lines: [1], set: { '.t1': 'opacity:1' }, on: ['.t1'] },
          { say: 'The second call runs the same code again. It makes **another** `count` and another function.', lines: [2], set: { '.t2': 'opacity:1' }, on: ['.t2'] },
          { say: '`adults()` twice: only the first backpack changes.', lines: [3, 4], text: { '.tn1': '2', '.two': 'adults() gives 1, then 2' }, on: ['.p1x'] },
          { say: '`children()` finds its own `count`, which is still 0, and makes it 1.', lines: [5], text: { '.tn2': '1', '.two': 'children() gives 1' }, on: ['.p2x'] },
          { say: '`adults()` goes on from 2. One code, two calls, two variables.', lines: [6], text: { '.tn1': '3', '.two': 'adults() gives 3' }, on: ['.p1x'] },
        ],
      },
    ],
    warmup: [
      { kind: 'sort', title: 'Can this line see it?', task: '`const a` is at the top of the script. `const b` is inside `function f() { }`. `const c` is inside an `if` in `f`.',
        groups: [['yes', 'Works'], ['no', 'ReferenceError']],
        items: [
          ['Using `a` inside `f`', 'yes', 'From inside, you can look out.'],
          ['Using `b` at the top of the script', 'no', 'From outside, you cannot look into a function.'],
          ['Using `b` inside the `if`', 'yes', 'The function is around the if.'],
          ['Using `c` after the `if`, still in `f`', 'no', 'The variable belongs to the block of the if.'],
          ['Using `a` inside the `if`', 'yes', 'Two steps out: from the if to the function, then to the script.'],
        ] },
      { kind: 'gaps', title: 'Build a counter', task: 'Complete the function, so that it returns a function that counts.', lang: 'js',
        code: "function makeCounter() {\n  [[let]] count = 0;\n  [[return]] () => {\n    count[[++]];\n    return [[count]];\n  };\n}\nconst next = makeCounter[[()]];", extra: ['const', 'next', 'break'],
        hints: ['The value will change.', 'Hand the inner function out.', 'One more.', 'What should each call give?', 'Call it once, to get the counter.'] },
      { kind: 'order', title: 'The life of a counter', task: 'Tap what happens, in order.',
        items: [
          ['`makeCounter()` is called', 'Nothing exists before the first call.'],
          ['A new variable `count` is made', 'The first line inside the function.'],
          ['The inner function is made next to it', 'It has to exist before it can be returned.'],
          ['`makeCounter` ends and returns the inner function', 'The outer function has done its job.'],
          ['You call the inner function', 'Now you have it, and can use it.'],
          ['It finds `count` where it was written, and adds 1', 'The last thing: the variable is still alive.'],
        ] },
    ],
  },

  js24: {
    motion: [
      {
        title: 'once(): a function with a memory', before: 'Closures in loops',
        html: `<div class="ong"><div class="onc"><b>pay()</b></div><div class="onw"><small>the wrapper’s backpack</small><span class="onv">done = <b class="ond">false</b></span><span class="onv">result = <b class="onr">undefined</b></span></div><div class="onf"><b>fn</b>: really pays</div></div><div class="mv-out ono">Payments: 0</div>`,
        css: `.ong { display: grid; gap: .6rem; max-width: 19rem; margin: 0 auto .9rem; } .onc, .onw, .onf { border: 2px solid var(--line); border-radius: 12px; padding: .5rem .7rem; font: .95rem var(--mono); background: var(--panel); } .onc, .onf { text-align: center; } .onw { border-color: var(--accent); background: var(--accent-soft); } small { display: block; font-family: var(--sans, inherit); color: var(--muted); } .onv { display: block; } .ono { text-align: center; }`,
        lang: 'js', code: "return (...args) => {\n  if (!done) {\n    done = true;\n    result = fn(...args);\n  }\n  return result;\n};",
        steps: [
          { say: 'Somebody presses Pay. The page calls the **wrapper**, not the original function.', lines: [1], on: ['.onc'] },
          { say: 'The wrapper looks at what it remembers: `done` is false, so this is the first time.', lines: [2], on: ['.onw'] },
          { say: 'It notes that it is done, and calls the original function. This one really pays.', lines: [3, 4], text: { '.ond': 'true', '.ono': 'Payments: 1' }, on: ['.onf', '.ono'] },
          { say: 'It keeps the result, and gives it back.', lines: [4, 6], text: { '.onr': "'Ticket KA-7'" }, on: ['.onw'] },
          { say: 'The person presses again. Now `done` is true, so the original function is not called.', lines: [2], set: { '.onf': 'opacity:.35' }, on: ['.onc', '.onw'] },
          { say: 'The answer is the remembered result. Still only one payment.', lines: [6], on: ['.onw', '.ono'] },
        ],
      },
      {
        title: 'One i for all, or one for each round', before: 'Old values: when a copy was made',
        html: `<div class="vlh vh1">var</div><div class="vlr"><span class="vlf f1x">fn 1</span><span class="vlf f2x">fn 2</span><span class="vlf f3x">fn 3</span></div><div class="vls">i = <b class="vli">1</b></div>
          <div class="vlh">let</div><div class="vlr"><span class="vlf g1x">fn 1<br>🎒 i = 1</span><span class="vlf g2x">fn 2<br>🎒 i = 2</span><span class="vlf g3x">fn 3<br>🎒 i = 3</span></div><div class="mv-out vlo">The loops start</div>`,
        css: `.vlh { font: 700 1rem var(--mono); margin: .2rem 0; } .vlr { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; } .vlf { border: 2px solid var(--accent); border-radius: 8px; padding: .3rem .1rem; text-align: center; font: .88rem var(--mono); opacity: 0; background: var(--panel); } .vls { margin: .5rem 0 .9rem; border: 2px solid var(--warn); border-radius: 8px; padding: .3rem; text-align: center; font-family: var(--mono); } .vlo { margin-top: .8rem; text-align: center; }`,
        lang: 'js', code: "for (var i = 1; i <= 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}\nfor (let i = 1; i <= 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}",
        steps: [
          { say: 'With `var`, there is one variable `i` for all the rounds. The first round makes a function that will run later.', lines: [1, 2], set: { '.f1x': 'opacity:1' }, on: ['.f1x', '.vls'] },
          { say: 'The next rounds make two more functions. All three look at the **same** `i`.', lines: [1, 2], set: { '.f2x': 'opacity:1', '.f3x': 'opacity:1' }, text: { '.vli': '3' }, on: ['.f2x', '.f3x', '.vls'] },
          { say: 'The loop ends when `i <= 3` is false. So now `i` is 4. No function has run yet.', lines: [1], text: { '.vli': '4', '.vlo': 'The first loop is over' }, on: ['.vls'] },
          { say: 'With `let`, every round has its **own** `i`, and the function of that round keeps it.', lines: [4, 5], set: { '.g1x': 'opacity:1', '.g2x': 'opacity:1;transition-delay:.3s', '.g3x': 'opacity:1;transition-delay:.6s' }, on: ['.g1x', '.g2x', '.g3x'] },
          { say: 'The timers fire. The functions of the first loop all read the one shared `i`, which is 4.', lines: [2], text: { '.vlo': '4 4 4' }, on: ['.f1x', '.f2x', '.f3x', '.vls'] },
          { say: 'The functions of the second loop each read their own `i`.', lines: [5], text: { '.vlo': '4 4 4, then 1 2 3' }, on: ['.g1x', '.g2x', '.g3x'] },
        ],
      },
    ],
    warmup: [
      { kind: 'sort', title: 'Old or present value?', task: '`let seats = 4;` then a function is made, then `seats = 1;`. What does the function see?',
        groups: [['old', '4'], ['now', '1']],
        items: [
          ['`const f = () => seats;`', 'now', 'It reads the variable itself.'],
          ['`const copy = seats; const f = () => copy;`', 'old', 'A new variable got a copy, and the function reads that one.'],
          ['`const make = (n) => () => n; const f = make(seats);`', 'old', 'A parameter is a new variable with a copy of the value.'],
          ['`function f() { return seats; }`', 'now', 'It makes no difference how the function is written.'],
        ] },
      { kind: 'gaps', title: 'Write once()', task: 'The function may run only the first time.', lang: 'js',
        code: "function once(fn) {\n  let done = [[false]];\n  let result;\n  return (...args) => {\n    if (![[done]]) {\n      done = [[true]];\n      result = [[fn]](...args);\n    }\n    return [[result]];\n  };\n}", extra: ['once', 'null', 'args'],
        hints: ['It has not run yet.', 'Has it run before?', 'Remember it.', 'Now call the original function.', 'Always give this back, new or remembered.'] },
    ],
  },

  js25: {
    motion: {
      title: 'Who is in front of the dot?', before: 'How a method loses its object',
      html: `<div class="dtg"><div class="dto o1x"><b>naxos</b><span>to: 'Naxos'</span></div><div class="dto o2x"><b>milos</b><span>to: 'Milos'</span></div></div><div class="dtf">label() { return <b class="dtt">this</b>.to }</div><div class="mv-out dtr">Nobody has called it yet</div>`,
      css: `.dtg { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; max-width: 20rem; margin: 0 auto .8rem; } .dto { display: grid; justify-items: center; border: 2px solid var(--line); border-radius: 12px; padding: .6rem .3rem; font: .95rem var(--mono); background: var(--panel); }
        .dtf { max-width: 20rem; margin: 0 auto .9rem; text-align: center; border: 2px solid var(--accent); border-radius: 12px; padding: .6rem .3rem; font: .92rem var(--mono); } .dtt { margin: 0 .3rem; padding: .05rem .3rem; border-radius: 5px; background: var(--accent-soft); } .dtr { text-align: center; }`,
      lang: 'js', code: "naxos.label();\nmilos.label();\nconst fn = naxos.label;\nfn();\nsetTimeout(() => naxos.label(), 1000);",
      steps: [
        { say: 'Two objects share one function. Before a call, `this` has no value at all.', on: ['.dtf'] },
        { say: '`naxos.label()`: the object in front of the dot is `naxos`, so for this call `this` is `naxos`.', lines: [1], text: { '.dtt': 'naxos', '.dtr': "'Naxos'" }, on: ['.o1x', '.dtt'] },
        { say: '`milos.label()`: the same function, another object in front of the dot.', lines: [2], text: { '.dtt': 'milos', '.dtr': "'Milos'" }, on: ['.o2x', '.dtt'] },
        { say: 'Line 3 does not call anything. It takes only the function, without its object.', lines: [3], text: { '.dtt': 'this', '.dtr': 'no call, no this' }, on: ['.dtf'] },
        { say: '`fn()` has no dot. Nobody is in front of it, so `this` is lost: in a module it is `undefined`.', lines: [4], text: { '.dtt': 'undefined', '.dtr': 'TypeError' }, set: { '.dtt': 'background:var(--warn-soft)' }, on: ['.dtt', '.dtr'] },
        { say: 'The repair: hand over an arrow function that makes the call **with** the dot. When the timer fires, `naxos` is in front again.', lines: [5], text: { '.dtt': 'naxos', '.dtr': "after 1 s: 'Naxos'" }, set: { '.dtt': 'background:var(--accent-soft)' }, on: ['.o1x', '.dtt'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Kept or lost?', task: '`box.more` is a normal method that uses `this`. Is `this` the box?',
        groups: [['ok', 'this is box'], ['lost', 'this is lost']],
        items: [
          ['`box.more()`', 'ok', 'The box is in front of the dot.'],
          ['`const f = box.more; f()`', 'lost', 'There is nothing in front of f.'],
          ["`button.addEventListener('click', box.more)`", 'lost', 'The browser calls it with the button as this.'],
          ["`button.addEventListener('click', () => box.more())`", 'ok', 'The arrow function makes the call with the dot.'],
          ['`box.more.bind(box)()`', 'ok', 'bind fixes this for ever.'],
          ['`setTimeout(box.more, 100)`', 'lost', 'The timer gets only the function.'],
        ] },
      { kind: 'gaps', title: 'A method and a getter', task: 'Complete the object.', lang: 'js',
        code: "const order = {\n  price: 39,\n  count: 1,\n  add(n) { [[this]].count += n; },\n  [[get]] total() { [[return]] this.price * this.count; },\n};\norder.[[add]](2);\nconsole.log(order.total);   // [[117]]", extra: ['order()', 'set', '78'],
        hints: ['The object in front of the dot.', 'It is read without brackets.', 'It has to give a value back.', 'Which method changes the count?', 'Three tickets at 39.'] },
    ],
  },

  js26: {
    motion: {
      title: 'What happens at new', before: 'Fields: the list at the top',
      html: `<div class="nwc"><b>class Ferry</b><small>constructor · sell()</small></div><div class="nwa">↓ new</div><div class="nwg"><div class="nwo q1"><b>naxos</b><span class="nk k1">to: 'Naxos'</span><span class="nk k2">seats: 300</span><span class="nk k3">sold: <b class="ns">0</b></span></div><div class="nwo q2"><b>milos</b><span>to: 'Milos'</span><span>seats: 120</span><span>sold: 0</span></div></div>`,
      css: `.nwc { max-width: 15rem; margin: 0 auto; text-align: center; border: 2px dashed var(--accent); border-radius: 12px; padding: .5rem; font-family: var(--mono); } small { display: block; color: var(--muted); } .nwa { text-align: center; margin: .35rem 0; font-weight: 700; }
        .nwg { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; max-width: 20rem; margin: 0 auto; } .nwo { display: grid; justify-items: center; gap: .15rem; border: 2px solid var(--line); border-radius: 12px; padding: .6rem .3rem; font: .9rem var(--mono); background: var(--panel); opacity: 0; } .nk { opacity: 0; }`,
      lang: 'js', code: "class Ferry {\n  constructor(to, seats) {\n    this.to = to;\n    this.seats = seats;\n    this.sold = 0;\n  }\n  sell(n) { this.sold += n; }\n}\nconst naxos = new Ferry('Naxos', 300);\nconst milos = new Ferry('Milos', 120);\nnaxos.sell(2);",
      steps: [
        { say: 'The class is only a plan. There is no ferry yet.', lines: [1], on: ['.nwc'] },
        { say: '`new` makes an empty object and links it to the methods of the class.', lines: [9], set: { '.q1': 'opacity:1' }, on: ['.q1'] },
        { say: 'Then the constructor runs. `this` is the new object, so the three lines fill it.', lines: [3, 4, 5], set: { '.k1': 'opacity:1', '.k2': 'opacity:1;transition-delay:.3s', '.k3': 'opacity:1;transition-delay:.6s' }, on: ['.q1'] },
        { say: 'Another `new`, another object from the same plan, with its own data.', lines: [10], set: { '.q2': 'opacity:1' }, on: ['.q2'] },
        { say: '`naxos.sell(2)`: the method is written once, in the class. `this` is `naxos`, so only that ferry changes.', lines: [11, 7], text: { '.ns': '2' }, on: ['.k3', '.nwc'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Plan or object?', task: 'Does it belong to the class, or to one instance?',
        groups: [['cls', 'The class'], ['one', 'One instance']],
        items: [
          ['`static fromText()`', 'cls', 'static means: called on the class.'],
          ['`this.seats`', 'one', 'Each object has its own data.'],
          ['`Ferry.companies`', 'cls', 'The name of the class is in front of the dot.'],
          ['`#sold = 0;`', 'one', 'A field is made anew for every object. Private does not mean shared.'],
          ['`naxos.free`', 'one', 'It is worked out from the data of one ferry.'],
        ] },
      { kind: 'gaps', title: 'Write the plan', task: 'Complete the class and make one object.', lang: 'js',
        code: "[[class]] Cabin {\n  #free = 4;\n  [[constructor]](number) {\n    [[this]].number = number;\n  }\n  book(n) { this.[[#free]] -= n; }\n}\nconst c = [[new]] Cabin(12);", extra: ['function', 'free', 'static'],
        hints: ['The word for a plan.', 'It runs once for each new object.', 'The new object.', 'The private field, with its full name.', 'Make an instance.'] },
      { kind: 'order', title: 'What new does', task: '`new Ferry(\'Naxos\', 300)`: tap the steps in order.',
        items: [
          ['An empty object is made', 'Something has to exist first.'],
          ['It is linked to the methods of the class', 'Before the constructor runs, so that it can already use them.'],
          ['The constructor fills it, with `this` as the new object', 'Now the data goes in.'],
          ['The object is given back to you', 'The last step: you can keep it in a variable.'],
        ] },
    ],
  },

  js27: {
    motion: {
      title: 'Looking for a method along the chain', before: 'Your own errors',
      html: `<div class="pch"><div class="pco c1x"><b>f</b><small>to, seats, cars</small></div><div class="pcl">↓ link</div><div class="pco c2x"><b>CarFerry.prototype</b><small>describe()</small></div><div class="pcl">↓ link</div><div class="pco c3x"><b>Ferry.prototype</b><small>describe(), sell()</small></div><div class="pcl">↓ link</div><div class="pco c4x"><b>Object.prototype</b><small>toString(), …</small></div></div><div class="mv-out pcr">?</div>`,
      css: `.pch { max-width: 17rem; margin: 0 auto .8rem; } .pco { border: 2px solid var(--line); border-radius: 10px; padding: .35rem .5rem; text-align: center; font: .92rem var(--mono); background: var(--panel); } small { display: block; color: var(--muted); } .pcl { text-align: center; font-size: .85rem; line-height: 1.5; } .pcr { text-align: center; }`,
      lang: 'js', code: "class Ferry {\n  sell() { … }\n  describe() { … }\n}\nclass CarFerry extends Ferry {\n  describe() { … }\n}\nconst f = new CarFerry('Naxos', 300, 50);\nf.cars;\nf.describe();\nf.sell();\nf.fly;",
      steps: [
        { say: 'The object `f` holds only its data. Each box has a link to the next one: this is the prototype chain.', lines: [8], on: ['.c1x'] },
        { say: '`f.cars` is in the object itself. Found at once.', lines: [9], text: { '.pcr': 'cars → in f' }, on: ['.c1x'] },
        { say: '`f.describe()` is not in `f`, so JavaScript follows the link. It is in the first box after it, and the search **stops** there. The one in `Ferry` is hidden: it is overridden.', lines: [10, 6], text: { '.pcr': 'describe → CarFerry' }, on: ['.c2x'] },
        { say: '`f.sell()` is not in `f` and not in `CarFerry`. One more link: here it is. This is how a class inherits.', lines: [11, 2], text: { '.pcr': 'sell → Ferry' }, on: ['.c3x'] },
        { say: '`f.fly` is nowhere. After `Object.prototype` the chain ends, and the result is `undefined`.', lines: [12], text: { '.pcr': 'fly → undefined' }, on: ['.c4x', '.pcr'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Is a, or has a?', task: 'Inheritance only fits when you can say “is a”.',
        groups: [['is', 'is a: extends'], ['has', 'has a: a key']],
        items: [
          ['Night ferry and ferry', 'is', 'A night ferry is a ferry.'],
          ['Ferry and captain', 'has', 'A ferry has a captain.'],
          ['Trip and bookings', 'has', 'A trip has many bookings.'],
          ['BookingError and Error', 'is', 'It is a special kind of error.'],
          ['Page and search box', 'has', 'The search box is a part of the page.'],
        ] },
      { kind: 'gaps', title: 'Build on Ferry', task: 'Complete the class that adds cabins.', lang: 'js',
        code: "class NightFerry [[extends]] Ferry {\n  constructor(to, cabins) {\n    [[super]](to);\n    [[this]].cabins = cabins;\n  }\n  describe() {\n    return [[super.describe()]] + ', ' + this.cabins + ' cabins';\n  }\n}", extra: ['static', 'new', 'this.describe()'],
        hints: ['The word for “builds on”.', 'First the constructor of the class above.', 'Now you may use the new object.', 'The text of the class above, not of this one.'] },
    ],
  },

  /* ---------- Part M · Modern JavaScript ---------- */
  js13: {
    motion: {
      title: 'The browser follows the imports', before: 'Habits of tidy code',
      html: `<div class="gr0"><div class="fi f1">index.html</div><div class="ar0 a1">↓</div><div class="fi f2">main.js</div><div class="ar0 a2">↙ ↘</div><div class="pr0"><div class="fi f3">menu.js</div><div class="fi f4">format.js</div></div><div class="ar0 a3">→</div></div><div class="mv-out ru">nothing loaded yet</div>`,
      css: `.gr0 { position: relative; display: grid; justify-items: center; max-width: 18rem; width: 100%; margin: 0 auto .9rem; } .fi { width: 7.4rem; text-align: center; padding: .5rem 0; border: 2px dashed var(--line); border-radius: 10px; background: var(--panel); font: 700 .92rem var(--mono); } .ar0 { height: 1.7rem; font-size: 1.1rem; line-height: 1.7rem; opacity: .25; } .pr0 { display: flex; gap: 2.4rem; } .a3 { position: absolute; bottom: .35rem; left: 50%; translate: -50% 0; } .ru { text-align: center; }`,
      lang: 'js', code: "// menu.js\nimport { money } from './format.js';\nexport function setupMenu() { … }\n\n// main.js\nimport { setupMenu } from './menu.js';\nimport { money } from './format.js';\nsetupMenu();",
      steps: [
        { say: 'The page names only one file: `<script type="module" src="main.js">`. The HTML goes on loading while the browser fetches it.', set: { '.f1': 'border-style:solid;border-color:var(--accent)', '.a1': 'opacity:1' }, text: { '.ru': 'load main.js' }, on: ['.f1'] },
        { say: 'In `main.js` the browser finds two imports, so it loads those files too.', lines: [6, 7], set: { '.f2': 'border-style:solid', '.a2': 'opacity:1' }, text: { '.ru': 'load menu.js and format.js' }, on: ['.f2'] },
        { say: '`menu.js` also needs `format.js`. It is already on its way, so it is not loaded a second time.', lines: [2], set: { '.f3': 'border-style:solid', '.f4': 'border-style:solid', '.a3': 'opacity:1' }, text: { '.ru': 'format.js: only once' }, on: ['.f3', '.f4'] },
        { say: 'Everything is here. Now the code runs, and a file always runs **after** the files it needs: first `format.js`, then `menu.js`.', set: { '.f4': 'background:var(--accent-soft)', '.f3': 'background:var(--accent-soft);transition-delay:.5s' }, text: { '.ru': 'run: format, menu …' }, on: ['.f4', '.f3'] },
        { say: '`main.js` runs last, after the whole HTML has been read. What a file does not export stays private.', lines: [8], set: { '.f2': 'background:var(--accent-soft)' }, text: { '.ru': 'run: … main' }, on: ['.f2'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Pure or not?', task: 'A pure function uses only its parameters, changes nothing outside, and gives back a result.',
        groups: [['pure', 'Pure'], ['not', 'Not pure']],
        items: [
          ['`(a, b) => a + b`', 'pure', 'The same input always gives the same output.'],
          ['`(list) => list.sort()`', 'not', 'It changes the list that it was given.'],
          ['`(list) => [...list].sort()`', 'pure', 'It works on a copy.'],
          ["`() => document.title`", 'not', 'It reads the page.'],
          ['`(n) => n * Math.random()`', 'not', 'Each call gives another result.'],
        ] },
      { kind: 'gaps', title: 'Two files', task: 'Share one function and use it in the other file.', lang: 'js',
        code: "// format.js\n[[export]] function money(n) {\n  [[return]] '€' + n.toFixed(2);\n}\n\n// main.js\n[[import]] { money } from '[[./format.js]]';\nconsole.log(money(9.5));", extra: ['format', 'require', 'console.log'],
        hints: ['Without it, the function is private.', 'Give the result back.', 'Bring it in.', 'The browser needs `./` and the ending.'] },
    ],
  },

  js14: {
    motion: {
      title: 'What await really does', before: 'When things go wrong: ok, try and catch',
      html: `<div class="ln0"><small>Your function</small><div class="tk"><i class="sg g1">start</i><i class="sg g2">⏸ waiting</i><i class="sg g3">go on</i></div></div><div class="ln0"><small>The page</small><div class="tk"><i class="sg h1">scroll</i><i class="sg h2">click</i><i class="sg h3">typing</i></div></div><div class="ln0"><small>The network</small><div class="tk"><i class="sg n1">GET islands.json …</i></div></div><div class="mv-out ru">…</div>`,
      css: `.ln0 { margin-bottom: .6rem; } .tk { position: relative; height: 2.3rem; margin-top: .15rem; border-radius: 8px; background: var(--panel); border: 1px solid var(--line); overflow: hidden; } .sg { position: absolute; top: .2rem; bottom: .2rem; display: grid; place-items: center; border-radius: 6px; font: 700 .8rem var(--font); color: #fff; opacity: 0; } .g1 { left: 1%; width: 20%; background: #2746b8; } .g2 { left: 22%; width: 54%; background: none; border: 2px dashed var(--muted); color: var(--text); } .g3 { left: 77%; width: 22%; background: #2746b8; }
        .h1 { left: 23%; width: 16%; background: #1e6b3a; } .h2 { left: 42%; width: 15%; background: #1e6b3a; } .h3 { left: 60%; width: 15%; background: #1e6b3a; } .n1 { left: 21%; width: 55%; background: #a04a10; } .ru { margin-top: .8rem; text-align: center; }`,
      lang: 'js', code: "async function loadIslands() {\n  show('Loading…');\n  const response =\n    await fetch('data/islands.json');\n  const islands = await response.json();\n  render(islands);\n}\nloadIslands();\nconsole.log('I run before the data');",
      steps: [
        { say: 'You call the function, and it starts to run like any other.', lines: [8, 1, 2], set: { '.g1': 'opacity:1' }, text: { '.ru': 'show “Loading…”' }, on: ['.g1'] },
        { say: '`fetch` sends the request and gives a promise at once. The browser does the network work, not your script.', lines: [3, 4], set: { '.n1': 'opacity:1' }, text: { '.ru': 'the request leaves' }, on: ['.n1'] },
        { say: '`await` **pauses this function only**. The line after the call runs next, before any data has come.', lines: [4, 9], set: { '.g2': 'opacity:1' }, text: { '.ru': 'I run before the data' }, on: ['.g2'] },
        { say: 'The script is free, so the page is alive: people scroll, click and type.', set: { '.h1': 'opacity:1', '.h2': 'opacity:1;transition-delay:.3s', '.h3': 'opacity:1;transition-delay:.6s' }, text: { '.ru': 'nothing is frozen' }, on: ['.h1', '.h2', '.h3'] },
        { say: 'The answer starts to arrive. As soon as the script has nothing else to do, your function goes on. It waits once more, for the body of the answer.', lines: [5], set: { '.g3': 'opacity:1' }, text: { '.ru': 'await response.json()' }, on: ['.g3'] },
        { say: 'Then the data is ready, and you can draw it.', lines: [6], text: { '.ru': 'render(islands)' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What happens?', task: 'Two kinds of failure, two ways to notice them.',
        groups: [['throw', 'await throws an error'], ['ok', 'You get a response, ok is false'], ['fine', 'ok is true']],
        items: [
          ['The phone has no network', 'throw', 'There is no answer at all: use `try` and `catch`.'],
          ['The server answers 404', 'ok', 'An answer came, but it is not the file.'],
          ['The server answers 200', 'fine', 'All codes from 200 to 299 are ok.'],
          ['The server answers 500', 'ok', 'The server has a problem, but it did answer.'],
        ] },
      { kind: 'gaps', title: 'Load with care', task: 'Wait for the answer, check it, and tell people when it fails.', lang: 'js',
        code: "[[async]] function load() {\n  [[try]] {\n    const response = [[await]] fetch('data/islands.json');\n    if (![[response.ok]]) throw new Error('Server said no');\n    render(await response.json());\n  } [[catch]] {\n    show('Could not load the islands. Try again.');\n  }\n}", extra: ['wait', 'else', 'response.json'],
        hints: ['A function that may wait.', 'Run this, but be ready for errors.', 'Wait for the promise.', 'Is the status between 200 and 299?', 'Here you land when something went wrong.'] },
    ],
  },

  js15: {
    motion: {
      title: 'One path from choice to screen', before: 'Search that forgives',
      html: `<div class="ctl"><span class="q0">🔍 <b class="qv">…</b></span><span class="s0">▾ <b class="sv">all</b></span></div><div class="stt"><small>state</small><code class="cd0">{ query: '', group: 'all' }</code></div><div class="lis"><span class="is i1">Naxos</span><span class="is i2">Corfu</span><span class="is i3">Paxos</span><span class="is i4">Paros</span></div><div class="mv-out ru">4 islands found</div>`,
      css: `.ctl { display: flex; gap: .5rem; margin-bottom: .7rem; } .q0, .s0 { flex: 1; padding: .4rem .7rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); white-space: nowrap; } .stt { display: grid; gap: .1rem; padding: .4rem .7rem; margin-bottom: .7rem; border-radius: 10px; background: var(--accent-soft); } .stt small { color: inherit; } .cd0 { background: none; border: 0; padding: 0; color: inherit; font-size: .84rem; } .lis { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem; height: 5.2rem; align-content: start; margin-bottom: .7rem; } .is { padding: .35rem .7rem; border-radius: 8px; border: 1px solid var(--line); background: var(--panel); font-weight: 600; } .ru { text-align: center; }`,
      lang: 'js', code: "search.addEventListener('input', () => {\n  state.query = search.value;\n  update();\n});\nfunction update() {\n  const found = results(islands, state);\n  render(found);\n  status.textContent =\n    found.length + ' islands found';\n}",
      steps: [
        { say: 'Two controls, one `state` object, and a list. The controls never touch the list themselves.', on: ['.stt'] },
        { say: 'Someone types “xos”. The control only writes it into the state and calls `update()`.', lines: [1, 2, 3], text: { '.qv': 'xos', '.cd0': "{ query: 'xos', group: 'all' }" }, on: ['.q0', '.stt'] },
        { say: '`results()` works out the list from **all** the choices in the state, and `render()` draws it.', lines: [6, 7], set: { '.i2': 'display:none', '.i4': 'display:none' }, on: ['.i1', '.i3'] },
        { say: 'The count goes into a `role="status"` element, so a screen reader says it.', lines: [8, 9], text: { '.ru': '2 islands found' }, on: ['.ru'] },
        { say: 'Another control, the same path. The text in the search still counts, because it is in the state.', lines: [5, 6, 7], text: { '.sv': 'Ionian', '.cd0': "{ query: 'xos', group: 'Ionian' }", '.ru': '1 islands found' }, set: { '.i1': 'display:none' }, on: ['.s0', '.stt', '.i3'] },
        { say: '“1 islands” is not good English. Small details like this are for you to finish: `found.length === 1 ? … : …`.', lines: [9], text: { '.ru': '1 island found' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Search that forgives', task: 'The island is called `Naxos`. Which method helps with each search?',
        groups: [['low', 'toLowerCase()'], ['trim', 'trim()'], ['inc', 'includes()']],
        items: [
          ['“NAXOS”', 'low', 'Compare both sides in small letters.'],
          ['“naxos ” with a space at the end', 'trim', 'It cuts the spaces at both ends.'],
          ['“nax”', 'inc', 'A part of the word is enough.'],
        ] },
      { kind: 'order', title: 'After every key', task: 'What happens between the key and the new list?',
        items: [
          ['The field sends an `input` event', 'It starts with the key.'],
          ['The new text goes into the state', 'Remember the choice first.'],
          ['`results()` filters and sorts the data', 'The state is up to date. What fits it?'],
          ['`render()` draws the list', 'You have the results. Show them.'],
          ['The status says how many there are', 'Tell people who cannot see the list.'],
        ] },
    ],
  },

  js16: {
    motion: {
      title: 'Wait until the typing stops', before: '3. Change the page in one go',
      html: `<div class="fd0">🔍 <b class="qv"> </b></div><div class="cmp"><small>Without debounce</small><div class="ds"><i class="d0 e1"></i><i class="d0 e2"></i><i class="d0 e3"></i><i class="d0 e4"></i><i class="d0 e5"></i></div><b class="n1x">0 searches</b></div><div class="cmp"><small>With debounce</small><div class="bar0"><i class="fill"></i></div><b class="n2x">0 searches</b></div>`,
      css: `.fd0 { padding: .45rem .8rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); margin-bottom: .9rem; } .cmp { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .3rem .8rem; padding: .6rem .8rem; margin-bottom: .6rem; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); } .cmp small { grid-column: 1 / -1; } .cmp b { font-size: .9rem; min-width: 5.6rem; text-align: right; } .ds { display: flex; gap: .4rem; } .d0 { width: 1rem; height: 1rem; border-radius: 50%; border: 2px solid var(--muted); } .bar0 { height: .8rem; border-radius: 9px; border: 1px solid var(--muted); overflow: hidden; } .fill { display: block; width: 0; height: 100%; background: var(--accent); }`,
      lang: 'js', code: "function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(\n      () => fn(...args), ms);\n  };\n}\nsearch.addEventListener('input',\n  debounce(update, 250));",
      steps: [
        { say: 'Someone types “Naxos”. Without debounce, every letter runs a search.', lines: [9, 10], set: { '.e1': 'background:var(--accent)', '.fill': 'width:35%' }, text: { '.qv': 'N', '.n1x': '1 search' }, on: ['.fd0'] },
        { say: 'With debounce, a letter only starts a timer of 250 milliseconds.', lines: [5, 6], on: ['.bar0'] },
        { say: 'The next letter comes before the time is over. The old timer is cancelled, and a new one starts from zero.', lines: [4, 5], set: { '.e2': 'background:var(--accent)', '.fill': 'width:0' }, text: { '.qv': 'Na', '.n1x': '2 searches' }, on: ['.fd0', '.bar0'] },
        { say: 'The same happens for x, o and s. Five letters, five searches above. Below, still none.', lines: [4, 5], set: { '.e3': 'background:var(--accent)', '.e4': 'background:var(--accent)', '.e5': 'background:var(--accent)', '.fill': 'width:20%' }, text: { '.qv': 'Naxos', '.n1x': '5 searches' }, on: ['.fd0'] },
        { say: 'The typing stops. The last timer reaches its end, and the search runs **once**, with the whole word.', lines: [6], set: { '.fill': 'width:100%' }, text: { '.n2x': '1 search' }, on: ['.n2x'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'How should it load?', task: 'Choose the best way for each script.',
        groups: [['defer', 'defer'], ['async', 'async'], ['imp', 'import() when needed']],
        items: [
          ['The script that runs your menu and your form', 'defer', 'After the HTML, in order.'],
          ['Visitor statistics that need nothing else', 'async', 'Independent: any moment is fine.'],
          ['A photo editor that few people open', 'imp', 'Nobody pays for it before the click.'],
          ['Two scripts, where the second needs the first', 'defer', '`async` does not keep the order.'],
        ] },
      { kind: 'gaps', title: 'Build first, insert once', task: 'Make all the items, then change the page one time. Measure how long it takes.', lang: 'js',
        code: "console.[[time]]('draw');\nconst items = routes.[[map]]((r) => {\n  const li = document.[[createElement]]('li');\n  li.textContent = r.to;\n  return li;\n});\nlist.[[replaceChildren]](...items);\nconsole.timeEnd('draw');", extra: ['innerHTML', 'start', 'filter'],
        hints: ['Start a stopwatch with a name.', 'One new thing for each route.', 'A new element that is not on the page yet.', 'Everything goes in with one call.'] },
    ],
  },

  js17: {
    motion: {
      title: 'Where does the focus go?', before: 'Keyboard patterns for widgets',
      html: `<div class="mv-page lst0"><b>Saved trips</b><div class="tr0 t1"><span>Naxos</span><i class="rm m1">Remove</i></div><div class="tr0 t2"><span>Paros</span><i class="rm m2">Remove</i></div><div class="tr0 t3"><span>Milos</span><i class="rm m3">Remove</i></div></div><div class="mv-out ru">🔊 …</div>`,
      css: `.lst0 { width: 17rem; max-width: 100%; height: 11.4rem; margin: 0 auto .9rem; } .tr0 { display: flex; justify-content: space-between; align-items: center; height: 2.4rem; margin-top: .45rem; padding: 0 .4rem 0 .7rem; border: 1px solid #b8bfd0; border-radius: 8px; overflow: hidden; } .rm { font: 600 .86rem var(--font); padding: .15rem .6rem; border: 1px solid #50525d; border-radius: 6px; } .ru { text-align: center; }
        .rm.is-on { outline: 4px solid #e08a00; outline-offset: 0; }`,
      lang: 'js', code: "removeButton.addEventListener('click', () => {\n  const next =\n    trip.nextElementSibling ||\n    trip.previousElementSibling;\n  trip.remove();\n  status.textContent = 'Paros removed.';\n  (next ? next.querySelector('button')\n        : heading).focus();\n});",
      steps: [
        { say: 'A list of saved trips. The orange ring is the keyboard focus, on the Remove button of Paros.', on: ['.m2'], text: { '.ru': '🔊 “Remove Paros, button”' } },
        { say: 'Enter removes the trip. But the focus was **inside** it, so the focus is gone too. The next Tab may start from the top of the page, and the screen reader says nothing.', lines: [5], set: { '.t2': 'opacity:0;height:0;margin-top:0;border-width:0' }, text: { '.ru': '🔇 where am I?' }, on: ['.ru'] },
        { say: 'Let us do it again, better. First remember who comes next, while the trip still exists.', lines: [2, 3, 4], set: { '.t2': 'opacity:1;height:2.4rem;margin-top:.45rem;border-width:1px' }, text: { '.ru': 'next = Milos' }, on: ['.m2'] },
        { say: 'Remove the trip, and say so in a live region.', lines: [5, 6], set: { '.t2': 'opacity:0;height:0;margin-top:0;border-width:0' }, text: { '.ru': '🔊 “Paros removed.”' }, on: ['.ru'] },
        { say: 'Then move the focus to the button of the next trip. If the list is empty, move it to the heading.', lines: [7, 8], text: { '.ru': '🔊 “Remove Milos, button”' }, on: ['.m3'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'status or alert?', task: '`role="status"` waits for a pause. `role="alert"` interrupts.',
        groups: [['st', 'role="status"'], ['al', 'role="alert"']],
        items: [
          ['“12 ferries found”', 'st', 'Useful, but not urgent.'],
          ['“You will be logged out in 1 minute”', 'al', 'The person has to act now.'],
          ['“Added to your basket”', 'st', 'A calm confirmation.'],
          ['“Saved”', 'st', 'No reason to interrupt.'],
        ] },
      { kind: 'sort', title: 'Move the focus where?', task: 'After each change, where should the focus be?',
        groups: [['in', 'Into the new part'], ['back', 'Back to the button that opened it'], ['near', 'To the nearest item']],
        items: [
          ['A dialog opens', 'in', 'With `showModal()` this happens by itself.'],
          ['The dialog closes', 'back', 'The person goes on where they were.'],
          ['One item of a list is deleted', 'near', 'The next one, or the one before.'],
          ['A form has two wrong fields', 'in', 'To the first problem, or to the summary.'],
        ] },
    ],
  },

  js18: {
    motion: {
      title: 'Read the stack from the top', before: 'Looking at values: the Console and the debugger',
      html: `<div class="con"><b class="er0">TypeError: Cannot read properties of null (reading 'textContent')</b><span class="l0 z1">at total (cart.js:12)</span><span class="l0 z2">at update (cart.js:30)</span><span class="l0 z3">at main.js:8</span></div><div class="mv-out ru">What happened?</div>`,
      css: `.con { display: grid; gap: .45rem; padding: .8rem; margin-bottom: .9rem; border-radius: 12px; background: #1b1f2a; color: #e6e9ef; font: 600 .84rem/1.45 var(--mono); overflow-wrap: anywhere; } .er0 { color: #ffb4ab; } .l0 { padding: .15rem .4rem .15rem .9rem; border-radius: 6px; } .er0, .l0 { outline-color: #ffd98a !important; } .con .is-on { background: #3a4152; } .ru { text-align: center; }`,
      lang: 'js', code: "// cart.js, from line 10\nexport function total() {\n  const box = document.querySelector('#sun');\n  return Number(box.textContent);\n}\n\n// index.html\n// <output id=\"sum\">39</output>",
      steps: [
        { say: 'The console shows an error. Read the first line slowly: something was `null`, and you asked for its `textContent`.', on: ['.er0'] },
        { say: 'The top line of the stack says **where** it broke: the function `total`, in line 12 of cart.js. Start there.', lines: [4], text: { '.ru': 'Where? cart.js, line 12' }, on: ['.z1'] },
        { say: 'The lines below say **how** you got there: main.js called `update`, and `update` called `total`.', text: { '.ru': 'main.js → update → total' }, on: ['.z2', '.z3'] },
        { say: 'In line 12, `box` is null. So the search in the line above found nothing. Why?', lines: [3], text: { '.ru': "querySelector('#sun') → null" }, on: ['.ru'] },
        { say: 'Compare it with the HTML: the id is `sum`, not `sun`. The line that crashed was not the line with the mistake.', lines: [3, 8], text: { '.ru': 'the cause: #sun → #sum' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'A method for any bug', task: '“The price is sometimes wrong.” What do you do, and when?',
        items: [
          ['Find the steps that make it happen every time', 'You cannot fix what you cannot see.'],
          ['Read the error, if there is one', 'Now it happens when you want. What does the console say?'],
          ['Look at the values on the way', 'Where does the right value become wrong?'],
          ['Fix the cause with a small change', 'You know the place. Do not paint over the symptom.'],
          ['Add a test for it', 'So it never comes back without a warning.'],
        ] },
      { kind: 'sort', title: 'What kind of error?', task: 'Match the code with what the browser says.',
        groups: [['type', 'TypeError'], ['ref', 'ReferenceError'], ['syn', 'SyntaxError'], ['quiet', 'No error at all']],
        items: [
          ['`null.value`', 'type', 'null has no properties.'],
          ['`consol.log(1)`', 'ref', 'There is no such name.'],
          ['`if (x > 3 {`', 'syn', 'A bracket is missing, so the code cannot even be read.'],
          ["`'10' + 2`", 'quiet', 'It gives `102` as text. Silent bugs are the worst.'],
        ] },
    ],
  },

  git09: {
    motion: [{
      title: 'Lost, and found again', before: 'Stash: put work aside',
      html: `<div class="rl-d"><i>A</i><i>B</i><i class="rl-c">C</i><i class="rl-e">D</i></div><div class="rl-n"><span class="mv-tag rl-m">main → D</span></div><div class="rl-l"><b>git reflog</b><span class="rl-0">HEAD@{0} D</span><span class="rl-1">…</span></div><div class="mv-out rl-o">git log: D, C, B, A</div>`,
      css: `.rl-d { display: flex; justify-content: center; gap: .7rem; } .rl-d i { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border: 2px solid var(--accent); border-radius: 50%; font: 700 1rem var(--mono); } .rl-n { margin: .6rem 0; text-align: center; } .rl-l { display: grid; gap: .3rem; padding: .7rem; border-radius: 12px; border: 2px solid var(--line); font: 600 .9rem var(--mono); text-align: center; } .rl-o { margin-top: .7rem; text-align: center; }`,
      steps: [
        { say: 'Four commits. `main` is a name that points to the last one, D. The reflog writes down where you are.' },
        { say: '`git reset --hard HEAD~2` moves the name to B. C and D are not deleted. Only nobody points to them.', set: { '.rl-c': 'opacity:.35;border-style:dashed', '.rl-e': 'opacity:.35;border-style:dashed' }, text: { '.rl-m': 'main → B', '.rl-0': 'HEAD@{0} B', '.rl-1': 'HEAD@{1} D', '.rl-o': 'git log: B, A' }, on: ['.rl-m'] },
        { say: 'The history begins at `main`, so it shows only B and A. That is why they seem to be gone.', on: ['.rl-o'] },
        { say: 'The reflog knows better: one step before, you were at D.', on: ['.rl-1'] },
        { say: '`git reset --hard HEAD@{1}` moves the name back. Everything is as before.', set: { '.rl-c': 'opacity:1;border-style:solid', '.rl-e': 'opacity:1;border-style:solid' }, text: { '.rl-m': 'main → D', '.rl-0': 'HEAD@{0} D', '.rl-1': 'HEAD@{1} B', '.rl-o': 'git log: D, C, B, A' }, on: ['.rl-m', '.rl-c', '.rl-e'] },
      ],
    }, {
      title: 'What rebase does', before: 'Bisect: which commit broke it?',
      html: `<div class="rb-r"><small>main</small><i>A</i><i class="rb-n">N</i><i class="rb-x1">C′</i><i class="rb-y1">D′</i></div><div class="rb-r rb-old"><small>menu</small><b>↳</b><i class="rb-x">C</i><i class="rb-y">D</i></div><div class="mv-out rb-o">Monday: you begin at A</div>`,
      css: `.rb-r { display: grid; grid-template-columns: 3.4rem repeat(4, 2.5rem); gap: .5rem; align-items: center; justify-content: center; margin-bottom: .7rem; } .rb-r i, .rb-r b { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; font: 700 1rem var(--mono); } .rb-r i { border: 2px solid var(--accent); border-radius: 50%; } .rb-n, .rb-x1, .rb-y1 { opacity: 0; } .rb-x1, .rb-y1 { background: var(--accent-soft); } .rb-o { text-align: center; }`,
      steps: [
        { say: 'On Monday you made the branch `menu` at A, and since then the commits C and D.', on: ['.rb-x', '.rb-y'] },
        { say: 'In the meantime somebody else brought N into `main`.', set: { '.rb-n': 'opacity:1' }, text: { '.rb-o': 'Thursday: main has moved on' }, on: ['.rb-n'] },
        { say: '`git rebase` takes the change of C and makes it once more, after N. The copy C′ has a new parent, so it gets a new id.', set: { '.rb-x1': 'opacity:1', '.rb-x': 'opacity:.35;border-style:dashed' }, text: { '.rb-o': 'copy C' }, on: ['.rb-x1'] },
        { say: 'The same with D.', set: { '.rb-y1': 'opacity:1', '.rb-y': 'opacity:.35;border-style:dashed' }, text: { '.rb-o': 'copy D' }, on: ['.rb-y1'] },
        { say: 'Now `menu` points to D′: one straight line. If somebody else still works with C and D, they have a problem. So do it only with your own branch.', text: { '.rb-o': 'menu → D′' }, on: ['.rb-o'] },
      ],
    }],
    warmup: [
      { kind: 'sort', title: 'Can you get it back?', task: 'What is safe in Git, and what is gone?',
        groups: [['yes', 'You can get it back'], ['no', 'Gone']],
        items: [
          ['Two commits, after `git reset --hard HEAD~2`', 'yes', 'The reflog knows where they are.'],
          ['A change that you never added, after `git restore .`', 'no', 'Git never had it.'],
          ['A branch with commits, deleted this morning', 'yes', 'Find its last commit in the reflog, and give it a name.'],
          ['Half a line that you did not save in the editor', 'no', 'Not even the file has it. Perhaps the editor does, with Undo.'],
          ['Work in `git stash`', 'yes', '`git stash pop` brings it back.'],
        ] },
      { kind: 'gaps', title: 'The right tool', task: 'Complete the commands.', lang: 'sh',
        code: '$ git [[stash]]                  # aside, only for a moment\n$ git stash [[pop]]              # and back again\n$ git [[reflog]]                 # where have I been?\n$ git [[cherry-pick]] 3f2a9c1    # copy this one commit\n$ git rebase [[--abort]]         # stop, everything as before', extra: ['revert', '--force', 'log'],
        hints: ['The pile for unfinished work.', 'It takes the top one from the pile.', 'The black box.', 'You take one from the tree.', 'It means “break off”.'] },
    ],
  },

  js19: {
    motion: {
      title: 'The right moment for a message', before: 'Every rule, with its own message',
      html: `<div class="mv-page fm0"><b>Email</b><span class="fl0"> </span><span class="ms0"> </span><b class="lb2">Phone</b><span class="fl1"> </span></div><div class="mv-out ru">…</div>`,
      css: `.fm0 { display: grid; gap: .35rem; max-width: 18rem; width: 100%; margin: 0 auto .9rem; } .fl0, .fl1 { height: 2.4rem; padding: .3rem .6rem; border: 2px solid #8a8fa0; border-radius: 8px; white-space: pre; } .ms0 { min-height: 2.6rem; font-size: .88rem; font-weight: 600; color: #b3261e; } .ru { text-align: center; }`,
      lang: 'js', code: "form.addEventListener('focusout', (event) => {\n  const field = event.target;\n  if (field.value !== '') check(field);\n});\nform.addEventListener('input', (event) => {\n  const field = event.target;\n  if (field.getAttribute('aria-invalid') === 'true') {\n    check(field);\n  }\n});",
      steps: [
        { say: 'Someone starts to type an email address. It is not valid yet, of course. Say nothing: they have not finished.', lines: [5, 6, 7], text: { '.fl0': 'maria@|', '.ru': 'typing: be quiet' }, on: ['.fl0'] },
        { say: 'They leave the field. They think they are done, so now is the moment to help.', lines: [1, 2, 3], set: { '.fl0': 'border-color:#b3261e' }, text: { '.fl0': 'maria@', '.fl1': '|', '.ms0': 'Enter an email address like name@example.com.', '.ru': 'focusout: check' }, on: ['.fl0', '.ms0'] },
        { say: 'They come back and type on. The field already has an error, so now check at **every** key.', lines: [5, 6, 7, 8], text: { '.fl0': 'maria@ex|', '.fl1': ' ', '.ru': 'input: check again' }, on: ['.fl0'] },
        { say: 'As soon as it is right, the message goes away. Nobody has to wait for the good news.', lines: [8], set: { '.fl0': 'border-color:#1e6b3a' }, text: { '.fl0': 'maria@example.gr|', '.ms0': ' ', '.ru': '✓ fixed' }, on: ['.fl0'] },
        { say: 'The phone was skipped, and that is fine for now. On Send, every field is checked, and a summary lists what is missing.', text: { '.fl0': 'maria@example.gr', '.ru': 'submit: check everything' }, on: ['.fl1'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Which flag?', task: 'Each broken rule sets its own flag in `field.validity`.',
        groups: [['miss', 'valueMissing'], ['type', 'typeMismatch'], ['pat', 'patternMismatch'], ['range', 'rangeOverflow']],
        items: [
          ['A required field is empty', 'miss', '`required`'],
          ['“maria” in an email field', 'type', '`type="email"`'],
          ['“12AB” for a code like AB123', 'pat', '`pattern`'],
          ['“12” when `max` is 9', 'range', 'Over the maximum.'],
        ] },
      { kind: 'gaps', title: 'Two passwords', task: 'The second must be the same as the first. When it is right, the error must go away.', lang: 'js',
        code: "function compare() {\n  if (repeat.value [[!==]] password.value) {\n    repeat.[[setCustomValidity]]('The two passwords are not the same.');\n  } else {\n    repeat.setCustomValidity([['']]);\n  }\n}\nrepeat.addEventListener('input', compare);\n[[password]].addEventListener('input', compare);", extra: ["'OK'", '===', 'setAttribute'],
        hints: ['When they are different.', 'Any text here makes the field invalid.', 'Only an empty text makes it valid again.', 'A comparison has two sides: listen to both.'] },
    ],
  },

  js20: {
    motion: {
      title: 'The old answer that comes too late', before: 'When the server says no',
      html: `<div class="fd0">Username: <b class="qv">ele</b></div><div class="rq q1"><span>“ele” free?</span><b class="v1">…</b></div><div class="rq q2"><span>“eleni” free?</span><b class="v2">…</b></div><div class="mv-out ru">…</div>`,
      css: `.fd0 { padding: .45rem .8rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); margin-bottom: .9rem; } .rq { display: flex; justify-content: space-between; padding: .6rem .9rem; margin-bottom: .6rem; border: 2px dashed var(--line); border-radius: 10px; background: var(--panel); opacity: 0; } .ru { margin-top: .9rem; text-align: center; }`,
      lang: 'js', code: "let controller;\nasync function ask() {\n  controller?.abort();\n  controller = new AbortController();\n  const { signal } = controller;\n  try {\n    const r = await fetch(url, { signal });\n    show(await r.json());\n  } catch (error) {\n    if (error.name === 'AbortError') return;\n    show('Could not check the name.');\n  }\n}",
      steps: [
        { say: 'Someone stops for a moment after “ele”. The page asks the server: is it free?', lines: [7], set: { '.q1': 'opacity:1' }, text: { '.ru': 'Checking…' }, on: ['.q1'] },
        { say: 'They type on, and a second question leaves. Now two are on their way.', lines: [7], set: { '.q2': 'opacity:1' }, text: { '.qv': 'eleni' }, on: ['.q2'] },
        { say: 'The network does not promise any order. The **second** answer comes first: “eleni” is taken.', lines: [8], text: { '.v2': '✗ taken', '.ru': '✗ “eleni” is taken' }, on: ['.q2', '.ru'] },
        { say: 'Then the old answer arrives, and writes over it. The page now says something wrong.', lines: [8], text: { '.v1': '✓ free', '.ru': '✓ It is free!' }, on: ['.q1', '.ru'] },
        { say: 'The fix: before a new question, `abort()` stops the old one. The page will never see its answer, although the server may still have done the work.', lines: [3, 4, 5], set: { '.q1': 'opacity:.4;text-decoration:line-through' }, text: { '.v1': 'aborted', '.v2': '…', '.ru': 'Checking…' }, on: ['.q1'] },
        { say: 'The stopped request ends with an `AbortError`. That is not a problem, so ignore it. Only the newest answer is shown.', lines: [9, 10], text: { '.v2': '✗ taken', '.ru': '✗ “eleni” is taken' }, on: ['.q2', '.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Too strict?', task: 'Real people have to pass these rules.',
        groups: [['ok', 'A fair rule'], ['bad', 'It rejects real people']],
        items: [
          ['The name may not be empty', 'ok', 'You do need something to call them.'],
          ['The name has only A to Z', 'bad', 'Think of Zoë, O’Brien or Ελένη.'],
          ['The phone may have +, spaces and brackets', 'ok', 'The server can clean it up.'],
          ['The phone has exactly 10 digits', 'bad', 'Numbers in other countries differ.'],
          ['First **and** last name are required', 'bad', 'Some people have only one name.'],
        ] },
      { kind: 'sort', title: 'Browser or server?', task: 'Who can really be trusted with each check?',
        groups: [['br', 'Browser: quick help'], ['se', 'Server: the real check']],
        items: [
          ['Tell people at once that the email has no @', 'br', 'Fast and friendly.'],
          ['Make sure that nobody books a full ferry', 'se', 'Only the server knows, and nobody can skip it.'],
          ['Check every field again after Send', 'se', 'Anyone can switch off the checks in the browser.'],
          ['Show a password meter while people type', 'br', 'Comfort, not security.'],
        ] },
    ],
  },

  /* ---------- Part N · TypeScript ---------- */
  ts01: {
    motion: {
      title: 'From .ts to the browser', before: 'Reading a type error',
      html: `<div class="st0"><div class="bx0 y1"><small>you write</small><b>ferry.ts</b></div><div class="ar1">→</div><div class="bx0 y2"><small>checks</small><b>tsc</b></div><div class="ar1">→</div><div class="bx0 y3"><small>it runs</small><b>ferry.js</b></div></div><pre class="pc">function money(n: number) {
  return '€' + n.toFixed(2);
}
money('9.5');</pre><div class="mv-out ru">…</div>`,
      css: `.st0 { display: flex; align-items: center; justify-content: center; gap: .3rem; margin-bottom: .9rem; } .bx0 { display: grid; justify-items: center; min-width: 5.1rem; padding: .5rem .3rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .bx0 b { font: 700 .88rem var(--mono); } .ar1 { color: var(--muted); } .pc { margin: 0 0 .9rem; padding: .7rem .8rem; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); color: var(--text); font: 600 .84rem/1.6 var(--mono); white-space: pre-wrap; } .ru { text-align: center; font-size: .92rem; min-height: 3.2rem; display: grid; place-items: center; }`,
      steps: [
        { say: 'You write TypeScript: JavaScript, plus notes about the types. Here `n` has to be a number.', on: ['.y1', '.pc'], text: { '.ru': 'n: number' } },
        { say: 'The compiler reads the whole program without running it. In the last line it finds text where a number should be.', on: ['.y2', '.ru'], text: { '.ru': '✗ string is not assignable to number' } },
        { say: 'You fix the call. The same mistake in JavaScript would crash only when that line runs, perhaps in front of a visitor.', text: { '.pc': "function money(n: number) {\n  return '€' + n.toFixed(2);\n}\nmoney(9.5);", '.ru': '✓ no problems' }, on: ['.y2', '.pc'] },
        { say: 'Then it writes plain JavaScript. Look: the type is gone, and the rest is the same.', text: { '.pc': "function money(n) {\n  return '€' + n.toFixed(2);\n}\nmoney(9.5);" }, on: ['.y3', '.pc'] },
        { say: 'The browser runs only this. It knows nothing about your types, so data from a form or a server must still be checked while the page runs.', on: ['.y3'], text: { '.ru': 'no types at run time' } },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Who finds it?', task: 'TypeScript checks before the code runs. Does it find these?',
        groups: [['ts', 'TypeScript finds it'], ['no', 'You must check it yourself']],
        items: [
          ["`money('9.5')` for a number parameter", 'ts', 'Text where a number is expected.'],
          ['`route.prise` instead of `route.price`', 'ts', 'There is no such property.'],
          ['A visitor types “abc” as their age', 'no', 'That happens when the page runs.'],
          ['The formula for the price is wrong', 'no', 'The types fit. Write a test.'],
          ['The server sends other data than it promised', 'no', 'Types do not exist at run time.'],
        ] },
      { kind: 'gaps', title: 'Your first types', task: 'The function takes a text and a number, and gives back text.', lang: 'ts',
        code: "function line(island: [[string]], hours: [[number]])[[: string]] {\n  return island + ' · ' + hours + ' h';\n}\nline('Naxos', [[5.5]]);", extra: ["'5.5'", 'text', 'boolean'],
        hints: ['The type for text.', 'The type for whole and decimal numbers.', 'What comes back? It stands after the brackets.', 'A number has no quotes.'] },
    ],
  },

  ts02: {
    motion: {
      title: 'A type is a set of values', before: 'Inference: types you do not write',
      html: `<div class="tyl mv-out">let x: string</div><div class="set0"><i class="v0 a1">'Naxos'</i><i class="v0 a2">'dark'</i><i class="v0 a3">'light'</i><i class="v0 b1">7</i><i class="v0 b2">5.5</i><i class="v0 c1">true</i></div><small class="ft">In colour: values that x may have</small>`,
      css: `.tyl { text-align: center; font: 700 .98rem var(--mono); margin-bottom: 1rem; } .set0 { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; max-width: 18rem; margin: 0 auto .9rem; } .v0 { min-width: 5rem; text-align: center; padding: .6rem .5rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); font: 700 .92rem var(--mono); opacity: .45; } .ft { display: block; text-align: center; }`,
      steps: [
        { say: 'Think of a type as a **set of values**. `string` is the set of all texts.', set: { '.a1': 'opacity:1;background:var(--accent-soft)', '.a2': 'opacity:1;background:var(--accent-soft)', '.a3': 'opacity:1;background:var(--accent-soft)' }, on: ['.tyl'] },
        { say: '`number` is the set of all numbers, whole or with decimals.', set: { '.a1': 'opacity:.45;background:var(--panel)', '.a2': 'opacity:.45;background:var(--panel)', '.a3': 'opacity:.45;background:var(--panel)', '.b1': 'opacity:1;background:var(--accent-soft)', '.b2': 'opacity:1;background:var(--accent-soft)' }, text: { '.tyl': 'let x: number' }, on: ['.tyl'] },
        { say: 'The `|` puts two sets together. This is why it is called a **union**.', set: { '.a1': 'opacity:1;background:var(--accent-soft)', '.a2': 'opacity:1;background:var(--accent-soft)', '.a3': 'opacity:1;background:var(--accent-soft)' }, text: { '.tyl': 'let x: string | number' }, on: ['.tyl'] },
        { say: 'A literal type is a set with one value. A union of two of them allows exactly these two.', set: { '.a1': 'opacity:.45;background:var(--panel)', '.b1': 'opacity:.45;background:var(--panel)', '.b2': 'opacity:.45;background:var(--panel)' }, text: { '.tyl': "let x: 'light' | 'dark'" }, on: ['.a2', '.a3'] },
        { say: '`any` allows everything and also stops the checking. Then `x.toFixd()` is accepted too, and crashes later.', set: { '.a1': 'opacity:1;background:var(--accent-soft)', '.b1': 'opacity:1;background:var(--accent-soft)', '.b2': 'opacity:1;background:var(--accent-soft)', '.c1': 'opacity:1;background:var(--accent-soft)' }, text: { '.tyl': 'let x: any  ⚠' }, on: ['.tyl'] },
        { say: '`unknown` allows every value as well, but you have to check it before you use it. This is the safe choice.', text: { '.tyl': 'let x: unknown' }, on: ['.tyl'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'What does TypeScript infer?', task: 'No type is written. Which one does `let` give the variable?',
        groups: [['s', 'string'], ['n', 'number'], ['b', 'boolean'], ['a', 'string[]']],
        items: [
          ['`let hours = 5.5`', 'n', 'Decimals are numbers too.'],
          ["`let port = 'Rafina'`", 's', 'The value is text.'],
          ['`let open = 3 > 2`', 'b', 'A comparison is true or false.'],
          ["`let ports = ['Piraeus', 'Rafina']`", 'a', 'A list of texts.'],
          ["`let label = 'Gate ' + 7`", 's', 'Text plus a number gives text.'],
        ] },
      { kind: 'gaps', title: 'Optional hours', task: 'The hours may be left out, and only two themes exist.', lang: 'ts',
        code: "let theme: 'light' [[|]] 'dark' = 'dark';\n\nfunction label(name: string, [[hours?]]: number): string {\n  if (hours === [[undefined]]) return name;\n  return name + ' · ' + hours + ' h';\n}\nconst names: [[string[]]] = [];", extra: ['&', 'any', 'hours!'],
        hints: ['One **or** the other.', 'A small mark says that it may be missing.', 'The value of a parameter that nobody gave.', 'An empty list needs a type: a list of texts.'] },
    ],
  },

  ts03: {
    motion: {
      title: 'Does the object fit the shape?', before: 'interface or type?',
      html: `<div class="cp"><div class="cl0"><small>type Route</small><i class="k1">from: string</i><i class="k2">to: string</i><i class="k3">price: number</i><i class="k4">note?: string</i></div><div class="cl0"><small>your object</small><i class="o1">from: 'Rafina'</i><i class="o2">to: 'Andros'</i><i class="o3">prise: 23</i><i class="o4"> </i></div></div><div class="mv-out ru">…</div>`,
      css: `.cp { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; margin-bottom: .9rem; } .cl0 { display: grid; gap: .4rem; } .cl0 i { min-height: 2.3rem; padding: .45rem .5rem; border: 2px solid var(--line); border-radius: 8px; background: var(--panel); font: 600 .8rem var(--mono); white-space: pre; } .k4, .o4 { border-style: dashed !important; } .ru { text-align: center; font-size: .92rem; min-height: 3.3rem; display: grid; place-items: center; }`,
      lang: 'ts', code: "type Route = {\n  from: string;\n  to: string;\n  price: number;\n  note?: string;\n};\n\nconst r: Route = {\n  from: 'Rafina', to: 'Andros',\n  prise: 23\n};",
      steps: [
        { say: 'On the left the shape, on the right your object. TypeScript compares them property by property.', lines: [1, 8], on: ['.cl0'] },
        { say: '`from` and `to` are there, and both are text.', lines: [2, 3, 9], set: { '.o1': 'border-color:#2e8b57', '.o2': 'border-color:#2e8b57' }, text: { '.ru': '✓ from, ✓ to' }, on: ['.k1', '.k2'] },
        { say: 'The shape does not know `prise`. A spelling mistake, found before the page runs.', lines: [10], set: { '.o3': 'border-color:#d0453b' }, text: { '.ru': '✗ ‘prise’ does not exist in type Route' }, on: ['.o3'] },
        { say: 'You correct the name, but write the price as text. That does not fit either.', lines: [4], text: { '.o3': "price: '23'", '.ru': '✗ string is not assignable to number' }, on: ['.k3', '.o3'] },
        { say: 'Now it fits. `note` is missing, and that is allowed: the `?` makes it optional.', lines: [4, 5], set: { '.o3': 'border-color:#2e8b57' }, text: { '.o3': 'price: 23', '.ru': '✓ a Route' }, on: ['.k4', '.ru'] },
        { say: 'TypeScript looks only at the **shape**, not at a name or a label on the object. This is called structural typing.', text: { '.ru': '✓ same shape = fits' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Does it fit?', task: '`type Island = { name: string; hours: number; group?: string }`',
        groups: [['yes', 'It fits'], ['no', 'Error']],
        items: [
          ["`{ name: 'Naxos', hours: 5.5 }`", 'yes', '`group` is optional.'],
          ["`{ name: 'Naxos' }`", 'no', '`hours` is missing.'],
          ["`{ name: 'Naxos', hours: '5' }`", 'no', '`hours` has to be a number.'],
          ["`{ name: 'Paxos', hours: 2, group: 'Ionian' }`", 'yes', 'All three, with the right types.'],
        ] },
      { kind: 'gaps', title: 'Describe a booking', task: 'The id never changes, the cabin is optional, and a timetable holds many bookings.', lang: 'ts',
        code: "[[interface]] Booking {\n  [[readonly]] id: number;\n  seats: number;\n  [[cabin?]]: boolean;\n}\ntype Timetable = { updated: string; bookings: [[Booking[]]] };", extra: ['const', 'Booking', 'class'],
        hints: ['It describes a shape, without an equals sign.', 'It can be set once, and then only read.', 'It may be missing.', 'A list of them, not only one.'] },
    ],
  },

  ts04: {
    motion: {
      title: 'Every check makes the type smaller', before: 'Unions that describe states',
      html: `<div class="fu"><small>What can it be here?</small><div class="ps"><i class="p1">null</i><i class="p2">a button</i><i class="p3">a heading</i><i class="p4">an input</i></div></div><div class="mv-out ty0">Element | null</div>`,
      css: `.fu { padding: .7rem; margin-bottom: .9rem; border: 2px dashed var(--muted); border-radius: 14px; display: grid; gap: .6rem; } .ps { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; } .ps i { text-align: center; padding: .8rem .2rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); font: 700 .92rem var(--font); } .ty0 { text-align: center; font-family: var(--mono); }`,
      lang: 'ts', code: "function showName() {\n  const field =\n    document.querySelector('#name');\n\n  if (!field) return;\n\n  if (field instanceof HTMLInputElement) {\n    console.log(field.value);\n  }\n}",
      steps: [
        { say: 'What does `querySelector` find? Perhaps nothing, perhaps any kind of element. The type says so honestly.', lines: [2, 3], on: ['.ty0'] },
        { say: 'So `field.value` is an error here. A heading has no `value`, and `null` has nothing at all.', lines: [2, 3], text: { '.ty0': '✗ field.value' }, on: ['.p1', '.p3'] },
        { say: '`if (!field) return` sends the `null` away. After this line, TypeScript knows it cannot be `null`.', lines: [5], set: { '.p1': 'opacity:.2;text-decoration:line-through' }, text: { '.ty0': 'Element' }, on: ['.ty0'] },
        { say: '`instanceof` asks for one kind. Inside these brackets, it can only be an input.', lines: [7], set: { '.p2': 'opacity:.2;text-decoration:line-through', '.p3': 'opacity:.2;text-decoration:line-through' }, text: { '.ty0': 'HTMLInputElement' }, on: ['.p4', '.ty0'] },
        { say: 'Now `value` is allowed. These checks also work when the page runs, unlike `!` and `as`, which only silence TypeScript.', lines: [8], text: { '.ty0': '✓ field.value: string' }, on: ['.ty0'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'A check or only a promise?', task: 'Which ones really look at the value while the page runs?',
        groups: [['check', 'A real check'], ['trust', '“Trust me”']],
        items: [
          ['`if (title)`', 'check', 'It is skipped for null.'],
          ['`title!`', 'trust', 'It disappears from the JavaScript.'],
          ['`el instanceof HTMLInputElement`', 'check', 'It asks the real object.'],
          ['`el as HTMLInputElement`', 'trust', 'If you are wrong, it crashes later.'],
          ["`typeof x === 'string'`", 'check', 'It works in plain JavaScript too.'],
        ] },
      { kind: 'gaps', title: 'Three states', task: 'Each state has its own shape. The switch looks at the shared property.', lang: 'ts',
        code: "type Load =\n  | { state: 'loading' }\n  | { state: 'ok'; count: number }\n  | { state: 'error'; [[message]]: string };\n\nfunction text(l: [[Load]]): string {\n  [[switch]] (l.[[state]]) {\n    case 'loading': return 'Loading…';\n    case 'ok': return l.[[count]] + ' ferries';\n    case 'error': return l.message;\n  }\n}", extra: ['length', 'typeof', 'any'],
        hints: ['The last line of the function reads it.', 'The name of the union.', 'One case for each state.', 'The property that all three share.', 'Only the state `ok` has it.'] },
    ],
  },

  ts05: {
    motion: {
      title: 'A type with a blank to fill in', before: 'Generics you use every day',
      html: `<div class="sig mv-out">first&lt;<b class="tt">T</b>&gt;(list: <b class="tt">T</b>[]): <b class="tt">T</b> | undefined</div><div class="call"><small>you call</small><code class="cc">first([12, 8, 15])</code></div><div class="call"><small>you get</small><code class="gg">?</code></div>`,
      css: `.sig { font: 600 .9rem/1.9 var(--mono); text-align: center; margin-bottom: .9rem; min-height: 4.6rem; } .tt { display: inline-block; padding: 0 .35rem; border-radius: 6px; background: var(--accent-soft); line-height: 1.6; } .call { display: grid; gap: .15rem; padding: .5rem .8rem; margin-bottom: .6rem; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); } .call code { background: none; border: 0; padding: 0; font-weight: 700; font-size: .92rem; color: inherit; }`,
      lang: 'ts', code: "function first<T>(list: T[]): T | undefined {\n  return list[0];\n}\nconst a = first([12, 8, 15]);\nconst b = first(['Naxos', 'Paros']);\nconst c = first(routes);",
      steps: [
        { say: '`T` is a blank. It stands for “whatever type the caller uses”, and it is the same one in all three places.', lines: [1], on: ['.sig'] },
        { say: 'You call it with numbers. TypeScript sees `number[]`, so it fills in `number` everywhere.', lines: [4], text: { '.tt': 'number', '.gg': 'number | undefined' }, on: ['.cc', '.gg'] },
        { say: 'With texts, the same function has the type `string`. You did not write a second function.', lines: [5], text: { '.tt': 'string', '.cc': "first(['Naxos', 'Paros'])", '.gg': 'string | undefined' }, on: ['.cc', '.gg'] },
        { say: 'It also works with your own types. The result still knows `price` and `depart`.', lines: [6], text: { '.tt': 'Route', '.cc': 'first(routes)', '.gg': 'Route | undefined' }, on: ['.cc', '.gg'] },
        { say: 'With `any` instead, it would accept the same calls but **forget** the type, and every later mistake would pass.', text: { '.tt': 'any', '.gg': 'any ⚠' }, on: ['.gg'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Build types from types', task: '`Route` has an id, a destination and a price.',
        groups: [['part', 'Partial<Route>'], ['pick', "Pick<Route, 'to' | 'price'>"], ['omit', "Omit<Route, 'id'>"], ['ro', 'Readonly<Route>']],
        items: [
          ['A change: perhaps only the price', 'part', 'Every property becomes optional.'],
          ['A short line with only two facts', 'pick', 'Keep just these.'],
          ['A new route that has no id yet', 'omit', 'Everything but the id.'],
          ['A route that nobody may change', 'ro', 'Every property can only be read.'],
        ] },
      { kind: 'gaps', title: 'One helper for every file', task: 'The caller says what the file holds, and the promise gives it back.', lang: 'ts',
        code: "async function getJSON[[<T>]](url: string): [[Promise<T>]] {\n  const response = await fetch(url);\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json();\n}\n\nconst routes = await getJSON<[[Route[]]]>('data/routes.json');\nconst q = document.querySelector<[[HTMLInputElement]]>('#q');", extra: ['any', '(T)', 'string'],
        hints: ['The blank, in angle brackets.', 'An async function always gives a promise.', 'The file holds a list of routes.', 'The element type of a text field.'] },
    ],
  },

  ts06: {
    motion: {
      title: 'Move a project one file at a time', before: 'Habits that keep TypeScript useful',
      html: `<div class="fs"><div class="fl f1"><b class="nm1">format.js</b><small class="sm1">no checks</small></div><div class="fl f2"><b class="nm2">data.js</b><small class="sm2">no checks</small></div><div class="fl f3"><b class="nm3">main.js</b><small class="sm3">no checks</small></div></div><div class="mv-out ru">a JavaScript project</div>`,
      css: `.fs { display: grid; gap: .55rem; max-width: 18rem; width: 100%; margin: 0 auto .9rem; } .fl { display: flex; justify-content: space-between; align-items: center; padding: .7rem .9rem; border: 2px solid var(--line); border-radius: 10px; background: var(--panel); } .fl b { font: 700 .95rem var(--mono); } .ru { text-align: center; }`,
      steps: [
        { say: 'Three files that work. You do not have to stop everything and rewrite them.', on: ['.fs'] },
        { say: 'Start without renaming: `// @ts-check` in the first line lets the editor check a normal `.js` file.', set: { '.f1': 'border-color:#c98a00' }, text: { '.sm1': '// @ts-check', '.ru': 'first problems appear' }, on: ['.f1'] },
        { say: 'Then rename the smallest helper to `.ts` and write its types. It needs nobody else, so it is easy to finish.', set: { '.f1': 'border-color:#2e8b57' }, text: { '.nm1': 'format.ts', '.sm1': '✓ typed', '.ru': 'allowJs: .js and .ts together' }, on: ['.f1', '.ru'] },
        { say: 'Next the data. Now `main.js` still works, and every file that you have moved is safer.', set: { '.f2': 'border-color:#2e8b57' }, text: { '.nm2': 'data.ts', '.sm2': '✓ typed' }, on: ['.f2'] },
        { say: 'The main file comes last, because it uses all the others. Commit after every file, so each step is small.', set: { '.f3': 'border-color:#2e8b57' }, text: { '.nm3': 'main.ts', '.sm3': '✓ typed', '.ru': 'all files moved' }, on: ['.f3'] },
        { say: 'At the end, make sure that `strict` is on, and fix what it finds.', text: { '.ru': '"strict": true' }, on: ['.ru'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Help or harm?', task: 'Does it keep TypeScript useful?',
        groups: [['good', 'Good habit'], ['bad', 'It hides problems']],
        items: [
          ['`"strict": true` from the first day', 'good', 'Much easier than switching it on later.'],
          ['`any` for everything that is difficult', 'bad', 'The checks are off, and it spreads.'],
          ['`import type { Route }`', 'good', 'It says clearly: only a type.'],
          ['`// @ts-ignore` above a red line', 'bad', 'It hides future errors in that line too.'],
          ['One `Route` type, used in all the files', 'good', 'One change updates everything.'],
        ] },
      { kind: 'gaps', title: 'Three lines in the terminal', task: 'Create a project with Vite, install its packages, and start the local server.', lang: 'sh',
        code: 'npm [[create]] vite@latest ferry-app -- --template [[vanilla-ts]]\ncd ferry-app\nnpm [[install]]\nnpm [[run dev]]', extra: ['vanilla', 'open', 'publish'],
        hints: ['Make something new.', 'The template with TypeScript.', 'Download the packages that the project needs.', 'The script for development.'] },
    ],
  },

  sql06: {
    motion: {
      title: 'A value that wants to be a command', before: 'The quotation mark that opens the door',
      html: `<div class="kf-box"><small>The visitor types</small><b class="kf-ty">eleni@example.com</b></div><div class="kf-box"><small class="kf-l">The query is glued together</small><b class="kf-q">…</b></div><div class="kf-box kf-vb"><small>The value, sent apart</small><b class="kf-p">…</b></div><div class="mv-out kf-out">…</div>`,
      css: `& { width: min(24rem, 78vw); margin: 0 auto; display: grid; gap: .6rem; } .kf-box { display: grid; gap: .2rem; padding: .55rem .8rem; border: 2px solid var(--line); border-radius: 12px; background: var(--panel); } .kf-box b { font: 700 .86rem var(--mono); overflow-wrap: anywhere; min-height: 1.3rem; } .kf-vb { opacity: 0; } .kf-out { text-align: center; }`,
      steps: [
        { say: 'A visitor types an email. The page puts it between two quotation marks.', text: { '.kf-q': "WHERE email = 'eleni@example.com'", '.kf-out': 'Finds: Eleni' }, on: ['.kf-ty'] },
        { say: 'The next visitor types something strange. It begins with a quotation mark.', text: { '.kf-ty': "' OR '1'='1", '.kf-q': "WHERE email = '…'", '.kf-out': '…' }, on: ['.kf-ty'] },
        { say: 'Their quotation mark closes yours. The rest is no longer a value. It is SQL.', text: { '.kf-q': "WHERE email = '' OR '1'='1'" }, on: ['.kf-q'] },
        { say: 'Is the email empty, **or** is 1 equal to 1? That is always true, so every row fits.', set: { '.kf-out': 'color:#c62828' }, text: { '.kf-out': 'Finds: all customers' }, on: ['.kf-out'] },
        { say: 'Now with a parameter. The query has only a question mark, and the database reads it before it knows any value.', set: { '.kf-out': 'color:inherit', '.kf-vb': 'opacity:1' }, text: { '.kf-l': 'The query is finished before', '.kf-q': 'WHERE email = ?', '.kf-out': '…' }, on: ['.kf-q'] },
        { say: 'The strange text arrives apart from the query. It can only be compared, letter by letter.', text: { '.kf-p': "' OR '1'='1" }, on: ['.kf-p'] },
        { say: 'Nobody has this email. The door is closed, and the page needed no list of forbidden letters.', text: { '.kf-out': 'Finds: nobody' }, on: ['.kf-out'] },
      ],
    },
    warmup: [
      { kind: 'sort', title: 'Safe or not?', task: '`typed` comes from a visitor. Which lines are safe?',
        groups: [['s', 'Safe'], ['n', 'Not safe']],
        items: [
          ["`all('… WHERE id = ?', [typed])`", 's', 'The value goes to the database apart from the query.'],
          ["`all('… WHERE id = ' + typed)`", 'n', 'The text becomes a part of the query, also when you expect a number.'],
          ['`li.textContent = row.name`', 's', 'On the page, this can only become text.'],
          ['`li.innerHTML = row.name`', 'n', 'The database does not make a name harmless. It can still hold HTML.'],
          ["`all('… ORDER BY ' + typed)`", 'n', 'Choose the column from a list of your own instead.'],
        ] },
      { kind: 'order', title: 'From click to list', task: 'The visitor chooses an island. What happens, one after the other?',
        items: [
          ['The event listener reads the chosen island', 'It begins with the visitor.'],
          ['The query is prepared, with a `?`', 'The command first, without the value.'],
          ['The value is sent to the query', 'Now the question mark gets its meaning.'],
          ['The rows become objects', 'The database has answered.'],
          ['JavaScript draws one `li` for each object', 'The last thing is what the visitor sees.'],
        ] },
    ],
  },

  sql07: {
    motion: {
      title: 'Where the bytes go', before: 'How much fits?',
      html: `<div class="mv-row kg-row"><div class="mv-box kg-mem">🧠<small>Memory of the page</small><b class="kg-m">empty</b></div><div class="mv-box kg-dr">🗄️<small>localStorage</small><b class="kg-s">empty</b></div></div><div class="mv-out kg-out">…</div>`,
      css: `.kg-row { gap: .8rem; justify-content: center; } .kg-row > * { width: 8.6rem; text-align: center; } .kg-row b { font: 700 .82rem var(--mono); min-height: 1.3rem; overflow-wrap: anywhere; } .kg-out { max-width: 20rem; margin: 1rem auto 0; text-align: center; font: 700 .85rem var(--mono); }`,
      steps: [
        { say: 'The first visit. The page makes an empty database, in its memory. The drawer of the browser is empty.', text: { '.kg-m': '0 things', '.kg-out': 'new SQL.Database()' }, on: ['.kg-mem'] },
        { say: 'The visitor adds two things. They are only in the memory. If the tab closes now, they are lost.', text: { '.kg-m': '2 things', '.kg-out': 'INSERT INTO things …' }, on: ['.kg-mem'] },
        { say: '`export()` gives the whole database as bytes.', text: { '.kg-out': '83 81 76 105 116 101 …' }, on: ['.kg-out'] },
        { say: '`btoa` writes the bytes as text, because the drawer takes only text.', text: { '.kg-out': 'U1FMaXRlIGZvcm1hdCAz…' }, on: ['.kg-out'] },
        { say: '`setItem` puts the text into the drawer. Now it is safe.', text: { '.kg-s': 'U1FMaXRl…', '.kg-out': "setItem('packing', text)" }, on: ['.kg-dr'] },
        { say: 'The tab closes. The memory is gone, the drawer stays.', text: { '.kg-m': '…', '.kg-out': 'The tab is closed' }, on: ['.kg-dr'] },
        { say: 'The next visit: text out of the drawer, back to bytes, and the database is open again, with both things in it.', text: { '.kg-m': '2 things', '.kg-out': 'new SQL.Database(bytes)' }, on: ['.kg-mem'] },
      ],
    },
    warmup: [
      { kind: 'order', title: 'After every change', task: 'A visitor adds something. Put the steps in the right order.',
        items: [
          ['`db.run("INSERT …", [name])`', 'First the change itself.'],
          ['`const bytes = db.export()`', 'Now take out the whole database, with the change in it.'],
          ['`const text = toText(bytes)`', 'The drawer takes only text.'],
          ["`localStorage.setItem('packing', text)`", 'Put it away.'],
          ['Draw the list again', 'The visitor sees the result.'],
        ] },
      { kind: 'sort', title: 'What does migrate() do?', task: 'Your app has two steps: 1 makes the table, 2 adds a column. Which steps run?',
        groups: [['12', 'Steps 1 and 2'], ['2', 'Only step 2'], ['0', 'None']],
        items: [
          ['A new visitor, `user_version` is 0', '12', 'Nothing is there yet.'],
          ['Somebody with a database of version 1', '2', 'The table is there, the column is missing.'],
          ['Somebody who was here yesterday, version 2', '0', 'Everything is up to date.'],
          ['A visitor who has deleted all browser data', '12', 'For the page, this is a new visitor.'],
        ] },
    ],
  },
});
