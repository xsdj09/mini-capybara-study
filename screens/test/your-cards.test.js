import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../flow.js';
import { setup } from './helpers.js';

test('too few answers stays on Your Cards with the parser message', () => {
  const { api } = setup();
  const flow = createFlow(api);
  flow.useOwn();
  flow.startCards('q | a\nr | b');
  assert.equal(flow.view.screen, 'cards');
  assert.equal(flow.view.message, 'Add 2 more different answers.');
  assert.deepEqual(api.getState().cards, []);
});

test('Start uses the typed cards; Back returns to Title', () => {
  const { api } = setup();
  const flow = createFlow(api);
  flow.useOwn();
  flow.back();
  assert.equal(flow.view.screen, 'title');
  flow.useOwn();
  flow.startCards('q | a\nr | b\ns | c\nt | d');
  assert.equal(flow.view.screen, 'goose');
  assert.equal(api.getState().cards.length, 4);
});
