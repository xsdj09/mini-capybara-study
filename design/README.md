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
- PLAY → mode choice → a fresh sample game. New deck (menu or Closing) → mode choice → Your Cards.
- Quiz screens move on by themselves (0.9 s after a right answer, 1.75 s after a miss; held while the menu
  is open). The end-of-set `pools` state of the quiz frames is never used.
- The app offers only multiple choice and flashcards (`UI_MODES` in `flow.js`).
- Gift prices, points and pools come from the logic. A bought gift is worn straight away.
- Closing's Keep playing starts the same deck as a new game, so points and gifts reset.
- Art is bundled (`ART_BUNDLED` in `src/shared/art.ts`) or goes in `public/art/` and `ART_AVAILABLE`.
- Your Goose backdrops are `bg-day`, `bg-dusk` and `bg-night`; one without a loadable image is not offered.
  The choice is saved apart from the game (`src/shared/sky.js`).
- The prototype's own state machine, `pages/` and the `__mp-*` files are not part of the build.
- `../screens/` is a plain fallback version.

## If the design is exported again

A new Magic Patterns export overwrites these edits. Re-apply them afterwards:

- `index.html` (app entry, empty favicon), `vite.config.ts` (`base: './'`), `package.json` (test script,
  font packages). Prototype `index.css`: remove the Google Fonts `@import`.
- Remote images and videos: download into `src/shared/assets/` and import them. Check with
  `grep -r cdn.magicpatterns src` (only the unused prototype may mention it).
- `src/shared/art.ts`: relative `ART_BASE`, `ART_BUNDLED`, `artSrc`, `bgDusk`. `ArtImage` and `CapybaraMascot` use `artSrc`.
- `src/shared/deck.ts` and `prompt.ts`: the logic's parser and prompt. `quiz.ts`: adds `claimLine`.
- Your Cards frame: logic's parser messages, sample deck and `DECK_HELP`.
- Goose Question frame: goose bubble clamped to 4 lines; an odd last choice fills its row on wide screens.
- Flashcards frame: `rated` and `pointsEarned` props ("+N points", hidden when 0).
- Menu overlay: shows the prompt to copy by hand if the clipboard is blocked.
- Pools frame: at most 20 tiles per pool.
- Closing frame: Keep playing says points and gifts reset.
- Your Goose frame: backdrop switcher as above; Save image and Share are hidden unless handled.
