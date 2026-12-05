// Bare page for trying the logic. All text goes in through textContent.
import * as game from './src/index.js';

const $ = (id) => document.getElementById(id);

function el(tag, text, onClick) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

function startDeck(cards) {
  game.start(cards);
  $('deck-message').textContent = `Started with ${cards.length} cards.`;
  $('result').textContent = '';
  $('gift-message').textContent = '';
  render();
}

$('start').addEventListener('click', () => {
  const parsed = game.parseDeck($('deck-text').value);
  const problems = parsed.errors.map((e) => `Line ${e.line}: ${e.reason}`);
  if (parsed.ok && !problems.length) startDeck(parsed.cards);
  else $('deck-message').textContent = [parsed.message, ...problems].join(' ');
});

$('sample').addEventListener('click', () => {
  $('deck-text').value = game.SAMPLE_TEXT;
  startDeck(game.sampleDeck());
});

function renderQuiz() {
  const quiz = $('quiz');
  quiz.replaceChildren();
  const turn = game.nextTurn();
  if (!turn) {
    quiz.append(el('p', game.getState().valleyClosed ? 'The valley is closed until tomorrow.' : 'No deck yet.'));
    return;
  }
  const answerButton = (label, send) => el('button', label, () => {
    try {
      const r = send();
      $('result').textContent =
        `${r.correct ? 'Right' : 'Wrong'}. Answer: ${r.answer}. Pool ${r.newPool}. +${r.pointsEarned} points.`;
    } catch (error) {
      $('result').textContent = error.message;
    }
    render();
  });
  quiz.append(el('p', turn.card.question));
  if (turn.type === 'flash') {
    quiz.append(
      el('p', `Answer: ${turn.card.answer}`),
      answerButton('I got it', () => game.submitSelf(turn.card.id, true)),
      answerButton('I missed it', () => game.submitSelf(turn.card.id, false)),
    );
  } else if (turn.type === 'tf') {
    quiz.append(
      el('p', `Is the answer "${turn.statement}"? Goose claims: ${turn.gooseClaim}`),
      answerButton('True', () => game.submit(true)),
      answerButton('False', () => game.submit(false)),
    );
  } else {
    quiz.append(el('p', `Goose claims: ${turn.gooseClaim}`));
    quiz.append(...turn.choices.map((choice) => answerButton(choice, () => game.submit(choice))));
  }
}

for (const mode of game.MODES) {
  $('modes').append(el('button', mode, () => { game.setMode(mode); render(); }));
}

function render() {
  renderQuiz();
  const state = game.getState();
  $('points').textContent = `Points: ${state.points}`;

  $('gifts').replaceChildren(...game.GIFTS.map((gift) => {
    const owned = state.owned.includes(gift.id);
    const worn = state.worn.includes(gift.id);
    const label = owned ? `${worn ? 'Remove' : 'Wear'} ${gift.id}` : `Buy ${gift.id} (${gift.price})`;
    return el('button', label, () => {
      if (owned) {
        game.toggleWear(gift.id);
        $('gift-message').textContent = '';
      } else {
        $('gift-message').textContent = game.buy(gift.id).ok ? `Bought ${gift.id}.` : 'Not enough points.';
      }
      render();
    });
  }));

  $('cards').replaceChildren(...state.cards.map((card) => {
    const item = el('li', `${card.question} (pool ${state.progress[card.id].pool}) `);
    const answer = el('span', '');
    item.append(
      el('button', 'Flip', () => { answer.textContent = answer.textContent ? '' : ` ${card.answer} `; }),
      answer,
      el('button', 'Got it', () => { answer.textContent = ''; }),
      el('button', 'Not yet', () => { game.notYet(card.id); render(); }),
    );
    return item;
  }));

  $('state').textContent = JSON.stringify(state, null, 2);
}

render();
