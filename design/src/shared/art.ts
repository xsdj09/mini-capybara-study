/**
 * The art folder. Every picture the game shows is addressed by its exact file
 * name in /art. A file listed in ART_AVAILABLE loads from /art/<name>; any
 * other name renders as a labeled placeholder. No art file contains text —
 * every word on screen is rendered by the UI.
 */
import giftCrownArt from './assets/gift-crown.png'
import giftHatArt from './assets/gift-hat.png'
import giftNecklaceArt from './assets/gift-necklace.png'

// Relative to the page, so it works under any GitHub Pages sub-path. Put files in design/public/art/.
export const ART_BASE = `${(import.meta as any).env.BASE_URL}art/`

export const ART = {
  bgDay: 'bg-day.png',
  bgTitle: 'bg-title.png',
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

/** Art that is already hosted: the file name maps straight to its uploaded image. */
/** Art drawn on a magenta screen: the screen is keyed out wherever it is shown. */
export const ART_CHROMA: string[] = ['goose-sheepish.png', 'lily-pad.png']

export const ART_HOSTED: Partial<Record<string, string>> = {
  // Gifts, magenta screen already keyed out and cropped to the drawing.
  'gift-hat.png': giftHatArt,
  'gift-scarf.png': giftNecklaceArt,
  'gift-crown.png': giftCrownArt,
  'bg-day.png':
    'https://cdn.magicpatterns.com/uploads/sCG7hH4HWiUf7VuDZ4c2jX/northstar_Nano_Banana_2.1_2026-12-05_19-33-27.png',
  'bg-title.png': 'https://cdn.magicpatterns.com/uploads/g6L6PFnQK7kCDmESSCa3Et/image.png',
  'goose-sheepish.png':
    'https://cdn.magicpatterns.com/uploads/a3eZDZu3DkKtqeMpKeucfw/Copy_of_northstar_Nano_Banana_2.1_2026-12-05_19-27-28.png',
  'lily-pad.png': 'https://cdn.magicpatterns.com/uploads/kiX24SszN1j8ARp73A9Qp8/lilypad.png',
  'capybara-idle.mp4':
    'https://cdn.magicpatterns.com/uploads/eJX4us8eH7VgHmjrSd48S2/northstar_Kling%204.0_2026-12-05_18-45-40.mp4',
}
