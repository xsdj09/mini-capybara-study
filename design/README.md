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

Run `npm ci && npm run build` in `design/` (the whole repo must be checked out, because the build
reads `../logic`) and publish `design/dist/`. Asset paths are relative, so any sub-path works.

## Wiring

- `src/app/flow.js` decides which screen shows and calls the logic.
- `src/app/App.tsx` passes props to the frames. Pass every prop: a missing one shows the frame's demo value.
- The Goose Question moves on 1.6 s after an answer. Its `pools` state is never used.
- PLAY always starts a fresh sample game, on purpose.
- Art: put files in `public/art/` and list their names in `ART_AVAILABLE` (`src/shared/art.ts`).
- `pages/`, the prototype and the `__mp-*` files are the Magic Patterns export. They are not part of the build.
- `../screens/` is a plain fallback version.
