// Deck parsing. All text is treated as plain text.

export const MIN_DISTINCT_ANSWERS = 4;

export const SAMPLE_TEXT = [
  'Which part of a cell makes most of its ATP? | Mitochondrion | Nucleus | Ribosome | Golgi apparatus',
  'Which gas do plants take in for photosynthesis? | Carbon dioxide | Oxygen | Nitrogen | Hydrogen',
  'What is the middle value of an ordered data set called? | Median | Mean | Mode | Range',
  'What is 7 x 8? | 56 | 54 | 48 | 64',
].join('\n');

/** Shown next to the paste box. */
export const DECK_HELP =
  'One card per line: question | answer. To pick the wrong answers yourself: '
  + 'question | answer | wrong 1 | wrong 2 | wrong 3. The first answer is the right one.';

/** For the "copy our flashcard prompt" buttons. */
export const FLASHCARD_PROMPT =
  'Make 20 flashcards from my notes below. Write one card per line in either format: '
  + '"question | answer" or "question | answer | wrong answer 1 | wrong answer 2 | wrong answer 3". '
  + 'The first answer is the correct one; the others are believable wrong answers. Use the longer format when you can. '
  + 'Keep answers short, give every card a different correct answer, do not use the | character inside any text, '
  + 'and add no numbering or extra text.';

/** Two answers are "the same" if they differ only in case or spacing. */
export function answerKey(answer) {
  return answer.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Wrong answers without blanks, repeats or copies of the right answer. */
export function cleanWrongs(answer, wrongs) {
  const seen = new Set([answerKey(answer)]);
  const out = [];
  for (const raw of Array.isArray(wrongs) ? wrongs : []) {
    const wrong = typeof raw === 'string' ? raw.trim() : '';
    if (!wrong || seen.has(answerKey(wrong))) continue;
    seen.add(answerKey(wrong));
    out.push(wrong);
  }
  return out;
}

export function countDistinctAnswers(cards) {
  return new Set(cards.map((card) => answerKey(card.answer))).size;
}

export function missingMessage(missing) {
  if (missing === 0) return '';
  return `Add ${missing} more different answer${missing === 1 ? '' : 's'}.`;
}

/**
 * Parse lines of "question | answer" or "question | answer | wrong1 | wrong2 ...". Blank lines are skipped.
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
    else if (!parts[0]) reason = 'The question is empty.';
    else if (!parts[1]) reason = 'The answer is empty.';
    else if (parts.slice(2).includes('')) reason = 'A wrong answer is empty.';

    if (reason) errors.push({ line: index + 1, text: raw, reason });
    else {
      const [question, answer, ...extras] = parts;
      cards.push({ id: `c${cards.length + 1}`, question, answer, wrongs: cleanWrongs(answer, extras) });
    }
  });

  const distinctAnswers = countDistinctAnswers(cards);
  const missing = Math.max(0, MIN_DISTINCT_ANSWERS - distinctAnswers);
  return { ok: missing === 0, cards, errors, distinctAnswers, missing, message: missingMessage(missing) };
}

/** A fresh copy of the sample deck's cards. */
export function sampleDeck() {
  return parseDeck(SAMPLE_TEXT).cards;
}
