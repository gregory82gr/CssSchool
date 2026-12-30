/* The practice Git on the page: a terminal, an editor, and the three places with the picture of the history.
   The commands themselves are in run.js.

   Blocks for the chapters:
     { type: 'gitlab', title, files, setup, newFiles, lost, steps: [{ say, cmd, edit, done }] }
     { type: 'exercise', lang: 'git', id, kind, title, task, files, setup, newFiles, lost, checks: [{ t: (st) => boolean, msg }], solution, hint, explain }

   files      { path: text } at the beginning. Without it: Eleni's page, GIT_START
   setup      what has happened before, in the form of gitPlay(): 'a command', ['style.css', 'new text']…
   newFiles   names of files that the reader may add with a button, such as '.gitignore'
   dir        the folder at the beginning, if it is not Eleni's profile page
   lost       true: also show commits that no branch holds any more, in grey
   steps      say: what to do; cmd: a command that does it, or a function (st) => command; edit: [path, text] instead of a
              command; or play: a list for gitPlay(), and label for its button: something that happens elsewhere, on GitHub; done: (st) => is it reached? A step stays done
   solution   a list as in setup. A third entry says in words what the edit does: ['style.css', text, 'make h1 green']
   tools/check-git-lab.cjs plays all steps and solutions. */

const GIT_FIRST = [
  { say: 'Make this folder a repository.', cmd: 'git init', done: (st) => st.repo },
  { say: 'Ask Git what it sees: two files that it does not follow yet.', cmd: 'git status', done: (st) => st.repo && st.did.status },
  { say: 'Put both files into the staging area.', cmd: 'git add .', done: (st) => !!gitHeadId(st) || Object.keys(GIT_START).every((f) => f in st.index) },
  { say: 'Make your first commit. Choose your own message.', cmd: 'git commit -m "Add my profile page"', done: (st) => !!gitHeadId(st) },
  { say: 'Change some text in the editor below, then look at your change.', cmd: 'git diff', done: (st) => !!gitHeadId(st) && st.did.diff },
  { say: 'Add the change, then commit it.', cmd: (st) => (gitChanged(gitHead(st), st.index).length ? 'git commit -m "Change the text"' : 'git add .'), done: (st) => gitHistory(st, gitHeadId(st)).length > 1 },
  { say: 'Break a file: delete half of it. Then bring it back.', cmd: (st) => `git restore ${Object.keys(st.index).find((f) => st.index[f] !== st.work[f]) || 'index.html'}`, done: (st) => st.did.restore },
  { say: 'Look at the history.', cmd: 'git log --oneline', done: (st) => gitHistory(st, gitHeadId(st)).length > 1 && st.did.log },
];

