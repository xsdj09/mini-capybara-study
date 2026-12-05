# Mini Capybara Study: screens

Plain stand-in screens wired to `../logic`. No dependencies. Art is shown as labeled placeholders.

```sh
npm test        # flow tests
npm run serve   # http://localhost:8124/screens/
```

To deploy, host the repo root (or at least `screens/` and `logic/src/` side by side) and open `/screens/`.

## Swapping in the designed screens

`flow.js` decides which screen shows and calls the logic. Each file in `views/` only draws its props,
so a designed screen replaces a view and receives the same ones:

| Screen | Props |
|---|---|
| Title | `onPlay`, `onUseOwn` |
| Your Cards | `text`, `message`, `parseDeck`, `onChange(text)`, `onStart(text)`, `onBack` |
| Goose Question | `turn`, `state` (`asking`, `correct`, `wrong`), `selected`, `pool`, `pointsEarned`, `pools` (`{ cold, warm, hot }`), `points`, `onChoose(choice)`, `onNext` |
| Closing | `cardsLearned`, `points`, `onNewDeck` |

Render all card text as text, never as HTML.

## Known behaviour

- Reloading mid-sitting opens Title. PLAY starts the sample deck fresh, which erases saved progress.
- There are no gift or flashcard screens yet.
