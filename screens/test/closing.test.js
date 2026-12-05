import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow } from '../flow.js';
import { setup } from './helpers.js';

function finish(flow) {
  flow.play();
  for (let i = 0; i < 8; i++) {
    flow.choose(flow.view.turn.card.answer);
    assert.equal(flow.view.screen, 'goose'); // Closing waits for Next.
    flow.next();
  }
}

test('the last Next goes to Closing with cards learned and points', () => {
  const flow = createFlow(setup().api);
  finish(flow);
  assert.equal(flow.view.screen, 'closing');
  assert.deepEqual([flow.stats().cardsLearned, flow.stats().points], [4, 80]);
});

test('loading with a closed valley opens Closing; New deck goes to Title without erasing', () => {
  const { api, storage } = setup();
  finish(createFlow(api));
  const reloaded = createFlow(setup({ storage }).api);
  assert.equal(reloaded.view.screen, 'closing');
  reloaded.newDeck();
  assert.equal(reloaded.view.screen, 'title');
  assert.equal(reloaded.stats().points, 80);
});