/* The history as a picture: one line of dots for each line of work, newest on top */
function gitPicture(st, lost) {
  const held = gitHistory(st, [...gitNamed(st), gitHeadId(st)]), here = new Set(held.map((c) => c.id));
  const all = lost ? Object.values(st.objs).sort((a, b) => b.at - a.at) : held, row = new Map(all.map((c, k) => [c.id, k]));
  const lanes = [st.refs.main && !(st.track && st.track['origin/main'] && gitIsIn(st, st.refs.main, st.track['origin/main'])) ? st.refs.main : (st.track && st.track['origin/main']) || st.refs.main || null], at = {};
  let wide = 1;
  for (const c of all) {
    let l = lanes.indexOf(c.id);
    if (l < 0) { l = lanes.findIndex((x, k) => x === null && k > 0); if (l < 0) l = lanes.push(null) - 1; }
    at[c.id] = l;
    lanes.forEach((x, k) => { if (x === c.id) lanes[k] = null; });
    c.parents.forEach((p, k) => {
      if (!row.has(p) || lanes.includes(p)) return;
      if (k === 0) { lanes[l] = p; return; }
      const free = lanes.findIndex((x, i) => x === null && i > 0); if (free < 0) lanes.push(p); else lanes[free] = p;
    });
    wide = Math.max(wide, lanes.length, l + 1);
  }
  const H = 46, W = 18, x = (id) => 12 + at[id] * W, y = (id) => row.get(id) * H + H / 2;
  const lines = all.flatMap((c) => c.parents.filter((p) => row.has(p)).map((p, k) => {
    const [x1, y1, x2, y2] = [x(c.id), y(c.id), x(p), y(p)], lane = k ? at[p] : Math.max(at[c.id], at[p]), faint = here.has(c.id) ? '' : ' gone';
    const d = x1 === x2 ? `M${x1} ${y1}V${y2}` : k ? `M${x1} ${y1}C${x1} ${y1 + H * 0.7} ${x2} ${y1 + H * 0.3} ${x2} ${y1 + H}V${y2}` : `M${x1} ${y1}V${y2 - H}C${x1} ${y2 - H * 0.3} ${x2} ${y2 - H * 0.7} ${x2} ${y2}`;
    return `<path class="gl-l${lane % 4}${faint}" d="${d}"/>`;
  }));
  const dots = all.map((c) => `<circle class="gl-l${at[c.id] % 4}${here.has(c.id) ? '' : ' gone'}${gitHeadId(st) === c.id ? ' now' : ''}" cx="${x(c.id)}" cy="${y(c.id)}" r="6"/>`);
  const chip = (c) => {
    const names = Object.keys(st.refs).filter((b) => st.refs[b] === c.id).sort((a, b) => (a === st.head.branch ? -1 : b === st.head.branch ? 1 : a < b ? -1 : 1));
    const far = Object.keys(st.track || {}).filter((b) => st.track[b] === c.id).sort().map((b) => `<b class="gl-chip far">${esc(b)}</b>`).join('');
    const tags = Object.keys(st.tags || {}).filter((t) => st.tags[t].id === c.id).sort().map((t) => `<b class="gl-chip tag">🏷 ${esc(t)}</b>`).join('');
    return (!st.head.branch && st.head.id === c.id ? '<b class="gl-chip head">HEAD</b>' : '') + names.map((b) => `<b class="gl-chip${b === st.head.branch ? ' head' : ''}">${b === st.head.branch ? 'HEAD → ' : ''}${esc(b)}</b>`).join('') + tags + far;
  };
  return `<div class="gl-hist" style="--w:${wide * W + 10}px"><svg aria-hidden="true" width="${wide * W + 10}" height="${all.length * H}">${lines.join('')}${dots.join('')}</svg>
    <ul>${all.map((c) => `<li class="${here.has(c.id) ? '' : 'gone'}"><span><button type="button" class="gl-id" title="Put this id into the command">${gitShort(c.id)}</button>${chip(c)}${here.has(c.id) ? '' : '<small>no branch holds it</small>'}</span><span class="gl-msg" title="${esc(gitSubject(c))}">${esc(gitSubject(c))}</span></li>`).join('')}</ul></div>`;
}

