# Mini Capybara Study: logic

Plain JavaScript (ES modules), no dependencies, no UI. Needs Node 20 or newer for tests.

```sh
npm test        # run the tests
npm run serve   # bare test page at http://localhost:8123
```

## Using it

Import from `src/index.js` (copy the whole `src/` folder when connecting the screens).

```js
import { parseDeck, sampleDeck, start, nextTurn, submit, getState,
         notYet, buy, toggleWear, GIFTS } from './src/index.js';
```

Progress is saved in `localStorage` and loaded automatically. **Do not call `start` on page load**:
it erases everything. Call it only when the player picks a new deck.

### parseDeck(text)

Lines of `question | answer`. Blank lines are skipped. Does not change the saved game.

```js
parseDeck('What is 7 x 8? | 56\nbad line');
// { ok: false,
//   cards:  [{ id: 'c1', question: 'What is 7 x 8?', answer: '56' }],
//   errors: [{ line: 2, text: 'bad line', reason: 'Missing "|" between question and answer.' }],
//   distinctAnswers: 1, missing: 3, message: 'Add 3 more different answers.' }
```

`ok` is true when there are at least 4 different answers, even if some lines had errors, so show `errors`
too. Answers that differ only in case or spacing count as the same.

### start(cards)

New deck: progress, points and gifts all reset. Returns the new state.
Throws (and keeps the old game) if there are fewer than 4 different answers or a card is malformed.

```js
start(sampleDeck());
start(parseDeck(userText).cards);
```

### nextTurn()

```js
const turn = nextTurn();
// { card: { id, question, answer }, choices: [4 strings], gooseClaim: 'one of the wrong choices' }
```

Returns `null` if there is no deck or the valley is closed (check `getState().valleyClosed`).
Until you call `submit`, it returns the same turn, even after a reload, so it is safe to call on every render.

### submit(choice)

Pass one of the strings in `turn.choices`.

```js
submit(turn.choices[0]);
// { correct: false, answer: '56', newPool: 1, pointsEarned: 0, valleyClosed: false }
```

Throws if no turn is waiting (for example after a double tap, or if another call ran the new-day reset
after midnight) or the string is not one of the choices. Catch it and call `nextTurn()` again.

### getState()

```js
// { cards: [{ id, question, answer }],
//   progress: { c1: { pool: 1, highestPool: 1 } },
//   points: 0, owned: [], worn: [], valleyClosed: false }
```

It is a copy: changing it does nothing.

### notYet(cardId)

Flashcard "not yet": the card goes back to pool 1. Returns `true`, or `false` if the id is unknown or
the valley is closed. "Got it" needs no call.

### buy(giftId) and toggleWear(giftId)

Gifts (`GIFTS`): `hat` 40, `scarf` 40, `crown` 80.

```js
buy('hat');        // { ok: true }  or  { ok: false, reason: 'points' | 'owned' | 'unknown' }
toggleWear('hat'); // true; false if not owned. Call again to remove.
```

Both work while the valley is closed. Any combination of owned gifts can be worn together.

## Rules as built

- Cards start in pool 1. Right moves up one; wrong returns to pool 1. Pool 3 cards are no longer asked.
- Scheduling: new cards come in deck order. An answered pool 1 card is due again after about 2 turns,
  a pool 2 card after about 6. No immediate repeat unless it is the only card below pool 3.
- 10 points the first time a card reaches pool 2, and 10 the first time it reaches pool 3.
- When every card is in pool 3 the valley closes.
- **New local day** (closed or not): all pools and "highest pool" reset, so points can be earned again.
  Points and gifts stay. A question already on screen at midnight can still be answered.
- Typed text is returned unchanged. **Screens must render it as text** (React `{value}` or
  `textContent`), never `innerHTML` or `dangerouslySetInnerHTML`.

## Separate instances (tests)

`createGame({ storage, random, now })` returns the same seven functions with injected storage,
randomness and clock. Without `storage` it keeps data in memory only.
