import { createGame, parseDeck, sampleDeck } from '../../logic/src/index.js';
import { memoryStorage } from '../../logic/src/storage.js';

export function setup({ storage = memoryStorage(), now } = {}) {
  return { api: { ...createGame({ storage, now }), parseDeck, sampleDeck }, storage };
}
