import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { answerKey, parseDeck, sampleDeck } from '../src/deck.js';
import { SAVE_KEY, memoryStorage } from '../src/storage.js';
import * as api from '../src/index.js';
import { seeded } from './helpers.js';

function newGame({ mode = 'mc', seed = 5, cards = sampleDeck(), ...options } = {}) {
  const game = createGame({ random: seeded(seed), ...options });
  game.setMode(mode);
  game.start(cards);
  return game;
}

/** Answer the waiting turn of any type, rightly or wrongly. */
function answer(game, turn, right) {
  if (turn.type === 'flash') return game.submitSelf(turn.card.id, right);
  if (turn.type === 'tf') return game.submit(right ? turn.isTrue : !turn.isTrue);
  return game.submit(right ? turn.card.answer : turn.choices.find((c) => c !== turn.card.answer));
}

const unique = (list) => new Set(list.map(answerKey)).size;

/** Cards with 1, 2, 5 and no wrong answers of their own, plus one whose only "wrong" is the answer. */
const mixedDeck = () => parseDeck([
  'q1 | a | w1',
  'q2 | b | A | c', // own wrongs may match other cards' answers
  'q3 | c | x1 | x2 | x3 | x4 | x5',
  'q4 | d',
  'q5 | e | E',
].join('\n')).cards;

test('mc: own wrongs only (2 to 4 choices); cards without any are topped up to 4', () => {
  const cards = mixedDeck();
  const expected = { c1: 2, c2: 3, c3: 4, c4: 4, c5: 4 };
  const fromOwn = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const game = newGame({ seed: seed * 13, cards });
    let turn;
    while ((turn = game.nextTurn())) {
      const { card, choices, gooseClaim, type } = turn;
      assert.equal(type, 'mc');
      assert.equal(choices.length, expected[card.id]);
      assert.equal(unique(choices), choices.length);
      assert.ok(choices.includes(card.answer));
      const shown = choices.filter((c) => c !== card.answer);
      const pool = card.wrongs.length ? card.wrongs : cards.map((c) => c.answer);
      assert.ok(shown.every((w) => pool.includes(w)), `${card.id}: ${shown}`);
      assert.ok(shown.includes(gooseClaim));
      if (card.id === 'c3') shown.forEach((w) => fromOwn.add(w));
      answer(game, turn, true);
    }
  }
  assert.equal(fromOwn.size, 5); // Any 3 of a longer list can appear.
});

test('mc with fewer than 4 choices survives a reload and can be answered', () => {
  const storage = memoryStorage();
  const turn = newGame({ storage, cards: mixedDeck() }).nextTurn();
  assert.equal(turn.choices.length, 2);
  const reloaded = createGame({ storage });
  assert.deepEqual(reloaded.nextTurn(), turn);
  assert.equal(reloaded.submit(turn.gooseClaim).correct, false);
});

test('tf: a false statement comes from the card\'s own wrongs when it has any', () => {
  const cards = mixedDeck();
  for (let seed = 1; seed <= 100; seed++) {
    const { card, statement, isTrue } = newGame({ mode: 'tf', seed: seed * 71, cards }).nextTurn();
    if (!isTrue) assert.deepEqual([card.id, statement], ['c1', 'w1']);
  }
});

test('tf: statement, grading, goose says the opposite, booleans only', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 100; seed++) {
    const game = newGame({ mode: 'tf', seed: seed * 101 });
    const turn = game.nextTurn();
    assert.equal(turn.type, 'tf');
    assert.equal(turn.gooseClaim, !turn.isTrue);
    assert.equal(turn.statement === turn.card.answer, turn.isTrue);
    if (!turn.isTrue) assert.ok(turn.card.wrongs.includes(turn.statement));
    seen.add(turn.isTrue);
    for (const bad of ['true', 1, undefined, turn.card.answer]) assert.throws(() => game.submit(bad), /true or false/);
    assert.throws(() => game.submitSelf(turn.card.id, true), /not waiting/);
    const right = seed % 2 === 0;
    const result = game.submit(right ? turn.isTrue : !turn.isTrue);
    assert.deepEqual([result.correct, result.newPool, result.answer], [right, right ? 2 : 1, turn.card.answer]);
  }
  assert.equal(seen.size, 2);
});

test('flash: submitSelf grades the waiting card only', () => {
  const game = newGame({ mode: 'flash' });
  const turn = game.nextTurn();
  assert.deepEqual(Object.keys(turn).sort(), ['card', 'type']);
  assert.throws(() => game.submit(true), /submitSelf/);
  assert.throws(() => game.submitSelf('nope', true), /not waiting/);
  assert.throws(() => game.submitSelf(turn.card.id, 'yes'), /true or false/);
  assert.deepEqual(game.submitSelf(turn.card.id, true),
    { correct: true, answer: turn.card.answer, newPool: 2, pointsEarned: 10, valleyClosed: false });
  assert.throws(() => game.submitSelf(turn.card.id, true), /No question/);
  const second = game.nextTurn();
  assert.equal(game.submitSelf(second.card.id, false).newPool, 1);
});

