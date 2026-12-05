import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../flow.js';
import { setup } from './helpers.js';

test('PLAY starts the sample deck and asks a question', () => {
  const { api } = setup();
  const flow = createFlow(api);
  assert.equal(flow.view.screen, 'title');
  flow.play();
  assert.equal(flow.view.screen, 'goose');
  assert.equal(flow.view.state, 'asking');
  assert.deepEqual(api.getState().cards, api.sampleDeck());
});

test('"Use my own cards" opens Your Cards', () => {
  const flow = createFlow(setup().api);
  flow.useOwn();
  assert.equal(flow.view.screen, 'cards');
});
