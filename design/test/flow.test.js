import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../src/app/flow.js';
import { sampleDeck } from '../../logic/src/index.js';
import { setup } from './helpers.js';

const right = (flow) => flow.choose(flow.view.turn.card.answer);
const wrong = (flow) => flow.choose(flow.view.turn.gooseClaim);
/** PLAY → pick a mode → the sample deck → Start. */
const begin = (flow, mode = 'mc') => {
  flow.chooseDeck();
  flow.chooseMode(mode);
  flow.startCards(sampleDeck());
};
/** Answer a question of any type. */
const play = (flow, ok) => {
  const { turn } = flow.view;
  if (turn.type === 'flash') { flow.flip(); flow.rate(ok); }
  else (ok ? right : wrong)(flow);
};

function finish(flow) {
  begin(flow);
  for (let i = 0; i < 8; i++) {
    right(flow);
    assert.equal(flow.view.screen, 'goose'); // Closing waits for onNext.
    flow.next();
  }
}

test('PLAY asks for a mode, and starting a deck wipes saved progress', () => {
  const { api } = setup();
  const flow = createFlow(api);
  finish(flow);
  flow.chooseDeck();
  assert.deepEqual([flow.view.screen, flow.stats().points], ['mode', 80]); // Nothing erased yet.
  flow.chooseMode('flash');
  assert.equal(flow.view.screen, 'cards');
  flow.startCards(api.sampleDeck());
  assert.deepEqual([flow.view.screen, flow.view.turn.type], ['goose', 'flash']);
  assert.deepEqual([api.getState().points, api.getState().owned, api.getState().valleyClosed], [0, [], false]);
});

test('Choose mode, Your Cards, Privacy and Back', () => {
  const flow = createFlow(setup().api);
  flow.chooseDeck();
  flow.chooseMode('mc');
  flow.openPrivacy();
  assert.equal(flow.view.privacy, true);
  flow.closePrivacy();
  assert.deepEqual([flow.view.screen, flow.view.privacy], ['cards', false]);
  flow.backToMode();
  assert.equal(flow.view.screen, 'mode');
  flow.backToTitle();
  assert.equal(flow.view.screen, 'title');
});

test('typed cards start a game', () => {
  const { api } = setup();
  const flow = createFlow(api);
  flow.startCards(api.parseDeck('q|a\nr|b\ns|c\nt|d').cards);
  assert.equal(flow.view.screen, 'goose');
  assert.equal(api.getState().cards[0].question, 'q');
});

test('Goose props: pools, fromPool, pool and pointsEarned', () => {
  const flow = createFlow(setup().api);
  begin(flow);
  assert.deepEqual(flow.stats().pools, { cold: 4, warm: 0, hot: 0 });
  const id = flow.view.turn.card.id;
  right(flow);
  assert.deepEqual([flow.view.state, flow.view.fromPool, flow.view.pool, flow.view.pointsEarned], ['correct', 1, 2, 10]);
  assert.deepEqual(flow.stats().pools, { cold: 3, warm: 1, hot: 0 });
  // Back to that card: miss it, then climb again for no points.
  const goTo = () => {
    flow.next();
    for (let i = 0; flow.view.turn.card.id !== id; i++) { assert.ok(i < 20); wrong(flow); flow.next(); }
  };
  goTo();
  wrong(flow);
  assert.deepEqual([flow.view.state, flow.view.fromPool, flow.view.pool, flow.view.pointsEarned], ['wrong', 2, 1, 0]);
  goTo();
  right(flow);
  assert.deepEqual([flow.view.fromPool, flow.view.pool, flow.view.pointsEarned], [1, 2, 0]);
});

test("state is only asking, correct or wrong; double taps are ignored", () => {
  const flow = createFlow(setup().api);
  begin(flow);
  const seen = new Set();
  for (let i = 0; i < 200 && flow.view.screen === 'goose'; i++) {
    seen.add(flow.view.state);
    (i % 3 ? right : wrong)(flow);
    const first = flow.view.selected;
    flow.choose(flow.view.turn.card.answer);
    assert.equal(flow.view.selected, first);
    seen.add(flow.view.state);
    flow.next();
  }
  assert.deepEqual([...seen].sort(), ['asking', 'correct', 'wrong']);
  assert.equal(flow.view.screen, 'closing');
});

test('the menu opens and closes without disturbing the question', () => {
  const flow = createFlow(setup().api);
  begin(flow);
  const { turn } = flow.view;
  flow.openMenu();
  assert.deepEqual([flow.view.menu, flow.view.screen], [true, 'goose']);
  flow.closeMenu();
  assert.deepEqual([flow.view.menu, flow.view.turn], [false, turn]);
});

for (const mode of ['mc', 'flash']) {
  test(`${mode}: a STUDY tile on Title starts the sample deck and plays to Closing`, () => {
    const { api } = setup();
    const flow = createFlow(api);
    flow.openMenu();
    flow.pickMode(mode);
    assert.deepEqual([flow.view.screen, flow.view.menu, api.getState().mode], ['goose', false, mode]);
    for (let i = 0; i < 8; i++) {
      assert.equal(flow.view.turn.type, mode);
      play(flow, true);
      assert.equal(flow.view.state, 'correct');
      flow.next();
    }
    assert.deepEqual([flow.view.screen, flow.stats().points], ['closing', 80]);
  });
}

