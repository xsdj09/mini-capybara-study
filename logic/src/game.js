// Game rules. No UI code in here.
import { MIN_DISTINCT_ANSWERS, answerKey, countDistinctAnswers, missingMessage } from './deck.js';
import { SAVE_KEY, memoryStorage } from './storage.js';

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

function freshData(cards, day) {
  return { version: 1, day, cards, points: 0, owned: [], worn: [], ...freshSitting(cards) };
}

/** The local calendar day as YYYY-MM-DD (not the UTC day). */
export function localDay(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Saved text back into game data, or null if it is damaged. */
function readSave(raw) {
  try {
    const d = JSON.parse(raw);
    if (d.version !== 1 || typeof d.day !== 'string' || !Array.isArray(d.cards)) return null;
    if (d.cards.length) checkCards(d.cards);
    const cardOk = (c) => {
      const p = d.progress[c.id];
      return [p?.pool, p?.highestPool].every((n) => [1, 2, 3].includes(n)) && Number.isFinite(d.due[c.id]);
    };
    const giftList = (list) => Array.isArray(list) && list.every((id) => GIFTS.some((g) => g.id === id));
    const pendingOk =
      d.pending === null ||
      (d.cards.some((c) => c.id === d.pending.cardId) && d.pending.choices.length === 4);
    const ok =
      d.cards.every(cardOk) && Number.isFinite(d.points) && Number.isFinite(d.turnCount) &&
      giftList(d.owned) && giftList(d.worn) && typeof d.valleyClosed === 'boolean' && pendingOk;
    return ok ? d : null;
  } catch {
    return null;
  }
}

function shuffle(items, random) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createGame({ storage = memoryStorage(), random = Math.random, now = () => new Date() } = {}) {
  const today = () => localDay(now());
  let data = freshData([], today());
  let lastRaw = null;
  let saveBroken = false;

  /** Pick up what is saved, so a second tab cannot overwrite newer progress. */
  function load() {
    if (saveBroken) return;
    let raw;
    try {
      raw = storage.getItem(SAVE_KEY);
    } catch {
      return;
    }
    if (raw === lastRaw) return;
    lastRaw = raw;
    data = (raw !== null && readSave(raw)) || freshData([], today());
  }

  function save() {
    const raw = JSON.stringify(data);
    try {
      storage.setItem(SAVE_KEY, raw);
      lastRaw = raw;
    } catch {
      saveBroken = true; // Keep playing from memory.
    }
  }

  /** A later local day: pools reset and the valley opens. Points and gifts stay. */
  function newDayCheck() {
    const day = today();
    if (day <= data.day) return;
    Object.assign(data, freshSitting(data.cards), { day });
    save();
  }

  function refresh() {
    load();
    newDayCheck();
  }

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
    const clean = checkCards(cards); // Throws before anything is erased.
    load();
    data = freshData(clean, today());
    save();
    return getState();
  }

  /** The waiting turn, or a new one. null if there is no deck or the valley is closed. */
  function nextTurn() {
    refresh();
    if (data.valleyClosed) return null;
    if (!data.pending) {
      const card = pickCard();
      if (!card) return null;
      data.pending = buildTurn(card);
      data.lastCardId = card.id;
      save();
    }
    return publicTurn(data.pending);
  }

  function submit(choice) {
    // No new-day check here: a question asked before midnight can still be answered.
    load();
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
    // The valley stays shut for the rest of the day it closed on, even if the sitting began earlier.
    if (data.valleyClosed && today() > data.day) data.day = today();
    save();

    return { correct, answer: card.answer, newPool, pointsEarned, valleyClosed: data.valleyClosed };
  }

  function getState() {
    refresh();
    const { cards, progress, points, owned, worn, valleyClosed } = data;
    return structuredClone({ cards, progress, points, owned, worn, valleyClosed });
  }

  /** Flashcard "not yet". Returns false (and changes nothing) while the valley is closed. */
  function notYet(cardId) {
    refresh();
    if (data.valleyClosed || !findCard(cardId)) return false;
    data.progress[cardId].pool = 1;
    data.due[cardId] = data.turnCount + GAP[1];
    // If this card is the waiting question it simply stays waiting.
    save();
    return true;
  }

  /** Returns { ok: true } or { ok: false, reason: 'unknown' | 'owned' | 'points' }. */
  function buy(giftId) {
    refresh();
    const gift = findGift(giftId);
    if (!gift) return { ok: false, reason: 'unknown' };
    if (data.owned.includes(giftId)) return { ok: false, reason: 'owned' };
    if (data.points < gift.price) return { ok: false, reason: 'points' };
    data.points -= gift.price;
    data.owned.push(giftId);
    save();
    return { ok: true };
  }

  /** Wear or remove an owned gift. Returns false if it is not owned. */
  function toggleWear(giftId) {
    refresh();
    if (!data.owned.includes(giftId)) return false;
    data.worn = data.worn.includes(giftId) ? data.worn.filter((id) => id !== giftId) : [...data.worn, giftId];
    save();
    return true;
  }

  return { start, nextTurn, submit, getState, notYet, buy, toggleWear };
}
