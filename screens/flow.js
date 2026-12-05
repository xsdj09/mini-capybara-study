// Which screen is showing and what it is given. No DOM in here.

export function createFlow(api) {
  const view = { screen: 'title', turn: null, state: 'asking', selected: null, pool: null, pointsEarned: 0, text: '', message: '' };
  let valleyClosed = false;
  if (api.getState().valleyClosed) view.screen = 'closing';
  else api.setMode('mc');

  function ask() {
    const turn = api.nextTurn();
    if (!turn) {
      view.screen = api.getState().valleyClosed ? 'closing' : 'title';
      return;
    }
    Object.assign(view, { screen: 'goose', turn, state: 'asking', selected: null, pool: null, pointsEarned: 0 });
  }

  function startDeck(cards) {
    api.setMode('mc'); // These fallback screens only draw multiple choice.
    api.start(cards);
    ask();
  }

  /** Props worked out from the saved game. */
  function stats() {
    const { progress, points } = api.getState();
    const count = (pool) => Object.values(progress).filter((p) => p.pool === pool).length;
    return { pools: { cold: count(1), warm: count(2), hot: count(3) }, points, cardsLearned: count(3) };
  }

  return {
    view,
    stats,
    choose(choice) {
      if (view.screen !== 'goose' || view.state !== 'asking') return;
      let result;
      try {
        result = api.submit(choice);
      } catch {
        ask(); // The question went stale (for example a new day began): show the current one.
        return;
      }
      valleyClosed = result.valleyClosed;
      Object.assign(view, {
        state: result.correct ? 'correct' : 'wrong',
        selected: choice,
        pool: result.newPool,
        pointsEarned: result.pointsEarned,
      });
    },
    next() {
      if (view.screen !== 'goose' || view.state === 'asking') return;
      if (valleyClosed) view.screen = 'closing';
      else ask();
    },
    newDeck: () => { view.screen = 'title'; }, // Nothing is erased until a deck is started.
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
