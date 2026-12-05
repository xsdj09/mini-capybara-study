import { DECK_HELP } from '../../logic/src/deck.js';
import { el, button } from './dom.js';

export function yourCardsScreen({ text, message, parseDeck, onChange, onStart, onBack }) {
  const status = el('p', { role: 'status' });
  const errors = el('ul', { className: 'errors' });
  const startButton = button('Start', () => onStart(box.value), { className: 'primary' });
  const box = el('textarea', { value: text, placeholder: 'question | answer', ariaLabel: 'Your cards, one per line' });

  function check() {
    const parsed = parseDeck(box.value);
    status.textContent = parsed.message || `${parsed.cards.length} cards ready.`;
    errors.replaceChildren(...parsed.errors.map((e) => el('li', { text: `Line ${e.line}: ${e.reason}` })));
    startButton.disabled = !parsed.ok;
  }

  box.addEventListener('input', () => {
    onChange(box.value);
    check();
  });
  check();
  if (message) status.textContent = message;

  return el('section', {},
    el('h1', { text: 'Your Cards' }),
    el('p', { text: DECK_HELP }),
    box, status, errors, startButton,
    button('Back', onBack, { className: 'link' }),
  );
}
