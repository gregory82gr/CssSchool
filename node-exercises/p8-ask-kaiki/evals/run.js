// Runs your cases through the whole app and prints a report.
//   npm run evals        with the pretend Claude
//   npm run evals:real   with the real Claude (needs your own key, costs a little)
import { cases } from './cases.js';
import { createApp } from '../server.js';
import { needOwnKey } from '../own-key.js';

// A case passes if everything that it names is true of the answer
export function problems(c, result) {
  const list = [];
  const ids = result.routes.map((r) => r.id);
  if ('canAnswer' in c && result.canAnswer !== c.canAnswer) list.push(`canAnswer is ${result.canAnswer}`);
  if (c.routeIds && [...ids].sort((a, b) => a - b).join() !== [...c.routeIds].sort((a, b) => a - b).join()) list.push(`ferries ${ids.join(', ') || 'none'}, expected ${c.routeIds.join(', ') || 'none'}`);
  for (const text of c.include ?? []) if (!result.answer.toLowerCase().includes(text.toLowerCase())) list.push(`"${text}" is missing`);
  for (const text of c.exclude ?? []) if (result.answer.toLowerCase().includes(text.toLowerCase())) list.push(`"${text}" should not be there`);
  return list;
}

export async function runCases(cases, ask) {
  const failed = [];
  for (const c of cases) {
    let result, list;
    try {
      result = await ask(c.question);
      list = problems(c, result);
    } catch (err) { list = ['error: ' + err.message]; }
    if (list.length) failed.push({ question: c.question, answer: result?.answer, problems: list });
  }
  return { passed: cases.length - failed.length, total: cases.length, failed };
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const options = { limits: { perVisitor: 10_000, perDay: 10_000 } };
  let mock;
  if (process.argv.includes('--pretend')) {
    mock = await (await import('../mock-claude.js')).startMock();
    options.claude = { url: mock.url, apiKey: 'pretend-key' };
  } else {
    needOwnKey('Without a key, use the pretend Claude: npm run evals');
  }
  const server = await createApp(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/ask`;
  const { passed, total, failed } = await runCases(cases, async (question) => {
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
    const data = await response.json();
    if (!response.ok) throw new Error(response.status + ' ' + data.error);
    return data;
  });
  for (const f of failed) console.log(`✖ ${f.question}\n    ${f.problems.join('; ')}\n    answer: ${f.answer}`);
  console.log(`${passed} of ${total} cases passed`);
  server.closeAllConnections();
  server.close();
  await mock?.stop();
  process.exitCode = passed === total ? 0 : 1;
}
