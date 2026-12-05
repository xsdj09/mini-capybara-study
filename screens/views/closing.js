import { el, button, art } from './dom.js';

export function closingScreen({ cardsLearned, points, onNewDeck }) {
  return el('section', {},
    el('h1', { text: 'The valley is closed' }),
    art('sleeping capybara'),
    el('p', { text: `Cards learned: ${cardsLearned}` }),
    el('p', { text: `Points: ${points}` }),
    el('p', { text: 'The quiz opens again tomorrow.' }),
    button('New deck', onNewDeck, { className: 'primary' }),
  );
}