const gitPlace = (st) => (st.dir === '/home/eleni' ? 'home folder' : `folder: ${st.dir.split('/').pop()}`);
/* The panel, without the frame around it. o: the block, and changed(): called after every command and edit */
function gitPanel(el, o) {
  const id = 'gl' + Math.random().toString(36).slice(2, 7);
  let st, file, past = [], back = 0;
  el.insertAdjacentHTML('beforeend', `<div class="gl-places">
      <section><h3>1 · Your folder</h3><ul class="gl-work"></ul></section>
      <section><h3>2 · Staging area</h3><ul class="gl-index"></ul></section>
      <section><h3>3 · History</h3><div class="gl-commits"></div></section>
      <section class="gl-stash" hidden><h3>Put aside with git stash</h3><ul></ul></section>
      <section class="gl-hub" hidden><h3>4 · On GitHub</h3><div class="gl-far"></div></section>
    </div>
    <div class="gl-io">
      <div><div class="gl-files" role="group" aria-label="File in the editor"></div>
        <label for="${id}-e">The editor: every change here is saved at once</label><textarea id="${id}-e" class="rh-req gl-edit" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
      <div><span class="gl-lab" id="${id}-l">The terminal</span><pre class="rh-res gl-out" role="log" tabindex="0" aria-labelledby="${id}-l"></pre>
        <form class="gl-form"><label for="${id}-c">Your command</label><div><span aria-hidden="true">$</span><input id="${id}-c" class="gl-cmd" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="go"><button class="small-btn">Run</button></div></form></div>
    </div>`);
  const edit = $('.gl-edit', el), out = $('.gl-out', el), cmd = $('.gl-cmd', el);
  const li = (name, note, cls = '') => `<li class="${cls}"><code>${esc(name)}</code>${note ? ` <small>${esc(note)}</small>` : ''}</li>`;
  const paint = () => {
    const head = gitHead(st), { fresh, ignored } = gitFresh(st), names = Object.keys(st.work).sort();
    if (!(file in st.work)) file = names.find((f) => !f.startsWith('.')) || names[0] || '';
    const gone = Object.keys(st.index).filter((f) => !(f in st.work));
    $('.gl-work', el).innerHTML = (st.repo ? [
      ...names.filter((f) => f in st.index || st.unmerged[f]).map((f) => (st.unmerged[f] ? li(f, 'conflict', 'hot bad') : st.work[f] !== st.index[f] ? li(f, 'changed', 'hot') : li(f, 'nothing new'))),
      ...gone.map((f) => li(f, 'deleted', 'hot')), ...fresh.map((f) => li(f, 'new for Git', 'hot')), ...ignored.map((f) => li(f, 'ignored', 'off')),
    ] : names.map((f) => li(f, ''))).join('') || '<li class="gl-none">empty</li>';
    const staged = gitChanged(head, st.index).filter((f) => !st.unmerged[f]);
    $('.gl-index', el).innerHTML = staged.length ? staged.map((f) => li(f, !(f in head) ? 'new' : f in st.index ? 'changed' : 'deleted', 'hot')).join('') : `<li class="gl-none">${st.repo ? 'nothing waits for a commit' : 'not there yet'}</li>`;
    $('.gl-commits', el).innerHTML = Object.keys(st.objs).length ? gitPicture(st, o.lost) : `<p class="gl-none">${st.repo ? 'no commits yet' : 'not there yet'}</p>`;
    const url = Object.values(st.remotes)[0] || Object.keys(st.net)[0], server = st.net[url];
    $('.gl-hub', el).hidden = !server;
    if (server) $('.gl-far', el).innerHTML = `<p class="gl-url">${esc(url.replace(/^https:\/\/|\.git$/g, ''))}</p>${server.note ? `<p class="gl-pr">${mini(server.note)}</p>` : ''}${Object.keys(server.refs).length ? gitPicture({ refs: server.refs, objs: server.objs, track: {}, tags: server.tags, head: { id: null } }) : '<p class="gl-none">an empty repository</p>'}`;
    $('.gl-stash', el).hidden = !st.stash.length;
    $('.gl-stash ul', el).innerHTML = st.stash.map((x, n) => li(`stash@{${n}}`, x.text)).join('');
    $('.gl-files', el).innerHTML = names.map((f) => `<button type="button" class="small-btn" data-file="${esc(f)}" aria-pressed="${f === file}">${esc(f)}</button>`).join('') + (o.newFiles || []).filter((f) => !(f in st.work)).map((f) => `<button type="button" class="small-btn gl-new" data-new="${esc(f)}">+ ${esc(f)}</button>`).join('');
    edit.disabled = !file;
    const text = (st.work[file] || '').replace(/\n$/, '');
    if (edit.value.replace(/\n*$/, '') !== text) edit.value = text;
  };
  const changed = () => { paint(); if (o.changed) o.changed(); };
  const say = (text) => { if (text.includes('\f')) out.textContent = ''; else out.append(text); out.scrollTop = out.scrollHeight; };
  const run = (line) => { say(`$ ${line}\n`); say(gitRun(st, line)); changed(); };
  const write = (f, text) => { if (text === null) delete st.work[f]; else { st.work[f] = text; file = f; } changed(); };
  const reset = () => { st = gitStartOf(o); file = Object.keys(st.work).find((f) => !f.startsWith('.')) || ''; past = []; back = 0; cmd.value = ''; out.textContent = `Eleni’s ${gitPlace(st)}\n`; changed(); };
  $('.gl-files', el).addEventListener('click', (e) => {
    const x = e.target.closest('button');
    if (!x) return;
    if (x.dataset.new) { write(x.dataset.new, ''); edit.focus(); return; }
    file = x.dataset.file; paint();
    el.querySelectorAll('[data-file]').forEach((y) => { if (y.dataset.file === file) y.focus(); });
  });
  $('.gl-commits', el).addEventListener('click', (e) => {
    const x = e.target.closest('.gl-id');
    if (!x) return;
    cmd.value = cmd.value ? `${cmd.value.trimEnd()} ${x.textContent}` : `git show ${x.textContent}`; cmd.focus();
  });
  edit.addEventListener('input', () => { st.work[file] = edit.value ? edit.value.replace(/\n*$/, '\n') : ''; const keep = edit.value; changed(); if (edit.value !== keep) edit.value = keep; });
  $('.gl-form', el).addEventListener('submit', (e) => {
    e.preventDefault();
    const line = cmd.value.trim();
    if (!line) return;
    past.push(line); back = past.length; cmd.value = '';
    run(line);
  });
  cmd.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    back = Math.min(past.length, Math.max(0, back + (e.key === 'ArrowUp' ? -1 : 1)));
    cmd.value = past[back] || '';
  });
  const play = (list, label) => { gitPlay(st, list); say(`(${label})\n`); changed(); };
  return { get st() { return st; }, run, write, reset, play, fill: (line) => { cmd.value = line; cmd.focus(); } };
}

