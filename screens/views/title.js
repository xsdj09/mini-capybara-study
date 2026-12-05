import { el, button, art } from './dom.js';

export function titleScreen({ onPlay, onUseOwn }) {
  return el('section', {},
    el('h1', { text: 'Mini Capybara Study' }),
    art('capybara in the valley'),
    button('PLAY', onPlay, { className: 'primary' }),
    button('Use my own cards', onUseOwn),
  );
}
