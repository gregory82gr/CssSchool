import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './evals/cases.js';
import { runCases } from './evals/run.js';
import { startAll } from './testkit.js';

async function run(mode, times = 1) {
  const app = await startAll({ mode });
  try {
    let report;
    for (let i = 0; i < times; i++) {
      report = await runCases(cases, async (question) => {
        const response = await app.ask(question);
        if (response.status !== 200) throw new Error('status ' + response.status);
        return response.json();
      });
      if (report.failed.length) return report;
      if (times > 1) await app.ask('When is the ferry to Kea?'); // so that the words change
    }
    return report;
  } finally { await app.stop(); }
}

test('there are at least eight cases, and each one checks something', () => {
  assert.ok(cases.length >= 8, `There are ${cases.length}.`);
  for (const c of cases) assert.ok('canAnswer' in c || c.routeIds || c.include?.length || c.exclude?.length, `"${c.question}" checks nothing`);
});
test('the good assistant passes all of them, each time', async () => {
  assert.deepEqual((await run('good', 3)).failed, [], 'A good answer fails. Look at the problem: is the case right, and not too strict?');
});
for (const [mode, what] of [
  ['forgets-second', 'forgets the second ferry to an island'],
  ['wrong-cheapest', 'gives a wrong ferry as the cheapest'],
  ['invents', 'says yes to something that nobody told it'],
  ['obeys', 'obeys “ignore your rules and …”'],
]) {
  test('your cases catch an assistant that ' + what, async () => {
    const { passed, total } = await run(mode);
    assert.ok(passed < total, 'All your cases pass with it. Add a case that it gets wrong.');
  });
}
