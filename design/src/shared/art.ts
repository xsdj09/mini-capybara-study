/**
 * The art folder. Every picture the game shows is addressed by its exact file
 * name in /art. A file listed in ART_AVAILABLE loads from /art/<name>; any
 * other name renders as a labeled placeholder. No art file contains text —
 * every word on screen is rendered by the UI.
 */
// Relative to the page, so it works under any GitHub Pages sub-path. Put files in design/public/art/.
export const ART_BASE = `${(import.meta as any).env.BASE_URL}art/`

export const ART = {
  bgDay: 'bg-day.png',
  capybaraCalm: 'capybara-calm.png',
  deckSample: 'deck-sample.png',
  gooseConfident: 'goose-confident.png',
  capybaraThinking: 'capybara-thinking.png',
  gooseSheepish: 'goose-sheepish.png',
  capybaraHappy: 'capybara-happy.png',
  closingLoop: 'closing-loop.mp4',
  closingStill: 'closing-still.png',
} as const

export type ArtFile = (typeof ART)[keyof typeof ART]

/** Add a file name here once its PNG is in /art. Empty: every picture shows its placeholder. */
export const ART_AVAILABLE: string[] = []
