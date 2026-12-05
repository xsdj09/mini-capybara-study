import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../flow.js';
import { setup } from './helpers.js';

test('a right answer: correct state, selected, pool, points and pool counts', () => {
  const flow = createFlow(setup().api);
  flow.play();
  assert.deepEqual(flow.stats(), { pools: { cold: 4, warm: 0, hot: 0 }, points: 0, cardsLearned: 0 });
  const { turn } = flow.view;
  flow.choose(turn.card.answer);
  const { state, selected, pool, pointsEarned } = flow.view;
  assert.deepEqual({ state, selected, pool, pointsEarned },
    { state: 'correct', selected: turn.card.answer, pool: 2, pointsEarned: 10 });
  assert.deepEqual(flow.view.turn, turn); // Same question stays up until Next.
  assert.deepEqual(flow.stats(), { pools: { cold: 3, warm: 1, hot: 0 }, points: 10, cardsLearned: 0 });
  flow.next();
  assert.equal(flow.view.state, 'asking');
  assert.notEqual(flow.view.turn.card.id, turn.card.id);
});

test('a wrong answer: wrong state; a double tap is ignored', () => {
  const flow = createFlow(setup().api);
  flow.play();
  const { turn } = flow.view;
  const wrong = turn.choices.find((c) => c !== turn.card.answer);
  flow.choose(wrong);
  flow.choose(turn.card.answer);
  assert.deepEqual([flow.view.state, flow.view.selected, flow.view.pool], ['wrong', wrong, 1]);
});

test('a question left over from yesterday is replaced instead of crashing', () => {
  let time = new Date(2026, 11, 5, 23, 59);
  const { api } = setup({ now: () => time });
  const flow = createFlow(api);
  flow.play();
  time = new Date(2026, 11, 6, 0, 1);
  flow.stats(); // A redraw after midnight clears the waiting question.
  flow.choose(flow.view.turn.card.answer);
  assert.deepEqual([flow.view.screen, flow.view.state], ['goose', 'asking']);
  flow.choose(flow.view.turn.card.answer);
  assert.equal(flow.view.state, 'correct');
});

test("the state is only ever asking, correct or wrong", () => {
  const flow = createFlow(setup().api);
  flow.play();
  const seen = new Set();
  for (let i = 0; i < 100 && flow.view.screen === 'goose'; i++) {
    seen.add(flow.view.state);
    const { turn } = flow.view;
    flow.choose(i % 3 ? turn.card.answer : turn.gooseClaim);
    seen.add(flow.view.state);
    flow.next();
  }
  assert.deepEqual([...seen].sort(), ['asking', 'correct', 'wrong']);
});