const gitCmdOf = (s, st) => (typeof s.cmd === 'function' ? s.cmd(st) : s.cmd);
function mountGitLab(el, b) {
  const steps = b.steps || [];
  let done = new Set(), panel = null;
  el.innerHTML = `<div class="cw-head"><span class="hd-title">⌨️ ${esc(b.title)} <small>(practice, not a real Git)</small></span></div>
    ${steps.length ? '<div class="gl-goal"><p class="gl-next" aria-live="polite"></p><details class="cw-tab"><summary>All steps</summary><ol class="gl-steps"></ol></details></div>' : ''}<div class="gl-body"></div>
    <div class="cw-bar">${steps.length ? '<button type="button" class="small-btn gl-show"></button>' : ''}<button type="button" class="small-btn gl-reset">Start again</button></div>`;
  const next = () => steps.findIndex((s, k) => !done.has(k));
  const progress = () => {
    if (!panel || !steps.length) return;
    const st = panel.st;
    // A step counts as soon as it is reached, and stays done. st.did starts again, so that every step asks for its own command
    for (let k = next(); k >= 0 && steps[k].done(st); k = next()) { done.add(k); if (steps[k].keep !== true) st.did = {}; }
    const k = next(), s = steps[k];
    const text = k < 0 ? '<b>✓ All steps done.</b> Go on and play, or start again.' : `<b>Step ${k + 1} of ${steps.length}:</b> ${mini(s.say)}${s.cmd ? ` <code>${esc(gitCmdOf(s, st))}</code>` : ''}`;
    if ($('.gl-next', el).innerHTML !== text) $('.gl-next', el).innerHTML = text;
    $('.gl-steps', el).innerHTML = steps.map((x, i) => `<li class="${done.has(i) ? 'ok' : ''}">${done.has(i) ? '✓ ' : ''}${mini(x.say)}${typeof x.cmd === 'string' ? ` <code>${esc(x.cmd)}</code>` : ''}</li>`).join('');
    $('.gl-show', el).textContent = s && s.play ? s.label : s && s.edit ? 'Make this change for me' : 'Write the command for me';
  };
  panel = gitPanel($('.gl-body', el), { ...b, changed: progress });
  if (steps.length) $('.gl-show', el).addEventListener('click', () => { const s = steps[next()]; if (s && s.play) panel.play(typeof s.play === 'function' ? s.play(panel.st) : s.play, s.label); else if (s && s.edit) { const [f, text] = typeof s.edit === 'function' ? s.edit(panel.st) : s.edit; panel.write(f, text); } else panel.fill(s ? gitCmdOf(s, panel.st) : 'git status'); });
  const start = () => { done = new Set(); panel.reset(); };
  $('.gl-reset', el).addEventListener('click', start);
  start();
}

