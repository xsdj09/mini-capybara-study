// The one import the screens need. This default game saves on the device.
import { createGame } from './game.js';
import { deviceStorage } from './storage.js';

export { parseDeck, sampleDeck, SAMPLE_TEXT, MIN_DISTINCT_ANSWERS, DECK_HELP, FLASHCARD_PROMPT } from './deck.js';
export { createGame, GIFTS, MODES, TOP_POOL, POINTS_PER_NEW_POOL } from './game.js';

let game;
const shared = () => (game ??= createGame({ storage: deviceStorage() }));

export const start = (cards) => shared().start(cards);
export const nextTurn = () => shared().nextTurn();
export const submit = (choice) => shared().submit(choice);
export const submitSelf = (cardId, gotIt) => shared().submitSelf(cardId, gotIt);
export const setMode = (mode) => shared().setMode(mode);
export const getState = () => shared().getState();
export const notYet = (cardId) => shared().notYet(cardId);
export const buy = (giftId) => shared().buy(giftId);
export const toggleWear = (giftId) => shared().toggleWear(giftId);
