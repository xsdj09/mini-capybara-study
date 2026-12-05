export type Card = { question: string; answer: string }

/** Reads "question | answer" lines. Blank lines are ignored; lines without both halves are counted as bad. */
export function parseDeck(text: string) {
  const cards: Card[] = []
  let badLines = 0
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const bar = line.indexOf('|')
    const question = bar === -1 ? '' : line.slice(0, bar).trim()
    const answer = bar === -1 ? '' : line.slice(bar + 1).trim()
    if (!question || !answer) {
      badLines++
      continue
    }
    cards.push({ question, answer })
  }
  const distinctAnswers = new Set(cards.map((c) => c.answer.toLowerCase())).size
  return { cards, badLines, distinctAnswers }
}
