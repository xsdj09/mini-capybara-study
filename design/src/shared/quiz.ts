import type { Card } from './deck'

/** One question: the card, four answer choices, and what the goose claims (always a wrong answer). */
export type Turn = {
  card: Card
  choices: string[]
  gooseClaim: string
}

/**
 * How many cards sit in each pool. cold = pool 1 (every card starts here), warm = pool 2, hot = pool 3.
 * A right answer moves a card up one pool; a wrong one moves it down one, never below pool 1.
 */
export type Pools = { cold: number; warm: number; hot: number }

export const SAMPLE_CARDS: Card[] = [
  { question: 'Which gas do plants take in for photosynthesis?', answer: 'Carbon dioxide' },
  { question: 'Closest star to Earth?', answer: 'The Sun' },
  { question: 'How many legs does a spider have?', answer: 'Eight' },
  { question: 'What is frozen water called?', answer: 'Ice' },
  { question: 'Which planet is the red planet?', answer: 'Mars' },
  { question: 'Largest ocean on Earth?', answer: 'Pacific' },
]

const CLAIMS = [
  (a: string) => `Honk. It's ${midSentence(a)}, obviously.`,
  (a: string) => `Everyone knows it's ${midSentence(a)}.`,
  (a: string) => `Trust me. ${a}.`,
  (a: string) => `I read this once. ${a}.`,
]

/** The goose's sentence around a wrong answer; n picks the wording. */
export function claimLine(answer: string, n: number) {
  return CLAIMS[n % CLAIMS.length](answer)
}

/** "The Sun" reads as "the Sun" inside a sentence. */
function midSentence(a: string) {
  return a.replace(/^The /, 'the ')
}

/**
 * Builds turn i from the deck: the right answer plus three different ones, in a stable order.
 * `cardIndex` picks which card is asked; without it, turn i asks card i.
 */
export function makeTurn(cards: Card[], i: number, cardIndex = i % cards.length): Turn {
  const card = cards[cardIndex]
  // The card's own wrong answers come first; other cards' answers fill any gap up to three.
  const others: string[] = []
  for (const w of card.wrong ?? []) {
    if (others.length < 3 && w.toLowerCase() !== card.answer.toLowerCase() && !others.some((o) => o.toLowerCase() === w.toLowerCase())) {
      others.push(w)
    }
  }
  for (let k = 1; k < cards.length && others.length < 3; k++) {
    const a = cards[(cardIndex + k) % cards.length].answer
    if (a.toLowerCase() !== card.answer.toLowerCase() && !others.some((o) => o.toLowerCase() === a.toLowerCase())) {
      others.push(a)
    }
  }
  const choices = [card.answer, ...others]
  const shift = i % choices.length
  const ordered = [...choices.slice(shift), ...choices.slice(0, shift)]
  // The goose always claims a wrong answer, picked from the other choices on screen.
  if (others.length === 0) return { card, choices: ordered, gooseClaim: 'Honk. I forget, but trust me.' }
  const claimed = others[i % others.length]
  return { card, choices: ordered, gooseClaim: CLAIMS[i % CLAIMS.length](claimed) }
}

/**
 * Which cards the next set asks, by index. Every card still in pool 1 or 2, every card in pool 3
 * that has not been answered right there yet, and a third (rounded up) of the cards that are done,
 * a different third each set so they all come back now and then.
 * Cards missed in the last set come up twice: once in their place and once more at the end,
 * so what you get wrong is asked more often than what you get right.
 */
export function buildSet(levels: number[], done: boolean[], setNumber: number, missed: boolean[] = []): number[] {
  const open = levels.map((_, i) => i).filter((i) => !done[i])
  const finished = levels.map((_, i) => i).filter((i) => done[i])
  const take = Math.ceil(finished.length / 3)
  const start = finished.length ? ((setNumber - 1) * take) % finished.length : 0
  const review = Array.from({ length: take }, (_, k) => finished[(start + k) % finished.length])
  const main = [...open, ...review].sort((a, b) => a - b)
  const again = main.filter((i) => missed[i])
  return [...main, ...again]
}

export function countPools(levels: number[]): Pools {
  return {
    cold: levels.filter((l) => l <= 0).length,
    warm: levels.filter((l) => l === 1).length,
    hot: levels.filter((l) => l >= 2).length,
  }
}
