import * as logic from '../logic/src/index.js';
import { createFlow } from './flow.js';
import { titleScreen } from './views/title.js';

const flow = createFlow(logic);
const root = document.getElementById('app');

/** Run a flow action, then redraw. */
const act = (action) => (...args) => {
  action(...args);
  render();
};

const screens = {
  title: () => titleScreen({ onPlay: act(flow.play), onUseOwn: act(flow.useOwn) }),
};

function render() {
  const screen = screens[flow.view.screen];
  if (screen) root.replaceChildren(screen());
}

render();
