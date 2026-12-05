// Deck parsing. All text is treated as plain text.

export const MIN_DISTINCT_ANSWERS = 4;

export const SAMPLE_TEXT = [
  'Which part of a cell makes most of its ATP? | Mitochondrion',
  'Which gas do plants take in for photosynthesis? | Carbon dioxide',
  'What is the middle value of an ordered data set called? | Median',
  'What is 7 x 8? | 56',
].join('\n');

/** Two answers are "the same" if they differ only in case or spacing. */
export function answerKey(answer) {
  return answer.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function countDistinctAnswers(cards) {
  return new Set(cards.map((card) => answerKey(card.answer))).size;
}

export function missingMessage(missing) {
  if (missing === 0) return '';
  return `Add ${missing} more different answer${missing === 1 ? '' : 's'}.`;
}

/**
 * Parse lines of "question | answer". Blank lines are skipped.
 * Returns { ok, cards, errors, distinctAnswers, missing, message }.
 */
export function parseDeck(text) {
  const cards = [];
  const errors = [];
  String(text ?? '').split(/\r\n|\r|\n/).forEach((raw, index) => {
    if (raw.trim() === '') return;
    const parts = raw.split('|').map((part) => part.trim());
    let reason = '';
    if (parts.length < 2) reason = 'Missing "|" between question and answer.';
    else if (parts.length > 2) reason = 'Use only one "|" on a line.';
    else if (!parts[0]) reason = 'The question is empty.';
    else if (!parts[1]) reason = 'The answer is empty.';

    if (reason) errors.push({ line: index + 1, text: raw, reason });
    else cards.push({ id: `c${cards.length + 1}`, question: parts[0], answer: parts[1] });
  });

  const distinctAnswers = countDistinctAnswers(cards);
  const missing = Math.max(0, MIN_DISTINCT_ANSWERS - distinctAnswers);
  return { ok: missing === 0, cards, errors, distinctAnswers, missing, message: missingMessage(missing) };
}

/** A fresh copy of the sample deck's cards. */
export function sampleDeck() {
  return parseDeck(SAMPLE_TEXT).cards;
}