for (const mode of ['mc', 'tf', 'flash', 'mix']) {
  test(`${mode}: pools, points, no immediate repeat and closing`, () => {
    for (let seed = 1; seed <= 150; seed++) {
      const game = newGame({ mode, seed: seed * 37 });
      const coin = seeded(seed * 97 + 11);
      let last = null;
      let turn;
      for (let i = 0; (turn = game.nextTurn()); i++) {
        assert.ok(i < 1000);
        const before = game.getState();
        const id = turn.card.id;
        if (id === last) assert.equal(Object.values(before.progress).filter((p) => p.pool < 3).length, 1);
        last = id;
        const right = coin() < 0.65;
        const result = answer(game, turn, right);
        const after = game.getState();
        assert.equal(result.correct, right);
        assert.equal(result.newPool, right ? before.progress[id].pool + 1 : 1);
        assert.equal(result.pointsEarned, result.newPool > before.progress[id].highestPool ? 10 : 0);
        assert.equal(result.valleyClosed, Object.values(after.progress).every((p) => p.pool === 3));
      }
      assert.equal(game.getState().valleyClosed, true);
      assert.equal(game.getState().points, 80);
    }
  });

  test(`${mode}: sample deck closes in 8 right answers`, () => {
    const game = newGame({ mode });
    for (let i = 1; i <= 8; i++) assert.equal(answer(game, game.nextTurn(), true).valleyClosed, i === 8);
    assert.equal(game.nextTurn(), null);
  });
}

test('mix produces all three types', () => {
  const types = new Set();
  const game = newGame({ mode: 'mix' });
  let turn;
  while ((turn = game.nextTurn())) {
    types.add(turn.type);
    answer(game, turn, Math.random() < 0.4);
    if (types.size === 3) break;
  }
  for (let seed = 1; types.size < 3 && seed < 50; seed++) types.add(newGame({ mode: 'mix', seed: seed * 991 }).nextTurn().type);
  assert.deepEqual([...types].sort(), ['flash', 'mc', 'tf']);
});

test('mode: default, validation, saved across reload, new deck, new day and closing', () => {
  let time = new Date(2026, 11, 5, 12);
  const storage = memoryStorage();
  const open = () => createGame({ storage, random: seeded(2), now: () => time });
  assert.equal(open().getState().mode, 'mc');
  assert.throws(() => open().setMode('essay'), /Mode must be/);
  open().setMode('flash');
  assert.equal(open().getState().mode, 'flash');
  const game = open();
  assert.equal(game.start(sampleDeck()).mode, 'flash');
  let turn;
  while ((turn = game.nextTurn())) answer(game, turn, true);
  game.setMode('tf');
  assert.equal(game.getState().valleyClosed, true);
  assert.equal(game.nextTurn(), null);
  time = new Date(2026, 11, 6, 12);
  assert.equal(open().getState().mode, 'tf');
  assert.equal(open().nextTurn().type, 'tf');
});

test('switching mode mid-question keeps the card and the schedule', () => {
  const game = newGame();
  const first = game.nextTurn();
  for (const mode of ['tf', 'flash', 'mix', 'mc']) {
    game.setMode(mode);
    const turn = game.nextTurn();
    assert.equal(turn.card.id, first.card.id);
    if (mode !== 'mix') assert.equal(turn.type, mode);
  }
  const same = game.nextTurn();
  game.setMode('mc');
  assert.deepEqual(game.nextTurn(), same);
});

test('a reload keeps a waiting question of every type', () => {
  for (const mode of ['mc', 'tf', 'flash']) {
    const storage = memoryStorage();
    const turn = newGame({ mode, storage }).nextTurn();
    const reloaded = createGame({ storage });
    assert.deepEqual(reloaded.nextTurn(), turn);
    assert.equal(reloaded.getState().cards.length, 4);
  }
});

test('a save from before modes and wrong answers still loads', () => {
  const storage = memoryStorage();
  const old = {
    version: 1, day: '2999-01-01', points: 10, owned: [], worn: [], turnCount: 1, lastCardId: 'c2',
    valleyClosed: false,
    cards: [1, 2, 3, 4].map((n) => ({ id: `c${n}`, question: `q${n}`, answer: `a${n}` })),
    progress: Object.fromEntries([1, 2, 3, 4].map((n) => [`c${n}`, { pool: 1, highestPool: 1 }])),
    due: { c1: 0, c2: 1, c3: 2, c4: 3 },
    pending: { cardId: 'c2', choices: ['a1', 'a2', 'a3', 'a4'], gooseClaim: 'a1' },
  };
  storage.setItem(SAVE_KEY, JSON.stringify(old));
  const game = createGame({ storage });
  assert.equal(game.getState().mode, 'mc');
  assert.deepEqual(game.getState().cards[0].wrongs, []);
  assert.equal(game.nextTurn().type, 'mc');
  assert.equal(game.submit('a2').correct, true);
});

test('turns are copies, and the shared functions include the new ones', () => {
  api.setMode('flash');
  api.start(api.sampleDeck());
  const turn = api.nextTurn();
  turn.card.wrongs.length = 0;
  assert.equal(api.getState().cards[0].wrongs.length, 3);
  assert.equal(api.submitSelf(turn.card.id, true).correct, true);
  assert.match(api.FLASHCARD_PROMPT, /wrong answer 1/);
  api.setMode('mc');
});
