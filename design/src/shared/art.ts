/**
 * The art folder. Every picture the game shows is addressed by its exact file
 * name in /art. A file listed in ART_AVAILABLE loads from /art/<name>; any
 * other name renders as a labeled placeholder. No art file contains text —
 * every word on screen is rendered by the UI.
 */
import bgDayArt from './assets/bg-day.png'
import bgDuskArt from './assets/bg-dusk.png'
import bgTitleArt from './assets/bg-title.png'
import giftCrownArt from './assets/gift-crown.png'
import giftHatArt from './assets/gift-hat.png'
import giftNecklaceArt from './assets/gift-necklace.png'
import gooseSheepishArt from './assets/goose-sheepish.png'
import lilyPadArt from './assets/lily-pad.png'
import nightStillArt from './assets/night-still.webp'

// Relative to the page, so it works under any GitHub Pages sub-path. Put files in design/public/art/.
export const ART_BASE = `${(import.meta as any).env.BASE_URL}art/`

export const ART = {
  bgDay: 'bg-day.png',
  bgTitle: 'bg-title.png',
  bgDusk: 'bg-dusk.png',
  bgNight: 'bg-night.png',
  capybaraCalm: 'capybara-calm.png',
  deckSample: 'deck-sample.png',
  gooseConfident: 'goose-confident.png',
  gooseSheepish: 'goose-sheepish.png',
  capybaraHappy: 'capybara-happy.png',
  capybaraIdle: 'capybara-idle.mp4',
  closingLoop: 'closing-loop.mp4',
  closingStill: 'closing-still.png',
  lilyPad: 'lily-pad.png',
  giftHat: 'gift-hat.png',
  giftScarf: 'gift-scarf.png',
  giftCrown: 'gift-crown.png',
} as const

export type ArtFile = (typeof ART)[keyof typeof ART]

/** Add a file name here once its PNG is in /art. Empty: every picture shows its placeholder. */
export const ART_AVAILABLE: string[] = []

/** Art drawn on a magenta screen: the screen is keyed out wherever it is shown. */
export const ART_CHROMA: string[] = ['goose-sheepish.png', 'lily-pad.png']

/** Art bundled with the app, so nothing is requested from other sites. */
export const ART_BUNDLED: Partial<Record<string, string>> = {
  // Gifts, magenta screen already keyed out and cropped to the drawing.
  'gift-hat.png': giftHatArt,
  'gift-scarf.png': giftNecklaceArt,
  'gift-crown.png': giftCrownArt,
  'bg-day.png': bgDayArt,
  'bg-dusk.png': bgDuskArt,
  'bg-night.png': nightStillArt,
  'bg-title.png': bgTitleArt,
  'goose-sheepish.png': gooseSheepishArt,
  'lily-pad.png': lilyPadArt,
}

/** Where a picture loads from, or null when there is no image for it. */
export function artSrc(file: string): string | null {
  return ART_BUNDLED[file] ?? (ART_AVAILABLE.includes(file) ? `${ART_BASE}${file}` : null)
}
