import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { SAVE_KEY, memoryStorage } from '../src/storage.js';
import { sampleDeck } from '../src/deck.js';
import * as api from '../src/index.js';
import { seeded, rightChoice, closeValley } from './helpers.js';

function setup(startAt = new Date(2026, 11, 5, 10, 0)) {
  const clock = { time: startAt };
  const storage = memoryStorage();
  const open = () => createGame({ storage, random: seeded(3), now: () => clock.time });
  return { clock, storage, open };
}

test('reload keeps progress, points, gifts and the waiting question', () => {
  const { open } = setup();
  const first = open();
  first.start(sampleDeck());
  first.submit(rightChoice(first.nextTurn()));
  const turn = first.nextTurn();
  const second = open();
  assert.deepEqual(second.getState(), first.getState());
  assert.deepEqual(second.nextTurn(), turn);
});

test('closed valley stays closed until the next local day', () => {
  const { clock, open } = setup();
  const game = open();
  game.start(sampleDeck());
  closeValley(game);
  game.buy('hat');
  game.toggleWear('hat');
  clock.time = new Date(2026, 11, 5, 23, 59, 59);
  assert.equal(open().nextTurn(), null);
  clock.time = new Date(2026, 11, 6, 0, 0, 1);
  const state = open().getState();
  assert.equal(state.valleyClosed, false);
  assert.equal(state.points, 40);
  assert.deepEqual([state.owned, state.worn], [['hat'], ['hat']]);
  assert.ok(Object.values(state.progress).every((p) => p.pool === 1 && p.highestPool === 1));
  const again = open();
  closeValley(again);
  assert.equal(again.getState().points, 120);
});

test('an unfinished sitting also resets on a new day', () => {
  const { clock, open } = setup();
  const game = open();
  game.start(sampleDeck());
  game.submit(rightChoice(game.nextTurn()));
  clock.time = new Date(2026, 11, 6, 9, 0);
  assert.equal(game.getState().progress.c1.pool, 1);
  assert.equal(game.getState().points, 10);
});

test('setting the clock back does not reopen the valley', () => {
  const { clock, open } = setup();
  const game = open();
  game.start(sampleDeck());
  closeValley(game);
  clock.time = new Date(2026, 11, 4);
  assert.equal(game.nextTurn(), null);
});

test('a valley closed just after midnight stays closed that day', () => {
  const { clock, open } = setup(new Date(2026, 11, 5, 23, 59));
  const game = open();
  game.start(sampleDeck());
  for (let i = 0; i < 7; i++) game.submit(rightChoice(game.nextTurn()));
  const turn = game.nextTurn();
  clock.time = new Date(2026, 11, 6, 0, 1);
  assert.equal(game.submit(rightChoice(turn)).valleyClosed, true);
  assert.equal(game.nextTurn(), null);
});

test('a second open copy cannot reopen a closed valley', () => {
  const { open } = setup();
  const a = open();
  a.start(sampleDeck());
  const b = open();
  b.getState();
  closeValley(a);
  assert.equal(b.nextTurn(), null);
  b.notYet('c1');
  assert.equal(a.getState().valleyClosed, true);
});

test('damaged saves start empty instead of crashing', () => {
  for (const junk of ['{', 'null', '[]', '{"version":1,"day":"x","cards":[{}]}']) {
    const { storage, open } = setup();
    storage.setItem(SAVE_KEY, junk);
    assert.deepEqual(open().getState().cards, []);
    assert.equal(open().nextTurn(), null);
  }
});

test('keeps working when saving fails', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('full'); } };
  const game = createGame({ storage });
  game.start(sampleDeck());
  game.submit(rightChoice(game.nextTurn()));
  assert.equal(game.getState().points, 10);
});

test('a rejected deck leaves the saved game alone', () => {
  const { open } = setup();
  const game = open();
  game.start(sampleDeck());
  assert.throws(() => game.start([]));
  assert.equal(open().getState().cards.length, 4);
});

test('the shared functions work', () => {
  api.start(api.sampleDeck());
  const result = api.submit(rightChoice(api.nextTurn()));
  assert.equal(result.pointsEarned, 10);
  assert.equal(api.getState().points, 10);
  assert.equal(api.notYet('c1'), true);
  assert.equal(api.toggleWear('hat'), false);
  assert.equal(api.buy('hat').ok, false);
});
