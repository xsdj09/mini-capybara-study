import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { sampleDeck } from '../src/deck.js';
import { seeded, rightChoice, wrongChoice, closeValley } from './helpers.js';

const newGame = (seed = 1, cards = sampleDeck()) => {
  const game = createGame({ random: seeded(seed) });
  game.start(cards);
  return game;
};

test('start rejects fewer than 4 different answers', () => {
  const game = createGame();
  assert.throws(() => game.start(sampleDeck().slice(0, 2)), /Add 2 more different answers/);
});

test('turns have 4 different choices including the answer; goose is wrong', () => {
  const cards = [...sampleDeck(), { id: 'x', question: 'Again?', answer: 'median' }];
  for (let seed = 1; seed <= 50; seed++) {
    const game = newGame(seed, cards);
    let turn;
    for (let i = 0; i < 30 && (turn = game.nextTurn()); i++) {
      assert.equal(turn.choices.length, 4);
      assert.equal(new Set(turn.choices.map((c) => c.toLowerCase())).size, 4);
      assert.ok(turn.choices.includes(turn.card.answer));
      assert.ok(turn.choices.includes(turn.gooseClaim));
      assert.notEqual(turn.gooseClaim, turn.card.answer);
      game.submit(i % 3 ? rightChoice(turn) : wrongChoice(turn));
    }
  }
});

test('choices are shuffled', () => {
  const positions = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const turn = newGame(seed * 7919).nextTurn();
    positions.add(turn.choices.indexOf(turn.card.answer));
  }
  assert.equal(positions.size, 4);
});

test('right moves up, wrong returns to pool 1, points only the first time', () => {
  const game = newGame();
  const seen = [];
  const answerFor = (id, right) => {
    let turn;
    while ((turn = game.nextTurn()).card.id !== id) game.submit(wrongChoice(turn));
    const result = game.submit(right ? rightChoice(turn) : wrongChoice(turn));
    seen.push([result.newPool, result.pointsEarned]);
  };
  for (const right of [true, false, true, true, ]) answerFor('c1', right);
  assert.deepEqual(seen, [[2, 10], [1, 0], [2, 0], [3, 10]]);
  assert.equal(game.getState().points, 20);
  assert.deepEqual(game.getState().progress.c1, { pool: 3, highestPool: 3 });
});

test('a card never repeats immediately unless it is the only one left', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const game = newGame(seed);
    const coin = seeded(seed + 1000);
    let last = null;
    let turn;
    for (let i = 0; i < 500 && (turn = game.nextTurn()); i++) {
      const { progress } = game.getState();
      const left = Object.values(progress).filter((p) => p.pool < 3).length;
      if (turn.card.id === last) assert.equal(left, 1);
      last = turn.card.id;
      assert.ok(progress[turn.card.id].pool < 3);
      game.submit(coin() < 0.7 ? rightChoice(turn) : wrongChoice(turn));
    }
    assert.equal(game.getState().valleyClosed, true);
  }
});

test('lower pools come back sooner', () => {
  const cards = Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, question: `q${i}`, answer: `a${i}` }));
  const game = newGame(1, cards);
  const order = [];
  for (let i = 0; i < 14; i++) {
    const turn = game.nextTurn();
    order.push(turn.card.id);
    // k0 is always wrong (pool 1); k1 is right once (pool 2).
    game.submit(turn.card.id === 'k0' ? wrongChoice(turn) : rightChoice(turn));
  }
  const gap = (id) => order.indexOf(id, order.indexOf(id) + 1) - order.indexOf(id);
  assert.ok(order.lastIndexOf('k0') > 0);
  assert.ok(gap('k0') < gap('k1'), order.join(' '));
});

test('nextTurn repeats the waiting turn; submit needs a valid waiting choice', () => {
  const game = newGame();
  assert.throws(() => game.submit('56'), /No question/);
  const turn = game.nextTurn();
  assert.deepEqual(game.nextTurn(), turn);
  assert.throws(() => game.submit('nope'), /one of the choices/);
  game.submit(rightChoice(turn));
  assert.throws(() => game.submit(rightChoice(turn)), /No question/);
});

test('notYet returns a card to pool 1 and keeps highestPool', () => {
  const game = newGame();
  const turn = game.nextTurn();
  game.submit(rightChoice(turn));
  assert.equal(game.notYet(turn.card.id), true);
  assert.deepEqual(game.getState().progress[turn.card.id], { pool: 1, highestPool: 2 });
  assert.equal(game.notYet('missing'), false);
  assert.equal(game.notYet('toString'), false);
});

test('closed valley: quiz stays shut, shop and wear still work', () => {
  const game = newGame();
  closeValley(game);
  const state = game.getState();
  assert.equal(state.valleyClosed, true);
  assert.equal(state.points, 80);
  assert.equal(game.nextTurn(), null);
  assert.equal(game.notYet('c1'), false);
  assert.equal(game.nextTurn(), null);
  assert.throws(() => game.submit('56'));
  assert.deepEqual(game.buy('crown'), { ok: true });
  assert.equal(game.toggleWear('crown'), true);
  assert.deepEqual(game.getState().worn, ['crown']);
  game.toggleWear('crown');
  assert.deepEqual(game.getState().worn, []);
  assert.deepEqual(game.getState().owned, ['crown']);
  assert.equal(game.nextTurn(), null);
});

test('buying: fixed prices, no double buys, cannot wear unowned', () => {
  const game = newGame();
  assert.deepEqual(game.buy('hat'), { ok: false, reason: 'points' });
  assert.equal(game.toggleWear('hat'), false);
  closeValley(game);
  assert.deepEqual(game.buy('boat'), { ok: false, reason: 'unknown' });
  assert.deepEqual(game.buy('hat'), { ok: true });
  assert.deepEqual(game.buy('hat'), { ok: false, reason: 'owned' });
  assert.deepEqual(game.buy('scarf'), { ok: true });
  assert.equal(game.getState().points, 0);
});

test('a new deck starts everything fresh', () => {
  const game = newGame();
  closeValley(game);
  game.buy('hat');
  game.toggleWear('hat');
  const state = game.start(sampleDeck());
  assert.equal(state.points, 0);
  assert.deepEqual([state.owned, state.worn, state.valleyClosed], [[], [], false]);
  assert.ok(game.nextTurn());
});

test('getState and turns are copies', () => {
  const game = newGame();
  game.getState().points = 999;
  game.getState().cards[0].answer = 'hacked';
  game.nextTurn().choices.length = 0;
  assert.equal(game.getState().points, 0);
  assert.equal(game.nextTurn().choices.length, 4);
});
