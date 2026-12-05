// Game rules. No UI code in here.
import { MIN_DISTINCT_ANSWERS, answerKey, cleanWrongs, countDistinctAnswers, missingMessage } from './deck.js';
import { SAVE_KEY, memoryStorage } from './storage.js';

export const GIFTS = Object.freeze([
  Object.freeze({ id: 'hat', price: 40 }),
  Object.freeze({ id: 'scarf', price: 40 }),
  Object.freeze({ id: 'crown', price: 80 }),
]);

export const MODES = Object.freeze(['mc', 'tf', 'flash', 'mix']);
const TURN_TYPES = ['mc', 'tf', 'flash'];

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
    return { id, question, answer, wrongs: cleanWrongs(answer, card.wrongs) };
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

function freshData(cards, day, mode = 'mc') {
  // The mode is a setting, not progress: it is kept across new decks and new days.
  return { version: 1, day, mode, cards, points: 0, owned: [], worn: [], ...freshSitting(cards) };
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
    // Saves from before wrong answers and modes existed get the defaults.
    if (d.cards.length) d.cards = checkCards(d.cards);
    d.mode ??= 'mc';
    if (d.pending) d.pending.type ??= 'mc';
    const cardOk = (c) => {
      const p = d.progress[c.id];
      return [p?.pool, p?.highestPool].every((n) => [1, 2, 3].includes(n)) && Number.isFinite(d.due[c.id]);
    };
    const giftList = (list) => Array.isArray(list) && list.every((id) => GIFTS.some((g) => g.id === id));
    const turnOk = {
      mc: (p) => p.choices.length === 4,
      tf: (p) => typeof p.statement === 'string' && typeof p.isTrue === 'boolean',
      flash: () => true,
    };
    const pendingOk =
      d.pending === null ||
      (d.cards.some((c) => c.id === d.pending.cardId) && turnOk[d.pending.type](d.pending));
    const ok =
      MODES.includes(d.mode) && d.cards.every(cardOk) && Number.isFinite(d.points) && Number.isFinite(d.turnCount) &&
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

  const pickOne = (items) => items[Math.floor(random() * items.length)];

  /** Three wrong answers: the card's own first, topped up from other cards' answers. */
  function wrongAnswers(card) {
    const own = shuffle(card.wrongs, random).slice(0, 3);
    const used = new Set([card.answer, ...own].map(answerKey));
    const others = new Map();
    for (const c of data.cards) {
      const key = answerKey(c.answer);
      if (!used.has(key) && !others.has(key)) others.set(key, c.answer);
    }
    const all = [...own, ...shuffle([...others.values()], random).slice(0, 3 - own.length)];
    return { all, preferred: own.length ? own : all };
  }

  function buildTurn(card) {
    const type = data.mode === 'mix' ? pickOne(TURN_TYPES) : data.mode;
    const turn = { cardId: card.id, type };
    if (type === 'flash') return turn;
    const { all, preferred } = wrongAnswers(card);
    if (type === 'tf') {
      const isTrue = random() < 0.5;
      return { ...turn, statement: isTrue ? card.answer : pickOne(preferred), isTrue, gooseClaim: !isTrue };
    }
    return { ...turn, choices: shuffle([card.answer, ...all], random), gooseClaim: pickOne(preferred) };
  }

  function publicTurn(pending) {
    const { cardId, ...turn } = pending;
    return structuredClone({ ...turn, card: findCard(cardId) });
  }

  function start(cards) {
    const clean = checkCards(cards); // Throws before anything is erased.
    load();
    data = freshData(clean, today(), data.mode);
    save();
    return getState();
  }

  /**
   * Choose 'mc', 'tf', 'flash' or 'mix'. A waiting question stays on the same card in the new type.
   * Allowed while the valley is closed; it does not reopen it. Returns the new state.
   */
  function setMode(mode) {
    if (!MODES.includes(mode)) throw new RangeError(`Mode must be one of: ${MODES.join(', ')}.`);
    refresh();
    if (mode !== data.mode) {
      data.mode = mode;
      if (data.pending) data.pending = buildTurn(findCard(data.pending.cardId));
      save();
    }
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

  /** The waiting question. No new-day check: one asked before midnight can still be answered. */
  function waiting() {
    load();
    if (!data.pending) throw new Error('No question is waiting. Call nextTurn() first.');
    return data.pending;
  }

  /** Answer a multiple choice turn with one of its choices, or a true/false turn with true or false. */
  function submit(choice) {
    const pending = waiting();
    if (pending.type === 'flash') throw new Error('This is a flashcard. Use submitSelf(cardId, gotIt).');
    if (pending.type === 'tf') {
      if (typeof choice !== 'boolean') throw new RangeError('Answer true or false.');
      return grade(choice === pending.isTrue);
    }
    if (!pending.choices.includes(choice)) throw new RangeError('That is not one of the four choices.');
    return grade(choice === findCard(pending.cardId).answer);
  }

  /** Answer a flashcard turn: the player says whether they got it. */
  function submitSelf(cardId, gotIt) {
    const pending = waiting();
    if (pending.type !== 'flash' || pending.cardId !== cardId) throw new Error('That flashcard is not waiting.');
    if (typeof gotIt !== 'boolean') throw new RangeError('gotIt must be true or false.');
    return grade(gotIt);
  }

  /** Pool moves, points and closing: the same for every question type. */
  function grade(correct) {
    const card = findCard(data.pending.cardId);
    const progress = data.progress[card.id];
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
    const { cards, progress, points, owned, worn, valleyClosed, mode } = data;
    return structuredClone({ cards, progress, points, owned, worn, valleyClosed, mode });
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

  return { start, nextTurn, submit, submitSelf, setMode, getState, notYet, buy, toggleWear };
}
