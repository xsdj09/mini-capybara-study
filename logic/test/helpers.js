/** Repeatable pseudo-random numbers for tests. */
export function seeded(seed = 1) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function rightChoice(turn) {
  return turn.card.answer;
}

export function wrongChoice(turn) {
  return turn.choices.find((c) => c !== turn.card.answer);
}

/** Answer correctly until the valley closes. */
export function closeValley(game) {
  let turn;
  while ((turn = game.nextTurn())) game.submit(rightChoice(turn));
}
