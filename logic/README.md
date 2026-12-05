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
         submitSelf, setMode, notYet, buy, toggleWear,
         GIFTS, MODES, DECK_HELP, FLASHCARD_PROMPT } from './src/index.js';
```

Progress is saved in `localStorage` and loaded automatically. **Do not call `start` on page load**:
it erases everything. Call it only when the player picks a new deck.

### parseDeck(text)

One card per line, in either format. Blank lines are skipped. Does not change the saved game.

```
question | answer
question | answer | wrong1 | wrong2 | wrong3 ...
```

```js
parseDeck('What is 7 x 8? | 56 | 54 | 48\nbad line');
// { ok: false,
//   cards:  [{ id: 'c1', question: 'What is 7 x 8?', answer: '56', wrongs: ['54', '48'] }],
//   errors: [{ line: 2, text: 'bad line', reason: 'Missing "|" between question and answer.' }],
//   distinctAnswers: 1, missing: 3, message: 'Add 3 more different answers.' }
```

`ok` is true when there are at least 4 different **correct** answers, even if some lines had errors, so
show `errors` too. Wrong answers do not count. Answers that differ only in case or spacing are the same;
wrong answers that repeat or match the right one are dropped. `DECK_HELP` and `FLASHCARD_PROMPT` are
ready-made text for the paste screen.

### start(cards)

New deck: progress, points and gifts all reset. Returns the new state.
Throws (and keeps the old game) if there are fewer than 4 different answers or a card is malformed.

```js
start(sampleDeck());
start(parseDeck(userText).cards);
```

### setMode(mode)

**Screens offer only `'mc'` and `'flash'`.** `'tf'` and `'mix'` work in the logic but are cut from the UI.

`'mc'` (default), `'tf'`, `'flash'` or `'mix'`. Saved on the device and kept across new decks and new
days. If a question is waiting, it stays on the same card in the new type. Works while the valley is
closed, without reopening it. Returns the new state; throws for any other value.

### nextTurn()

Picks a card, then the question type from the mode (`mix` picks mc, tf or flash at random).

```js
// mc:    { type: 'mc', card, choices: [2 to 4 strings], gooseClaim: 'one of the wrong choices' }
// tf:    { type: 'tf', card, statement: 'an answer', isTrue: false, gooseClaim: true }  // always !isTrue
// flash: { type: 'flash', card }
// card:  { id, question, answer, wrongs: [] }
```

If a card has its own wrong answers, mc choices are the answer plus up to 3 of them and nothing else,
so there are 2 to 4 buttons. A card with none gets 3 from other cards' answers, for 4 buttons.
The goose claims one of the wrong choices shown. A tf statement is the answer or one of those (50/50).

Returns `null` if there is no deck or the valley is closed (check `getState().valleyClosed`).
Until the turn is answered it returns the same turn, even after a reload, so it is safe to call on every render.

### submit(choice) and submitSelf(cardId, gotIt)

```js
submit(turn.choices[0]);          // mc
submit(true);                     // tf: true or false (booleans, not strings)
submitSelf(turn.card.id, true);   // flash: true counts as right, false as wrong
// all return { correct, answer, newPool, pointsEarned, valleyClosed }
```

Pool moves, points and closing are the same for every type. Both throw if no matching question is waiting
(for example after a double tap, or if another call ran the new-day reset after midnight), or if the
value is not valid for that type. Catch it and call `nextTurn()` again.

### getState()

```js
// { cards: [{ id, question, answer, wrongs }],
//   progress: { c1: { pool: 1, highestPool: 1 } },
//   points: 0, owned: [], worn: [], valleyClosed: false, mode: 'mc' }
```

It is a copy: changing it does nothing.

### notYet(cardId)

Flashcard "not yet": the card goes back to pool 1. Returns `true`, or `false` if the id is unknown or
the valley is closed. "Got it" needs no call.
This is for a flashcard list outside the quiz; to answer a flash **turn**, use `submitSelf`.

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

`createGame({ storage, random, now })` returns the same functions with injected storage,
randomness and clock. Without `storage` it keeps data in memory only.