/* What a learner has done is read from the state of the repository, not from the commands: every way that works is right */
const gitCheck = (b, st) => b.checks.map((c) => { let ok = false; try { ok = !!c.t(st); } catch (e) { /* the state is not there yet */ } return { ok, msg: c.msg }; });
const gitWords = (list) => list.map((x) => (typeof x === 'string' ? `$ ${x}` : `  … ${x[0]}: ${x[2] || (x[1] === null ? 'delete it' : 'change it')} …`)).join('\n');
function mountGitExercise(el, b) {
  const [cls, kindName] = EX_KINDS[b.kind];
  el.classList.add('sq-exercise', 'gl');
  el.innerHTML = `<div class="ex-head"><span class="ex-kind ${cls}">${kindName}</span><h3>${esc(b.title)}</h3><span class="solved-slot"></span></div>
    <div class="ex-task">${b.task}</div><div class="gl-body"></div>
    <div class="ex-actions">
      <button type="button" class="btn check">Check my answer</button>
      ${b.hint ? '<button type="button" class="small-btn hint-btn" aria-expanded="false">Hint</button>' : ''}
      <button type="button" class="small-btn sol-btn">Show the solution</button>
      <button type="button" class="small-btn reset">Start again</button>
    </div>
    <div class="hint-box" hidden></div><div class="report" aria-live="polite"></div>`;
  const panel = gitPanel($('.gl-body', el), b), report = $('.report', el), slot = $('.solved-slot', el);
  const solved = () => { slot.innerHTML = state.ex && state.ex[b.id] ? '<span class="pill good">✓ Solved</span>' : ''; };
  panel.reset(); solved();
  $('.check', el).addEventListener('click', () => {
    const res = gitCheck(b, panel.st), ok = res.every((r) => r.ok);
    report.innerHTML = `<p class="results-summary ${ok ? 'ok' : 'bad'}">${ok ? '🎉 Well done! Everything is right.' : `${res.filter((r) => r.ok).length} of ${res.length} checks pass. Fix the ones marked ✗ and check again.`}</p>
      <ul class="results">${res.map((r) => `<li><span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'}</span><span>${r.msg}</span></li>`).join('')}</ul>${ok && b.explain ? `<p>${b.explain}</p>` : ''}`;
    if (ok) { state.ex = state.ex || {}; state.ex[b.id] = Date.now(); save(); solved(); }
  });
  if (b.hint) $('.hint-btn', el).addEventListener('click', (e) => {
    const box = $('.hint-box', el), open = box.hidden;
    box.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open));
    box.innerHTML = open ? `<div class="callout tip ex-hint" role="note"><span class="callout-title">💡 Hint</span><p>${b.hint}</p></div>` : '';
  });
  $('.sol-btn', el).addEventListener('click', () => {
    const list = typeof b.solution === 'function' ? b.solution(gitStartOf(b)) : b.solution;
    report.innerHTML = `<div class="callout tip ex-hint" role="note"><span class="callout-title">One possible solution</span>
      <pre class="code" tabindex="0"><code>${hl(gitWords(list), 'sh')}</code></pre>${b.explain ? `<p>${b.explain}</p>` : ''}
      <p><button type="button" class="small-btn use-sol">Start again and do this for me</button></p></div>`;
    $('.use-sol', report).addEventListener('click', () => { panel.reset(); list.forEach((x) => (typeof x === 'string' ? panel.run(x) : panel.write(x[0], x[1]))); });
  });
  $('.reset', el).addEventListener('click', () => { panel.reset(); report.innerHTML = ''; });
}
