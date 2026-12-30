/* Search across the whole site: Ctrl+K (⌘K on a Mac), "/" or the magnifying glass.
   The index is built in the browser, the first time the search opens, from COURSE, CHAPTERS,
   GUIDED and GLOSSARY in index.html and from the Help, About and set-up pages. So it works offline,
   and a new or renumbered chapter needs no change here. Quiz answers, hints and solutions are left
   out on purpose. Everyday words that a chapter does not use itself go in ALIASES. */
(() => {
  const ALIASES = {
    ch01: 'browser server request beginner start', ch02: 'html title meta doctype head body boilerplate template', ch03: 'p h1 h2 ul ol li strong em headings paragraphs lists bold italic', ch04: 'a img anchor href url photo picture alt',
    ch05: 'nav section div landmarks header footer main article', ch06: 'stylesheet link external inline style', ch08: 'color colors hex rgb hsl rem em px pixels', ch09: 'typography font-family line-height google fonts',
    ch10: 'margin padding border box-sizing', ch11: 'gradient rounded corners border-radius box-shadow', js01: 'script tag js console', js02: 'let const string number boolean', js03: 'if else array comparison',
    js04: 'arrow function parameters arguments return', js05: 'dom event listener click button', git01: 'git commit version control save history backup', git02: 'commit hash sha snapshot head log show old version', git03: 'undo git revert amend restore go back mistake', git04: 'gitignore ignore secret password ds_store', git05: 'git branch switch merge checkout detached head fast-forward', git06: 'merge conflict markers resolve abort', git07: 'git push git pull github clone remote origin readme markdown github pages publish', sql01: 'database dbms sqlite csv relational', sql02: 'where order by limit insert update delete sqlite', sql03: 'create table types null constraints schema', sql04: 'count sum average aggregate', sql05: 'inner join left join foreign key relation', sql06: 'sql injection prepared statement parameters', sql07: 'indexeddb save database migration', ch12: 'table tr td th rows columns', ch13: 'form input label text field', ch14: 'select checkbox radio validation required',
    sql08: 'database backend sqlite node postgres postgresql mysql', sql09: 'transaction begin end start transaction tran commit rollback race condition lock concurrency acid', sql10: 'index b-tree slow query explain performance hex', git10: 'git internals objects blob tree sha-1 hash cat-file packfile merkle', sql11: 'text to sql natural language chatbot data',
    p11: 'capstone final project full stack fullstack whole app from scratch booking client interview',
    db01: 'dbms file system operating system ansi sparc three levels schema data independence history codd', db02: 'entity relationship er diagram chen cardinality weak entity erd', db03: 'eer specialization generalization inheritance crow foot uml requirements', db04: 'relational model superkey candidate primary foreign key tuple codd referential integrity on delete cascade', db24: 'er to tables mapping recipe diagram weak entity foreign key side reverse engineering deferrable',
    db05: 'relational algebra sigma pi rho select project join natural outer division product union codd theorem tuple calculus expression tree equivalence', db06: 'null three valued logic unknown coalesce nullif is null left join on where order of evaluation', db25: 'subquery nested query correlated exists not exists not in union intersect except all any for all division semijoin antijoin decorrelation', db07: 'recursive with cte common table expression window function over partition rank row number lag running total hierarchy graph', db26: 'view create view trigger create trigger instead of before after new old materialized view materialised refresh updatable check option log audit',
    db08: 'functional dependency fd armstrong axioms reflexivity augmentation transitivity closure candidate key prime attribute minimal canonical cover', db09: 'normalization normalisation 1nf 2nf 3nf first second third normal form update insert delete anomaly redundancy atomic partial transitive', db10: 'bcnf boyce codd lossless join decomposition dependency preservation synthesis bernstein heath chase spurious rows', db11: 'multivalued dependency mvd 4nf 5nf fourth fifth normal form join dependency denormalization materialized view', db12: 'database design requirements conceptual logical physical schema migration index', db27: 'grant revoke role privilege permission security authorization user password least privilege row level security policy column rights',
    db13: 'storage disk ssd ram memory hierarchy page block slotted heap file toast overflow buffer pool manager replacement policy lru clock fifo belady anomaly sequential flooding dirty pin vacuum', db14: 'b+ tree b-tree btree balanced tree split merge fan-out leaf clustered secondary covering composite index skip scan hash index extendible hashing bucket bulk loading uuid', db15: 'query processing execution iterator volcano pipelining blocking operator nested loop join block hash join sort merge join external merge sort runs cost in pages explain query plan generator yield', db16: 'query optimizer optimiser planner cost based statistics analyze histogram selectivity cardinality estimation skew join order dynamic programming selinger system r sargable predicate pushdown',
    db17: 'transaction acid concurrent concurrency parallel same time atomicity consistency isolation durability schedule serializable serialisable conflict view precedence graph recoverable cascading abort strict savepoint commit rollback', db18: 'lock locking concurrent parallel timeline time diagram lanes two-phase 2pl shared exclusive intention deadlock waits-for wait-die wound-wait timeout victim phantom next-key gap latch select for update skip locked', db19: 'mvcc multiversion concurrent parallel timeline time diagram lanes snapshot isolation level read committed uncommitted repeatable serializable dirty read phantom lost update write skew optimistic pessimistic timestamp ordering thomas ssi vacuum', db20: 'recovery crash write-ahead log wal lsn redo undo aries checkpoint steal force fsync group commit durability backup point in time torn page clr shadow paging shadow page table copy-on-write copy on write cow lmdb zfs system r journal',
    db21: 'distributed database replication replica leader follower failover split brain lag sharding shard partition partitioning consistent hashing hot key semijoin', db28: 'two-phase commit 2pc saga quorum cap theorem pacelc eventual consistency linearizability consensus raft paxos majority agreement distributed transaction', db22: 'nosql mongodb mongo document collection bson objectid json jsonb redis cassandra neo4j key-value wide column graph find update aggregate pipeline lookup unwind embed reference elemmatch mingo injection lsm', db23: 'data warehouse olap oltp etl elt star schema snowflake fact dimension grain rollup cube grouping sets pivot drill down slice slowly changing column store columnar duckdb parquet run-length encoding dictionary compression vectorised', p9: 'sailing school design project',
    ch15: 'video audio iframe captions subtitles', ch16: 'important override priority', ch18: 'child sibling attribute combinators', ch19: 'hover focus before after nth-child', ch20: 'center a div middle block inline',
    ch21: 'absolute relative fixed sticky z-index', ch26: 'mobile first viewport', ch28: 'breakpoints min-width', ch29: 'clamp fluid type', ch30: 'srcset picture lazy loading', ch31: 'hamburger menu navbar',
    ch36: 'hover effect rotate scale', ch37: 'keyframes', ch38: 'variables var dark mode', ch40: 'prefers-reduced-motion prefers-color-scheme', ch41: 'a11y aria screen reader', ch42: 'a11y contrast focus',
    ch43: 'open graph google title description', ch44: 'bem naming refactor', js06: 'queryselector createelement', js07: 'bubbling delegation preventdefault', js08: 'map filter reduce destructuring spread',
    js10: 'tabs dialog modal accordion', js11: 'matchmedia intersectionobserver resize', js12: 'localstorage json', git08: 'pull request pr review issue fork github flow squash merge request', git09: 'git reset hard reflog stash rebase cherry-pick bisect lost commit recover force push', js13: 'import export', js14: 'api promise await json request', js16: 'speed slow core web vitals',
    js18: 'breakpoint console error stack trace', js21: 'for while repeat', js23: 'closure scope lexical', js24: 'closure scope lexical', js25: 'this bind call apply', js26: 'class constructor new object-oriented oop', js27: 'class extends super object-oriented oop', ts01: 'ts types compiler', nd01: 'nodejs backend', nd02: 'nodejs package manager install dependencies',
    nd03: 'nodejs fs read write', nd04: 'nodejs backend localhost port', nd05: 'nodejs backend crud endpoints post put delete', nd06: 'cors', nd07: 'nodejs unit tests deploy',
    sh01: 'inspect debug network tab', sh02: 'github actions ci continuous integration workflow yaml ruleset protected branch tag release version blame npm ci', sh03: 'xss csrf injection hacker', sh04: 'deploy hosting github pages render domain publish',
    net02: 'osi model', net03: 'ip address subnet port ping traceroute', net09: 'dns domain name nslookup dig', net04: 'header sequence number', net05: 'handshake syn ack congestion', net07: 'ssl certificate encryption', net08: 'cache headers status codes',
    ai01: 'llm gpt chatgpt tokens', ai02: 'prompt engineering', ai05: 'agent coding cli', ai07: 'api key anthropic sdk', ai08: 'prompt injection evals',
  };
  /* [type, name above its results, short name on its filter button] */
  const TYPES = [['chapter', 'Chapters and projects', 'Chapters'], ['part', 'Inside the chapters', 'Sections'], ['practice', 'Animations, exercises and labs', 'Practice'], ['word', 'Glossary', 'Glossary'], ['page', 'Help and other pages', 'Help']];
  const TYPE_NAME = Object.fromEntries(TYPES.map(([t, name]) => [t, name]));
  const TRY = ['flexbox', 'center a div', 'closure', 'fetch', '@media', 'alt text', 'git branch', 'TCP handshake'];
  const STOP = new Set('a an and are can do does for how i in is it my of on or the to what when which why with'.split(' '));
  /* The course is written in British English; many people type the American (and CSS) spelling */
  const SPELLING = { color: 'colour', colors: 'colour', center: 'centr', centered: 'centred', centering: 'centring', gray: 'grey', behavior: 'behaviour', license: 'licence' };
  /* Headings that say nothing without their chapter */
  const PLAIN = new Set(['Exercises', 'Your turn: the playground']);
  const PRACTICE = { exercise: '.ex', local: '.lx', buildalong: '.ba', playground: '.pg', explorer: '.explorer', netmodel: '.nm', header: '.hd', cwnd: '.cw', hol: '.cw', rawhttp: '.cw', nextword: '.cw', promptlab: '.cw', selfcheck: '.cw', pagelab: '.cw', reviewlab: '.cw', agentrun: '.cw', costlab: '.cw', defencelab: '.cw', erlab: '.erl', ralab: '.ral', fdlab: '.fdl', grantlab: '.fdl', gitlab: '.gl', slotlab: '.inside', bufferlab: '.inside', btreelab: '.inside', iolab: '.inside', schedlab: '.fdl', locklab: '.fdl', mvcclab: '.fdl', loglab: '.fdl', mongolab: '.fdl', partlab: '.inside', quorumlab: '.inside', twopclab: '.inside', columnlab: '.inside', shadowlab: '.inside', sqllab: '.sq' };
  const LABEL = { exercise: 'Exercise', local: 'On your computer', buildalong: 'Build along', playground: 'Playground' };

  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v);
    el.append(...kids);
    return el;
  };
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2018\u2019]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  /* localStorage can also be found as "local storage" */
  const camel = (s) => [...new Set(s.match(/\b[a-z]+[A-Z]\w*/g) || [])].map((w) => w.replace(/([a-z])([A-Z])/g, '$1 $2')).join(' ');
  const box = document.createElement('template');
  const strip = (html) => {
    box.innerHTML = html.replace(/<\/(p|li|td|th|dt|dd|div|h\d)>|<br>/g, ' $&');
    return box.content.textContent.replace(/\s+/g, ' ').trim();
  };

  /* ---------- the index ---------- */

  /* What a block of a chapter says to its reader */
  function textOf(b) {
    switch (b.type) {
      case 'code': return b.code;
      case 'example': return [b.title, b.code, b.css || ''].join(' ');
      case 'table': return strip([b.head, ...b.rows].flat().join(' </p>'));
      case 'flow': case 'ul': case 'takeaways': return strip(b.items.join(' </p>'));
      case 'deeper': return [b.title + '.', ...b.blocks.map(textOf)].join(' ');
      case 'trio': return b.items.map((x) => `${x.title}: ${strip(x.text || '')}`).join(' ');
      case 'anatomy': return b.parts.map((x) => x[1]).join(' ');
      case 'lead': case 'p': case 'tip': case 'trap': case 'phone': case 'phones': return [b.title ? b.title + '.' : '', strip(b.html || '')].join(' ');
      default: return '';
    }
  }

  let index = null;
  function build() {
    if (index) return index;
    index = [];
    const add = (e) => {
      e.t = norm(e.title); e.tw = e.t.split(' ');
      e.a = norm(`${e.alias || ''} ${camel(e.title)}`); e.d = norm(e.desc || ''); e.k = norm(e.heads || '');
      e.raw = [e.title, e.desc, e.raw].filter(Boolean).join(' ');
      index.push(e);
    };
    for (const it of ITEMS) {
      const ch = CHAPTERS[it.id];
      if (!it.ready || !ch) continue;
      const name = it.project ? it.title : `${it.n}. ${it.title}`;
      const href = '#' + it.id, seen = {}, heads = [], intro = [], own = [];
      let part = null;
      for (const b of chapterBlocks(it.id)) {
        if (PRACTICE[b.type]) {
          const sel = PRACTICE[b.type], n = seen[sel] = (seen[sel] ?? -1) + 1;
          if (b.title) own.push({ type: 'practice', title: b.title, desc: strip(b.task || b.text || ''), alias: b.folder || '', where: `${LABEL[b.type] || 'Live model'} · ${name}`, href, find: [sel, n] });
        } else if (b.type === 'motion') {
          const n = seen.mv = (seen.mv ?? -1) + 1;
          own.push({ type: 'practice', title: b.title, desc: (b.steps || []).map((s) => (s.say || '').replace(/`|\*\*/g, '')).join(' '), where: `Animation · ${name}`, href, find: ['.mv', n] });
        } else if (b.type === 'h') {
          part = PLAIN.has(b.text) ? null : { type: 'part', title: b.text, text: [], where: name, href, find: ['h2#' + CSS.escape(slug(b.text)), 0] };
          if (part) { own.push(part); heads.push(b.text); }
        } else {
          const t = textOf(b);
          if (t) (part && b.type !== 'takeaways' ? part.text : intro).push(t);
        }
      }
      add({ type: 'chapter', title: it.title, label: name, desc: ch.sub, heads: heads.join(' '), raw: [...intro, ...own.flatMap((x) => x.text || [])].join(' '),
        alias: `${it.project ? 'project' : 'chapter'} ${it.n} ${ALIASES[it.id] || ''}`, where: `${it.level.name.split(' · ')[0]} · ${it.part.replace(/^Part \w+ · /, '')}`, href });
      own.forEach((x) => { if (x.text) x.desc = x.text.join(' '); add(x); });
    }
    GLOSSARY.forEach(([t, d, id], i) => { const it = findItem(id); add({ type: 'word', title: t, desc: d, where: it ? (it.project ? it.title : `${it.n}. ${it.title}`) : 'Glossary', href: '#glossary', find: ['.gl-item', i] }); });
    const page = (id, title, html, alias) => {
      const doc = document.createElement('template');
      doc.innerHTML = html;
      const sub = doc.content.querySelector('.sub');
      add({ type: 'page', title, desc: sub ? sub.textContent : '', alias, where: 'Page', href: '#' + id });
      doc.content.querySelectorAll('h2').forEach((el, i) => {
        const text = [];
        for (let n = el.nextElementSibling; n && n.tagName !== 'H2' && !n.matches('footer'); n = n.nextElementSibling) text.push(strip(n.outerHTML));
        add({ type: 'page', title: el.textContent, desc: text.join(' '), where: title, href: '#' + id, find: ['h2', i] });
      });
    };
    page('overview', 'Overview', renderOverview(), 'home contents all chapters');
    page('lab', 'Responsive Lab', '<p class="sub">Your own workbench: write HTML, CSS and JavaScript and see it at three widths.</p>', 'sandbox editor try code');
    page('glossary', 'Glossary', '<p class="sub">Every important word of the course, with a short meaning.</p>', 'dictionary words terms');
    page('help', 'Help', renderHelp(), 'faq support');
    page('node-setup', 'Set up your computer', renderNodeSetup(), 'install node git vs code terminal');
    page('tests', 'Tests', renderTests(), 'exam test placement review self-check score level');
    page('teachers', 'For teachers', renderTeachers().replace(/<details[^]*<\/details>/, ''), 'syllabus curriculum learning goals outcomes professor lecture class ects');
    page('about', 'About', renderAbout(), 'author creator books license');
    return index;
  }
  /* The full text is made ready the first time it is needed */
  const bodyOf = (e) => (e.b ??= ` ${norm(e.raw)} ${norm(camel(e.raw))} `);

  /* ---------- matching ---------- */

  /* The forms of a word that count as the same: loops and loop, color and colour */
  const forms = (w) => [...new Set([w, SPELLING[w], w.length > 3 && /[^s]s$/.test(w) && w.slice(0, -1)].filter(Boolean))];
  const starts = (text, w) => text.startsWith(w) || text.includes(' ' + w);
  function scoreForm(e, w) {
    if (e.tw.includes(w)) return 12;
    if (starts(e.t, w)) return 9;
    if (starts(e.a, w)) return 8;
    if (w.length > 2 && e.t.includes(w)) return 5;
    if (starts(e.k, w)) return 4;
    if (e.type !== 'part' && starts(e.d, w)) return 3;
    if (w.length < 2) return 0;
    const n = bodyOf(e).split(' ' + w).length - 1;
    return n && 1 + Math.min(n, 18) * 0.1; // the more a text speaks of it, the higher it stands
  }
  const scoreWord = (e, w) => Math.max(...forms(w).map((f, i) => scoreForm(e, f) - (i ? 0.01 : 0)));

  /* The number of typing mistakes between two words; two swapped letters count as one */
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }
  function nearWord(e, w) {
    const max = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0;
    let best = 0;
    if (max) for (const x of e.tw.concat(e.a.split(' '))) if (Math.abs(x.length - w.length) <= max) { const n = distance(x, w); if (n <= max) best = Math.max(best, 7 - 2 * n); }
    return best;
  }

  /* <nav>, @media, ===, && and other code with signs is looked up exactly as typed */
  function signs(q) {
    const s = q.trim();
    const tag = s.match(/^<([a-z]\w*)>?$/i);
    if (tag) return { tag: tag[1].toLowerCase(), re: new RegExp(`<${tag[1]}(?=[\\s>/])`, 'gi') };
    if (/^(@|::?)[a-z-]+(\(\)?)?$/i.test(s)) return { name: norm(s), re: new RegExp(s.replace(/\(\)?$/, '').replace(/^:(?!:)/, '(?<!:):') + '(?![\\w-])', 'gi') }; // @media, :has(), ::before
    if (!/[^\p{L}\p{N}\s]/u.test(s) || norm(s).split(' ').some((w) => w.length > 2 && !STOP.has(w))) return null;
    if (!/[^\p{L}\p{N}\s.,'"?-]|\?\?|\?\.|\.\.\.|--/u.test(s)) return null;
    return { re: new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi') };
  }

  /* { list, fuzzy, hit }: what matches every word of the query, best first; hit finds the words in a text */
  function search(q) {
    const exact = signs(q);
    if (exact) {
      const list = build().map((e) => {
        const n = (e.raw.match(exact.re) || []).length;
        return n ? { e, s: (e.title.match(exact.re) ? 12 : 0) + (exact.tag && ` ${e.a} `.includes(` ${exact.tag} `) ? 10 : 0) + (exact.name && starts(e.t, exact.name) ? 5 : 0) + Math.min(n, 18) * 0.1 } : null;
      }).filter(Boolean).sort((a, b) => b.s - a.s);
      if (list.length) return { list, fuzzy: false, hit: exact.re };
    }
    const n = norm(q), all = n.split(' ').filter(Boolean);
    if (!all.length) return { list: [], fuzzy: false, hit: null };
    const words = all.some((w) => !STOP.has(w)) ? all.filter((w) => !STOP.has(w)) : all;
    const phrase = words.join(' ');
    const run = (score) => build().map((e) => {
      let s = 0;
      for (const w of words) { const x = score(e, w); if (!x) return null; s += x; }
      s /= words.length;
      if (e.t === n || e.t === phrase) s += 40;
      else if (words.length > 1 && (e.t.includes(n) || e.t.includes(phrase))) s += 8;
      else if (e.t.startsWith(phrase + ' ')) s += 5;
      if (` ${e.a} `.includes(` ${n} `) || ` ${e.a} `.includes(` ${phrase} `)) s += e.type === 'chapter' ? 10 : 4;
      else if (words.length > 1 && s < 8 && bodyOf(e).includes(' ' + phrase)) s += 2;
      return { e, s: s < 3 ? s : s + (e.type === 'chapter' ? 2.5 : e.type === 'word' ? 1 : 0) };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    let list = run(scoreWord), fuzzy = false;
    if (!list.length) { list = run((e, w) => scoreWord(e, w) || nearWord(e, w)); fuzzy = list.length > 0; }
    /* The start of a word, or the start of a word inside a name such as localStorage */
    const parts = [...new Set(words.flatMap(forms))].sort((a, b) => b.length - a.length);
    return { list, fuzzy, hit: new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join('|')})`, 'giu') };
  }

  /* The text with the matches marked; it goes in as text, never as HTML */
  function marked(text, hit) {
    const out = [];
    let last = 0;
    for (const m of hit ? text.matchAll(hit) : []) {
      if (!m[0]) continue;
      out.push(text.slice(last, m.index), h('mark', null, m[0]));
      last = m.index + m[0].length;
    }
    return [...out, text.slice(last)];
  }
  function snippet(e, hit) {
    const at = (t) => (hit ? t.search(new RegExp(hit.source, hit.flags.replace('g', ''))) : -1);
    let text = e.desc || '', i = at(text);
    if (i < 0 && at(e.title) < 0 && at(e.raw) >= 0) { text = e.raw; i = at(text); }
    let from = Math.max(0, i - 50);
    if (from) from = text.indexOf(' ', from) + 1;
    const to = from + 150 < text.length ? Math.max(text.lastIndexOf(' ', from + 150), from + 100) : text.length;
    return (from ? '…' : '') + text.slice(from, to).replace(/\s+/g, ' ') + (to < text.length ? '…' : '');
  }

  /* ---------- going to a result ---------- */
  function go(e) {
    const show = () => {
      const el = e.find && document.querySelectorAll('#page ' + e.find[0])[e.find[1]];
      if (!el) return;
      if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      el.classList.add('search-found');
      el.addEventListener('animationend', () => el.classList.remove('search-found'), { once: true });
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    if (location.hash === e.href) { if (e.find) show(); else scrollTo(0, 0); return; }
    /* The router listens first, so the new page is there when show() runs */
    addEventListener('hashchange', show, { once: true });
    location.hash = e.href;
  }

  /* ---------- the dialog ---------- */
  let dlg, input, list, count, chips, type = 'all', active = -1, rows = [];
  function create() {
    input = h('input', { type: 'text', class: 'search-input', placeholder: 'Search the whole course', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'searchList', 'aria-autocomplete': 'list', 'aria-label': 'Search the whole course', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    list = h('div', { class: 'search-list', id: 'searchList', role: 'listbox', 'aria-label': 'Search results' });
    count = h('p', { class: 'search-count', role: 'status' });
    chips = h('div', { class: 'search-chips' });
    dlg = h('dialog', { class: 'search-dlg', 'aria-label': 'Search' },
      h('div', { class: 'search-box' },
        h('div', { class: 'search-row' }, input, h('button', { type: 'button', class: 'small-btn', onclick: () => dlg.close() }, 'Close')),
        chips, count, list,
        h('p', { class: 'search-foot' }, h('kbd', null, '↑'), ' ', h('kbd', null, '↓'), ' to move, ', h('kbd', null, 'Enter'), ' to open, ', h('kbd', null, 'Esc'), ' to close')));
    document.body.append(dlg);
    input.addEventListener('input', () => { type = 'all'; active = 0; render(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.target !== input || e.isComposing || !rows.length) return;
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); setActive((active + step + rows.length) % rows.length, true); }
      else if (e.key === 'Enter') { e.preventDefault(); rows[active].run(); }
    });
    addEventListener('hashchange', () => { if (dlg.open) dlg.close(); });
  }
  function setActive(i, scroll) {
    active = i;
    rows.forEach((r, k) => { r.el.classList.toggle('on', k === i); r.el.setAttribute('aria-selected', String(k === i)); });
    if (!rows[i]) { input.removeAttribute('aria-activedescendant'); return; }
    input.setAttribute('aria-activedescendant', rows[i].el.id);
    if (scroll) rows[i].el.scrollIntoView({ block: 'nearest' });
  }
  const pick = (t) => { type = t; active = 0; render(); input.focus(); };
  function row(el, run) {
    const k = rows.length;
    el.id = 'search-hit-' + k;
    el.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); run(); });
    el.addEventListener('mousemove', () => { if (active !== k) setActive(k); });
    rows.push({ el, run });
    return el;
  }
  function render() {
    const q = input.value.trim();
    rows = [];
    list.replaceChildren(); chips.replaceChildren(); chips.classList.toggle('try', !q); list.scrollTop = 0;
    if (!q) {
      count.textContent = 'Try one of these:';
      chips.append(...TRY.map((x) => h('button', { type: 'button', class: 'small-btn', onclick: () => { input.value = x; pick('all'); } }, x)));
    } else {
      const { list: found, fuzzy, hit } = search(q);
      const by = Object.fromEntries(TYPES.map(([t]) => [t, found.filter((r) => r.e.type === t)]));
      if (type !== 'all' && !by[type].length) type = 'all';
      const chip = (t, name, n) => h('button', { type: 'button', class: 'small-btn', 'aria-pressed': String(t === type), onclick: () => pick(t) }, `${name} (${n})`);
      if (found.length) chips.append(chip('all', 'All', found.length), ...TYPES.filter(([t]) => by[t].length).map(([t, , name]) => chip(t, name, by[t].length)));
      count.textContent = !found.length ? `Nothing found for “${q}”. Try fewer or simpler words.` : fuzzy ? `No exact match for “${q}”. The closest results:` : `${found.length} result${found.length === 1 ? '' : 's'}`;
      const groups = type === 'all' ? TYPES.map(([t]) => t).filter((t) => by[t].length).sort((a, b) => by[b][0].s - by[a][0].s) : [type];
      for (const t of groups) {
        const max = type === 'all' ? 5 : 60;
        if (!by[t].length) continue;
        const g = h('div', { role: 'group', 'aria-label': TYPE_NAME[t] }, h('div', { class: 'search-group', 'aria-hidden': 'true' }, TYPE_NAME[t]));
        for (const { e } of by[t].slice(0, max)) {
          g.append(row(h('a', { class: 'search-hit', role: 'option', tabindex: '-1', href: e.href },
            h('span', { class: 'search-top' }, h('b', null, ...marked(e.label || e.title, hit)), h('small', null, e.where)),
            h('span', { class: 'search-desc' }, ...marked(snippet(e, hit), hit))), () => { dlg.close(); go(e); }));
        }
        if (type === 'all' && by[t].length > max) g.append(row(h('div', { class: 'search-hit search-more', role: 'option' }, `Show all ${by[t].length}`), () => pick(t)));
        list.append(g);
      }
    }
    list.hidden = !rows.length;
    input.setAttribute('aria-expanded', String(rows.length > 0));
    setActive(rows.length ? Math.min(Math.max(active, 0), rows.length - 1) : -1);
  }
  function open() {
    if (!dlg) create();
    if (dlg.open) return;
    setMenu(false);
    active = 0;
    dlg.showModal();
    render();
    input.focus();
    input.select();
  }

  /* ---------- how it opens ---------- */
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const btn = document.getElementById('searchBtn');
  btn.querySelector('kbd').textContent = mac ? '⌘ K' : 'Ctrl K';
  btn.addEventListener('click', open);
  btn.hidden = false;
  addEventListener('keydown', (e) => {
    /* e.code too: with a Greek keyboard, the K key types κ */
    if ((mac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
      e.preventDefault();
      if (dlg && dlg.open) dlg.close(); else open();
    } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, textarea, select, [contenteditable], dialog')) {
      e.preventDefault();
      open();
    }
  });

  window.SEARCH = { open, query: search, index: build };
})();
