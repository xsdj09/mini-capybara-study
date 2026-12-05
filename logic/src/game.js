// Game rules. No UI code in here.
import { MIN_DISTINCT_ANSWERS, answerKey, countDistinctAnswers, missingMessage } from './deck.js';

export const GIFTS = Object.freeze([
  Object.freeze({ id: 'hat', price: 40 }),
  Object.freeze({ id: 'scarf', price: 40 }),
  Object.freeze({ id: 'crown', price: 80 }),
]);

export const TOP_POOL = 3;
export const POINTS_PER_NEW_POOL = 10;
/** How many turns until an answered card is due again, by its new pool. */
const GAP = { 1: 2, 2: 6, 3: 0 };

function checkCards(cards) {
  if (!Array.isArray(cards)) throw new TypeError('start(cards) needs an array of cards.');
  const seen = new Set();
  const clean = cards.map((card, index) => {
    const question = typeof card?.question === 'string' ? card.question.trim() : '';
    const answer = typeof card?.answer === 'string' ? card.answer.trim() : '';
    if (!question || !answer) throw new TypeError(`Card ${index + 1} needs a question and an answer.`);
    const id = String(card.id ?? `c${index + 1}`);
    if (id === '__proto__' || seen.has(id)) throw new TypeError(`Card id "${id}" is repeated or not allowed.`);
    seen.add(id);
    return { id, question, answer };
  });
  const missing = Math.max(0, MIN_DISTINCT_ANSWERS - countDistinctAnswers(clean));
  if (missing) throw new RangeError(missingMessage(missing));
  return clean;
}

function freshSitting(cards) {
  return {
    progress: Object.fromEntries(cards.map((c) => [c.id, { pool: 1, highestPool: 1 }])),
    // New cards are due one turn apart, so missed cards can slot in between them.
    due: Object.fromEntries(cards.map((c, i) => [c.id, i])),
    turnCount: 0,
    lastCardId: null,
    pending: null,
    valleyClosed: false,
  };
}

function freshData(cards) {
  return { cards, points: 0, owned: [], worn: [], ...freshSitting(cards) };
}

function shuffle(items, random) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createGame({ random = Math.random } = {}) {
  let data = freshData([]);

  const findCard = (id) => data.cards.find((c) => c.id === id);
  const findGift = (id) => GIFTS.find((g) => g.id === id);

  function pickCard() {
    let eligible = data.cards.filter((c) => data.progress[c.id].pool < TOP_POOL);
    if (eligible.length > 1) eligible = eligible.filter((c) => c.id !== data.lastCardId);
    // Earliest due first; ties keep deck order.
    return eligible.reduce((best, c) => (!best || data.due[c.id] < data.due[best.id] ? c : best), null);
  }

  function buildTurn(card) {
    const others = new Map();
    for (const c of data.cards) {
      const key = answerKey(c.answer);
      if (key !== answerKey(card.answer) && !others.has(key)) others.set(key, c.answer);
    }
    const wrong = shuffle([...others.values()], random).slice(0, 3);
    return {
      cardId: card.id,
      choices: shuffle([card.answer, ...wrong], random),
      gooseClaim: wrong[Math.floor(random() * wrong.length)],
    };
  }

  const publicTurn = (pending) => ({
    card: { ...findCard(pending.cardId) },
    choices: pending.choices.slice(),
    gooseClaim: pending.gooseClaim,
  });

  function start(cards) {
    data = freshData(checkCards(cards));
    return getState();
  }

  /** The waiting turn, or a new one. null if there is no deck or the valley is closed. */
  function nextTurn() {
    if (data.valleyClosed) return null;
    if (!data.pending) {
      const card = pickCard();
      if (!card) return null;
      data.pending = buildTurn(card);
      data.lastCardId = card.id;
    }
    return publicTurn(data.pending);
  }

  function submit(choice) {
    const pending = data.pending;
    if (!pending) throw new Error('No question is waiting. Call nextTurn() first.');
    if (!pending.choices.includes(choice)) throw new RangeError('That is not one of the four choices.');

    const card = findCard(pending.cardId);
    const progress = data.progress[card.id];
    const correct = choice === card.answer;
    const newPool = correct ? Math.min(progress.pool + 1, TOP_POOL) : 1;
    const pointsEarned = newPool > progress.highestPool ? POINTS_PER_NEW_POOL : 0;

    progress.pool = newPool;
    progress.highestPool = Math.max(progress.highestPool, newPool);
    data.points += pointsEarned;
    data.turnCount += 1;
    data.due[card.id] = data.turnCount + GAP[newPool];
    data.pending = null;
    data.valleyClosed = data.cards.every((c) => data.progress[c.id].pool === TOP_POOL);

    return { correct, answer: card.answer, newPool, pointsEarned, valleyClosed: data.valleyClosed };
  }

  function getState() {
    const { cards, progress, points, owned, worn, valleyClosed } = data;
    return structuredClone({ cards, progress, points, owned, worn, valleyClosed });
  }

  /** Flashcard "not yet". Returns false (and changes nothing) while the valley is closed. */
  function notYet(cardId) {
    if (data.valleyClosed || !findCard(cardId)) return false;
    data.progress[cardId].pool = 1;
    data.due[cardId] = data.turnCount + GAP[1];
    // If this card is the waiting question it simply stays waiting.
    return true;
  }

  /** Returns { ok: true } or { ok: false, reason: 'unknown' | 'owned' | 'points' }. */
  function buy(giftId) {
    const gift = findGift(giftId);
    if (!gift) return { ok: false, reason: 'unknown' };
    if (data.owned.includes(giftId)) return { ok: false, reason: 'owned' };
    if (data.points < gift.price) return { ok: false, reason: 'points' };
    data.points -= gift.price;
    data.owned.push(giftId);
    return { ok: true };
  }

  /** Wear or remove an owned gift. Returns false if it is not owned. */
  function toggleWear(giftId) {
    if (!data.owned.includes(giftId)) return false;
    data.worn = data.worn.includes(giftId) ? data.worn.filter((id) => id !== giftId) : [...data.worn, giftId];
    return true;
  }

  return { start, nextTurn, submit, getState, notYet, buy, toggleWear };
}
