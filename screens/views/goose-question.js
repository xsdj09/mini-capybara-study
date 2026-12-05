import { el, button, art } from './dom.js';

export function gooseQuestionScreen({ turn, state, selected, pool, pointsEarned, pools, points, onChoose, onNext }) {
  const asking = state === 'asking';
  const mark = (choice) => {
    if (asking) return '';
    if (choice === turn.card.answer) return 'right';
    return choice === selected ? 'wrong' : '';
  };
  const label = (choice) => ({ right: `✓ ${choice}`, wrong: `✗ ${choice}`, '': choice })[mark(choice)];
  const next = !asking && button('Next', onNext, { className: 'primary' });
  const feedback = !asking && el('p', {
    role: 'status',
    text: `${state === 'correct' ? 'Correct!' : `Not quite. The answer is ${turn.card.answer}.`} `
      + `This card is now in pool ${pool}.${pointsEarned ? ` +${pointsEarned} points.` : ''}`,
  });

  return el('section', {},
    el('div', { className: 'stats' },
      el('span', { text: `Cold ${pools.cold} · Warm ${pools.warm} · Hot ${pools.hot}` }),
      el('span', { text: `Points ${points}` })),
    art('goose'),
    el('p', { className: 'question', text: turn.card.question }),
    el('p', { className: 'bubble', text: `Goose says: “${turn.gooseClaim}”` }),
    ...turn.choices.map((choice) =>
      button(label(choice), () => onChoose(choice), { className: mark(choice), disabled: !asking })),
    feedback,
    next,
  );
}
