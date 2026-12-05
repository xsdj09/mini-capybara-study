// One parser for the whole app: the game logic's.
// @ts-ignore: plain JavaScript module
import { parseDeck as parseLines } from '../../../logic/src/deck.js'

export type Card = { id?: string; question: string; answer: string; wrongs?: string[]; wrong?: string[] }

type Parsed = {
  ok: boolean
  cards: Card[]
  errors: { line: number; reason: string }[]
  distinctAnswers: number
  message: string
}

/** Reads "question | answer | wrong..." lines. Blank lines are ignored; message says what is missing. */
export function parseDeck(text: string) {
  const parsed: Parsed = parseLines(text)
  return { ...parsed, badLines: parsed.errors.length }
}
