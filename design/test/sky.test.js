import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSky, pickSky, saveSky, SKY_KEY } from '../src/shared/sky.js';

const memory = () => {
  const items = new Map();
  return { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v), items };
};

test('the chosen backdrop is remembered under its own key', () => {
  const storage = memory();
  assert.equal(loadSky(storage), null);
  saveSky('dusk', storage);
  assert.equal(loadSky(storage), 'dusk');
  assert.deepEqual([...storage.items.keys()], [SKY_KEY]);
});

test('blocked storage does not throw', () => {
  const blocked = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.doesNotThrow(() => saveSky('day', blocked));
  assert.equal(loadSky(blocked), null);
});

test('only offered backdrops are shown', () => {
  assert.equal(pickSky('dusk', ['day', 'dusk', 'night']), 'dusk');
  assert.equal(pickSky('dusk', ['day', 'night']), 'night');
  assert.equal(pickSky(null, ['day']), 'day');
  assert.equal(pickSky('night', []), '');
});
