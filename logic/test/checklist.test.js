// One test per case on the acceptance checklist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { parseDeck, sampleDeck } from '../src/deck.js';
import { SAVE_KEY, memoryStorage } from '../src/storage.js';
import { seeded, rightChoice, wrongChoice, closeValley } from './helpers.js';

const newGame = (options = {}) => {
  const game = createGame({ random: seeded(5), ...options });
  game.start(sampleDeck());
  return game;
};

/** Play a whole sitting with random right and wrong answers, checking each turn. */
function randomRuns(check, runs = 300) {
  for (let seed = 1; seed <= runs; seed++) {
    const game = createGame({ random: seeded(seed * 31) });
    game.start(sampleDeck());
    const coin = seeded(seed * 97 + 11);
    const history = [];
    let turn;
    while ((turn = game.nextTurn())) {
      assert.ok(history.length < 1000, 'sitting never ended');
      const before = game.getState();
      const result = game.submit(coin() < 0.65 ? rightChoice(turn) : wrongChoice(turn));
      const step = { turn, before, result, after: game.getState() };
      check(step, history);
      history.push(step);
    }
    assert.equal(game.getState().valleyClosed, true);
  }
}

/** Answer until the wanted card comes up, then answer it. Other cards are answered wrong. */
function answerCard(game, id, right) {
  for (let i = 0; i < 100; i++) {
    const turn = game.nextTurn();
    if (turn.card.id === id) return game.submit(right ? rightChoice(turn) : wrongChoice(turn));
    game.submit(wrongChoice(turn));
  }
  throw new Error(`card ${id} never came up`);
}

test('1. parsing', () => {
  const r = parseDeck('\n\n   q   |   a   \n   \n\t\nq2|b\n  q3 |c\nq4| d  \n\n');
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.cards.map((c) => [c.question, c.answer]), [['q', 'a'], ['q2', 'b'], ['q3', 'c'], ['q4', 'd']]);
  for (const [text, missing] of [['', 4], ['q|a', 3], ['q|a\nr|b', 2], ['q|a\nr|b\ns|c\nt|c', 1]]) {
    const short = parseDeck(text);
    assert.equal(short.ok, false);
    assert.equal(short.missing, missing);
    assert.match(short.message, new RegExp(`Add ${missing} more different answer`));
    assert.throws(() => createGame().start(short.cards), new RegExp(`Add ${missing} more`));
  }
});

test('2. sample deck: every turn has 4 unique choices including the right answer', () => {
  const answers = sampleDeck().map((c) => c.answer).sort();
  randomRuns(({ turn }) => {
    assert.equal(turn.choices.length, 4);
    assert.equal(new Set(turn.choices).size, 4);
    assert.ok(turn.choices.includes(turn.card.answer));
    assert.deepEqual([...turn.choices].sort(), answers);
  });
});

test('3. gooseClaim is always a wrong choice', () => {
  randomRuns(({ turn }) => {
    assert.ok(turn.choices.includes(turn.gooseClaim));
    assert.notEqual(turn.gooseClaim, turn.card.answer);
  });
});

test('4. right moves up one, wrong goes to pool 1, never above 3', () => {
  randomRuns(({ turn, before, result, after }) => {
    const id = turn.card.id;
    const expected = result.correct ? before.progress[id].pool + 1 : 1;
    assert.equal(result.newPool, expected);
    assert.equal(after.progress[id].pool, expected);
    assert.ok(Object.values(after.progress).every((p) => p.pool >= 1 && p.pool <= 3));
  });
});

test('5. no immediate repeat unless it is the only card below pool 3', () => {
  let forcedRepeats = 0;
  randomRuns(({ turn, before }, history) => {
    if (history.at(-1)?.turn.card.id !== turn.card.id) return;
    const below = Object.entries(before.progress).filter(([, p]) => p.pool < 3);
    assert.deepEqual(below.map(([id]) => id), [turn.card.id]);
    forcedRepeats++;
  });
  assert.ok(forcedRepeats > 0, 'the exception was never exercised');
});

test('6. points: +10 at first pool 2 and first pool 3, nothing on repeats', () => {
  const game = newGame();
  const earned = [true, true].map((right) => answerCard(game, 'c1', right).pointsEarned);
  assert.deepEqual(earned, [10, 10]);
  game.notYet('c1'); // drop from pool 3 back to 1
  assert.deepEqual([true, true].map((right) => answerCard(game, 'c1', right).pointsEarned), [0, 0]);

  const other = newGame();
  const path = [true, false, true, false, true, true].map((r) => answerCard(other, 'c2', r).pointsEarned);
  assert.deepEqual(path, [10, 0, 0, 0, 0, 10]);

  randomRuns(({ turn, before, result, after }) => {
    const was = before.progress[turn.card.id].highestPool;
    assert.equal(result.pointsEarned, result.newPool > was ? 10 : 0);
    assert.equal(after.points, before.points + result.pointsEarned);
  });
});

test('7. valley closes exactly when all cards reach pool 3; quiz is then shut', () => {
  randomRuns(({ result, after }) => {
    const all = Object.values(after.progress).every((p) => p.pool === 3);
    assert.equal(result.valleyClosed, all);
    assert.equal(after.valleyClosed, all);
  });
  const game = newGame();
  closeValley(game);
  const state = game.getState();
  assert.equal(game.nextTurn(), null);
  for (const choice of sampleDeck().map((c) => c.answer)) assert.throws(() => game.submit(choice));
  assert.deepEqual(game.getState(), state);
});

