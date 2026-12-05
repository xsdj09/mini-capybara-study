import * as logic from '../logic/src/index.js';
import { createFlow } from './flow.js';
import { titleScreen } from './views/title.js';
import { yourCardsScreen } from './views/your-cards.js';
import { gooseQuestionScreen } from './views/goose-question.js';

const flow = createFlow(logic);
const root = document.getElementById('app');

/** Run a flow action, then redraw. */
const act = (action) => (...args) => {
  action(...args);
  render();
};

const screens = {
  title: () => titleScreen({ onPlay: act(flow.play), onUseOwn: act(flow.useOwn) }),
  cards: () => yourCardsScreen({
    text: flow.view.text,
    message: flow.view.message,
    parseDeck: logic.parseDeck,
    onChange: flow.editCards, // The screen updates itself while typing.
    onStart: act(flow.startCards),
    onBack: act(flow.back),
  }),
  goose: () => gooseQuestionScreen({
    turn: flow.view.turn,
    state: flow.view.state,
    selected: flow.view.selected,
    pool: flow.view.pool,
    pointsEarned: flow.view.pointsEarned,
    ...flow.stats(),
    onChoose: act(flow.choose),
    onNext: act(flow.next),
  }),
};

function render() {
  const screen = screens[flow.view.screen];
  if (screen) root.replaceChildren(screen());
}

render();
