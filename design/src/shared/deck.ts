/** `wrong` holds the card's own wrong answers for multiple choice, when the line gives any. */
export type Card = { question: string; answer: string; wrong?: string[] }

/**
 * Reads "question | answer" lines, optionally followed by wrong answers: "question | answer | wrong | wrong | wrong".
 * Blank lines are ignored; lines without a question and an answer are counted as bad.
 */
export function parseDeck(text: string) {
  const cards: Card[] = []
  let badLines = 0
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const parts = line.split('|').map((p) => p.trim())
    const [question = '', answer = '', ...rest] = parts
    if (parts.length < 2 || !question || !answer) {
      badLines++
      continue
    }
    const wrong = rest.filter(Boolean)
    cards.push(wrong.length ? { question, answer, wrong } : { question, answer })
  }
  // Every answer the game could offer: right answers plus any wrong ones written in.
  const distinctAnswers = new Set(cards.flatMap((c) => [c.answer, ...(c.wrong ?? [])]).map((a) => a.toLowerCase())).size
  return { cards, badLines, distinctAnswers }
}
