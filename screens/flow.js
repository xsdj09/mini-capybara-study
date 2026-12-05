// Which screen is showing and what it is given. No DOM in here.

export function createFlow(api) {
  const view = { screen: 'title', turn: null, state: 'asking', selected: null, pool: null, pointsEarned: 0 };
  let valleyClosed = false;
  if (api.getState().valleyClosed) view.screen = 'closing';

  function ask() {
    const turn = api.nextTurn();
    if (!turn) {
      view.screen = api.getState().valleyClosed ? 'closing' : 'title';
      return;
    }
    Object.assign(view, { screen: 'goose', turn, state: 'asking', selected: null, pool: null, pointsEarned: 0 });
  }

  function startDeck(cards) {
    api.start(cards);
    ask();
  }

  return {
    view,
    play: () => startDeck(api.sampleDeck()),
    useOwn: () => { view.screen = 'cards'; },
  };
}
