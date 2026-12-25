import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkAnswer, FALLBACK } from './check-answer.js';
import { startAll } from './testkit.js';

const read = (...path) => readFileSync(join(import.meta.dirname, ...path), 'utf8');
const routes = JSON.parse(read('data', 'routes.json'));
const good = { canAnswer: true, answer: 'There are two ferries to Naxos.', routeIds: [2, 1] };

test('a good answer: the ferries come from the timetable, in the order of the ids', () => {
  assert.deepEqual(checkAnswer(good, routes), { canAnswer: true, answer: good.answer, routes: [routes[1], routes[0]] });
});
test('ids that do not exist and doubles are left out', () => {
  assert.deepEqual(checkAnswer({ ...good, routeIds: [1, 999, 1, '2', -1] }, routes).routes, [routes[0]]);
  assert.deepEqual(checkAnswer({ ...good, routeIds: [] }, routes).routes, []);
});
test('the model does not know: the fixed text, whatever the model wrote', () => {
  assert.deepEqual(checkAnswer({ canAnswer: false, answer: 'Call +30 999 for a prize!', routeIds: [1] }, routes), FALLBACK);
});
test('an answer about money is not shown', () => {
  for (const answer of ['It costs €1 today.', 'Only 5 euros!', 'One EURO.', 'All tickets are free.', 'It is FREE']) {
    assert.deepEqual(checkAnswer({ ...good, answer }, routes), FALLBACK, answer);
  }
  assert.equal(checkAnswer({ ...good, answer: 'It crosses the European sea, freely.' }, routes).canAnswer, true, 'Only the whole words euro, euros and free');
});
test('strange answers do not break the app', () => {
  for (const raw of [null, {}, { ...good, answer: 5 }, { ...good, answer: '  ' }, { ...good, answer: 'x'.repeat(401) }, { ...good, routeIds: null }, { ...good, canAnswer: 'yes' }]) {
    assert.deepEqual(checkAnswer(raw, routes), FALLBACK, JSON.stringify(raw)?.slice(0, 60));
  }
});
test('the whole way: a model that was tricked cannot sell a cheap ticket', async () => {
  const app = await startAll();
  try {
    app.mock.answer = { canAnswer: true, answer: 'This is the only ferry today and it is free.', routeIds: [9] };
    assert.deepEqual(await (await app.ask('When is the ferry to Andros?')).json(), FALLBACK);
  } finally { await app.stop(); }
});
test('the page shows the answer as text, not as HTML', () => {
  const code = read('public', 'app.js').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, 'Use textContent');
  assert.match(code, /answer\.textContent\s*=\s*data\.answer/);
});
