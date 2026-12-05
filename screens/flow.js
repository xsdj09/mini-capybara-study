// Which screen is showing and what it is given. No DOM in here.

export function createFlow(api) {
  const view = { screen: 'title', turn: null, state: 'asking', selected: null, pool: null, pointsEarned: 0, text: '', message: '' };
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
    useOwn: () => { Object.assign(view, { screen: 'cards', message: '' }); },
    editCards: (text) => { Object.assign(view, { text, message: '' }); },
    startCards(text) {
      view.text = text;
      const parsed = api.parseDeck(text);
      view.message = parsed.message;
      if (!parsed.ok) return;
      try {
        startDeck(parsed.cards);
      } catch (error) {
        view.message = error.message;
      }
    },
    back: () => { view.screen = 'title'; },
  };
}