test('8. while closed, buy and toggleWear work', () => {
  const game = newGame();
  closeValley(game);
  assert.deepEqual(game.buy('hat'), { ok: true });
  game.toggleWear('hat');
  assert.deepEqual(game.getState().worn, ['hat']);
  game.toggleWear('hat');
  assert.deepEqual(game.getState().worn, []);
  assert.equal(game.getState().valleyClosed, true);
  assert.equal(game.nextTurn(), null);
});

test('9. notYet sends a card to pool 1; "got it" makes no call', () => {
  for (const climbs of [0, 1, 2]) {
    const game = newGame();
    for (let i = 0; i < climbs; i++) answerCard(game, 'c1', true);
    const before = game.getState();
    assert.equal(game.notYet('c1'), true);
    const after = game.getState();
    assert.equal(after.progress.c1.pool, 1);
    assert.deepEqual(after, { ...before, progress: { ...before.progress, c1: { ...before.progress.c1, pool: 1 } } });
  }
  // The test page's "Got it" button only hides the answer.
  const page = readFileSync(new URL('../page.js', import.meta.url), 'utf8');
  assert.match(page, /el\('button', 'Got it', \(\) => \{ answer\.textContent = ''; \}\)/);
});

test('10. buying and wearing', () => {
  const game = newGame();
  assert.deepEqual(game.buy('hat'), { ok: false, reason: 'points' });
  assert.deepEqual([game.getState().points, game.getState().owned], [0, []]);
  assert.equal(game.toggleWear('hat'), false);
  assert.deepEqual(game.getState().worn, []);

  closeValley(game); // 80 points
  assert.deepEqual(game.buy('hat'), { ok: true });
  assert.equal(game.getState().points, 40);
  assert.deepEqual(game.buy('hat'), { ok: false, reason: 'owned' });
  assert.deepEqual(game.buy('crown'), { ok: false, reason: 'points' });
  assert.deepEqual(game.buy('scarf'), { ok: true });
  assert.equal(game.getState().points, 0);
  assert.deepEqual(game.getState().owned, ['hat', 'scarf']);
  assert.equal(game.toggleWear('crown'), false);
  assert.equal(game.toggleWear('scarf'), true);

  const rich = newGame();
  closeValley(rich);
  assert.deepEqual(rich.buy('crown'), { ok: true });
  assert.equal(rich.getState().points, 0);
});

test('11. a new deck, including the sample, resets everything', () => {
  const custom = parseDeck('a|1\nb|2\nc|3\nd|4').cards;
  for (const next of [sampleDeck(), custom]) {
    const game = newGame();
    closeValley(game);
    game.buy('crown');
    game.toggleWear('crown');
    const state = game.start(next);
    assert.deepEqual(state, {
      cards: next,
      progress: Object.fromEntries(next.map((c) => [c.id, { pool: 1, highestPool: 1 }])),
      points: 0,
      owned: [],
      worn: [],
      valleyClosed: false,
    });
    assert.ok(game.nextTurn());
  }
});

test('12. next local day: pools reset and quiz reopens; points and gifts stay', () => {
  let time = new Date(2026, 11, 31, 20, 0);
  const game = newGame({ now: () => time });
  closeValley(game);
  game.buy('hat');
  game.toggleWear('hat');
  time = new Date(2027, 0, 1, 0, 0, 0); // across a year boundary
  assert.ok(game.nextTurn());
  const state = game.getState();
  assert.equal(state.valleyClosed, false);
  assert.ok(Object.values(state.progress).every((p) => p.pool === 1));
  assert.deepEqual([state.points, state.owned, state.worn], [40, ['hat'], ['hat']]);
});

test('13. state survives a reload', () => {
  const storage = memoryStorage();
  const game = newGame({ storage });
  answerCard(game, 'c1', true);
  const midway = game.getState();
  assert.deepEqual(createGame({ storage }).getState(), midway);
  closeValley(game);
  game.buy('hat');
  game.toggleWear('hat');
  const reloaded = createGame({ storage });
  assert.deepEqual(reloaded.getState(), game.getState());
  assert.equal(reloaded.nextTurn(), null);
});

test('14. typed HTML is stored as plain text', () => {
  const nasty = ['<script>alert(1)</script>', '<img src=x onerror=alert(2)>', '<b>bold</b> &amp;', '"\'`${x}'];
  const parsed = parseDeck(nasty.map((n) => `${n} | ${n}`).join('\n'));
  const storage = memoryStorage();
  createGame({ storage }).start(parsed.cards);
  const game = createGame({ storage });
  assert.deepEqual(game.getState().cards.map((c) => [c.question, c.answer]), nasty.map((n) => [n, n]));
  const turn = game.nextTurn();
  assert.deepEqual([...turn.choices].sort(), [...nasty].sort());
  assert.ok(storage.getItem(SAVE_KEY).includes('<script>alert(1)</script>'));

  const sources = ['../page.js', ...readdirSync(new URL('../src/', import.meta.url)).map((f) => `../src/${f}`)];
  for (const file of sources) {
    const code = readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new Function/, file);
  }
});

test('15. sample deck answered correctly closes in 8 answers', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const game = createGame({ random: seeded(seed) });
    game.start(sampleDeck());
    for (let answer = 1; answer <= 8; answer++) {
      const result = game.submit(rightChoice(game.nextTurn()));
      assert.equal(result.valleyClosed, answer === 8, `answer ${answer}`);
    }
    assert.equal(game.nextTurn(), null);
    assert.equal(game.getState().points, 80);
  }
});