test('a STUDY tile in the quiz switches mode and keeps the deck, progress and card', () => {
  const { api } = setup();
  const flow = createFlow(api);
  flow.startCards(api.parseDeck('q1|a\nq2|b\nq3|c\nq4|d').cards);
  right(flow);
  flow.next();
  const id = flow.view.turn.card.id;
  flow.openMenu();
  flow.pickMode('flash');
  assert.deepEqual([flow.view.turn.type, flow.view.turn.card.id, flow.view.state], ['flash', id, 'asking']);
  assert.deepEqual([api.getState().cards[0].question, flow.stats().points], ['q1', 10]);
  flow.flip();
  flow.rate(false);
  assert.deepEqual([flow.view.state, flow.view.pool], ['wrong', 1]);
  flow.pickMode('mc'); // Chosen while feedback is showing: moves on to the next question.
  assert.deepEqual([flow.view.turn.type, flow.view.state], ['mc', 'asking']);
  assert.notEqual(flow.view.turn.card.id, id);
});

test('switching mode on the very last answer goes to Closing', () => {
  const flow = createFlow(setup().api);
  begin(flow);
  for (let i = 0; i < 7; i++) { right(flow); flow.next(); }
  right(flow);
  flow.pickMode('flash');
  assert.equal(flow.view.screen, 'closing');
});

test('true/false and mix are never offered', () => {
  for (const cut of ['tf', 'mix']) {
    // Saved on the device from an earlier build, with a question waiting.
    const { api, storage } = setup();
    api.setMode(cut);
    api.start(api.sampleDeck());
    api.nextTurn();
    const flow = createFlow(setup({ storage }).api);
    assert.equal(flow.mode(), 'mc');
    flow.pickMode(cut);
    assert.deepEqual([flow.mode(), flow.view.screen], ['mc', 'title']);
    begin(flow);
    assert.equal(flow.view.turn.type, 'mc');
    // Set behind the app's back (another tab running the old build).
    setup({ storage }).api.setMode(cut);
    right(flow);
    flow.next();
    assert.equal(flow.view.turn.type, 'mc');
  }
});

test('New Deck from the menu asks for a mode without erasing', () => {
  const flow = createFlow(setup().api);
  begin(flow);
  right(flow);
  flow.openMenu();
  flow.chooseDeck();
  assert.deepEqual([flow.view.screen, flow.view.menu, flow.stats().points], ['mode', false, 10]);
});

test('a closed valley loads on Closing; New deck and Exit erase nothing', () => {
  const { api, storage } = setup();
  finish(createFlow(api));
  const flow = createFlow(setup({ storage }).api);
  assert.equal(flow.view.screen, 'closing');
  assert.deepEqual([flow.stats().learned, flow.stats().points], [4, 80]);
  flow.chooseDeck();
  assert.equal(flow.view.screen, 'mode');
  flow.backToTitle();
  assert.equal(flow.stats().points, 80);
});

test('Keep playing restarts the same deck as a new game', () => {
  const { api } = setup();
  const flow = createFlow(api);
  flow.startCards(api.parseDeck('q1|a|x\nq2|b\nq3|c\nq4|d').cards);
  for (let i = 0; i < 8; i++) { right(flow); flow.next(); }
  assert.equal(flow.view.screen, 'closing');
  flow.keepPlaying();
  assert.deepEqual([flow.view.screen, flow.stats().points, flow.stats().pools.cold], ['goose', 0, 4]);
  assert.deepEqual([api.getState().cards[0].question, api.getState().cards[0].wrongs], ['q1', ['x']]);
});

test('Gift Pond buys at the logic prices, wears the gift, and goes back where it came from', () => {
  const { api } = setup();
  const flow = createFlow(api);
  finish(flow);
  flow.openGifts();
  flow.buy('crown');
  assert.deepEqual([api.getState().points, api.getState().owned, api.getState().worn], [0, ['crown'], ['crown']]);
  flow.buy('crown'); // Already owned: stays on.
  flow.buy('hat'); // Too dear.
  assert.deepEqual([api.getState().owned, api.getState().worn], [['crown'], ['crown']]);
  flow.openGoose();
  assert.equal(flow.view.screen, 'myGoose');
  flow.closeGoose();
  flow.leave();
  assert.equal(flow.view.screen, 'closing');
});

test('Pools from the quiz menu returns to the same question with the menu open', () => {
  const flow = createFlow(setup().api);
  begin(flow);
  const { turn } = flow.view;
  flow.openMenu();
  flow.openPools();
  assert.equal(flow.view.screen, 'pools');
  flow.leave();
  assert.deepEqual([flow.view.screen, flow.view.menu, flow.view.turn], ['goose', true, turn]);
});

test('a flashcard cannot be rated before it is flipped, and the next one starts face down', () => {
  const flow = createFlow(setup().api);
  begin(flow, 'flash');
  flow.rate(true);
  assert.equal(flow.view.state, 'asking');
  flow.flip();
  flow.rate(true);
  assert.deepEqual([flow.view.state, flow.view.pointsEarned], ['correct', 10]);
  flow.next();
  assert.equal(flow.view.flipped, false);
});

test('a question left over from yesterday is replaced', () => {
  let time = new Date(2026, 11, 5, 23, 59);
  const flow = createFlow(setup({ now: () => time }).api);
  begin(flow);
  time = new Date(2026, 11, 6, 0, 1);
  flow.stats();
  right(flow);
  assert.deepEqual([flow.view.screen, flow.view.state], ['goose', 'asking']);
});
