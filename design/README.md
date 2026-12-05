# Mini Capybara Study: the app

The Magic Patterns screens wired to `../logic`.

```sh
npm install
npm run dev       # http://localhost:5173
npm test          # flow tests
npm run build     # writes dist/
npm run preview   # serve the build
```

## Deploying to GitHub Pages

`.github/workflows/pages.yml` tests, builds and publishes on every push to `main`. Once, someone with
admin access must set the repo's **Settings → Pages → Source** to **GitHub Actions**.

## Wiring

- `src/app/flow.js` decides which screen shows and calls the logic.
- `src/app/App.tsx` passes props to the frames. Pass every prop: a missing one shows the frame's demo value.
- The Goose Question moves on 1.6 s after an answer (held while the menu is open). Its `pools` state is never used.
- The app offers only multiple choice and flashcards (`UI_MODES` in `flow.js`). The logic also has `tf`
  and `mix`; the screens must not offer them, even if the designed menu includes their tiles.
- `src/app/Menu.tsx` and `src/app/StandInQuestion.tsx` (flashcards) are stand-ins until
  the designed versions are exported. The Title screen's ☰ button is added by `App.tsx`.
- PLAY always starts a fresh sample game, on purpose.
- Art: put files in `public/art/` and list their names in `ART_AVAILABLE` (`src/shared/art.ts`).
- `pages/`, the prototype and the `__mp-*` files are the Magic Patterns export. They are not part of the build.
- `../screens/` is a plain fallback version.

## If the design is exported again

A new Magic Patterns export would overwrite these edits. Re-apply them afterwards:

- `src/shared/deck.ts`: uses the logic's parser.
- `src/shared/art.ts`: relative `ART_BASE`.
- `src/shared/quiz.ts`: adds `claimLine`.
- Your Cards frame: logic's parser messages, sample deck, `DECK_HELP` and `FLASHCARD_PROMPT`.
- Goose Question frame: long goose claims are clamped; answer buttons have vertical padding; with 3
  choices the last button fills its row on wide screens. Choices can number 2 to 4.
- Closing frame: Gift pond is hidden unless `onGiftPond` is passed.
- `index.html`, `vite.config.ts`, `package.json`: app entry, `base: './'`, test script, bundled font packages.
- Prototype `index.css`: remove the Google Fonts `@import` (fonts are bundled in `src/app/main.tsx`).
