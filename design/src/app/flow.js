// Which screen is showing and what it is given. No UI in here.

export function createFlow(api) {
  const view = {
    screen: 'title', privacy: false, asked: 0,
    turn: null, state: 'asking', selected: '', pool: 1, fromPool: 1, pointsEarned: 0,
  };
  let valleyClosed = false;
  if (api.getState().valleyClosed) view.screen = 'closing';

  function ask() {
    const turn = api.nextTurn();
    if (!turn) {
      view.screen = api.getState().valleyClosed ? 'closing' : 'title';
      return;
    }
    const pool = api.getState().progress[turn.card.id].pool;
    Object.assign(view, {
      screen: 'goose', asked: view.asked + 1,
      turn, state: 'asking', selected: '', pool, fromPool: pool, pointsEarned: 0,
    });
  }

  function startCards(cards) {
    api.start(cards); // Always a fresh game: progress, points and gifts reset.
    ask();
  }

  /** Props worked out from the saved game. */
  function stats() {
    const { progress, points } = api.getState();
    const count = (pool) => Object.values(progress).filter((p) => p.pool === pool).length;
    return { pools: { cold: count(1), warm: count(2), hot: count(3) }, points, learned: count(3) };
  }

  return {
    view,
    stats,
    startCards,
    play: () => startCards(api.sampleDeck()),
    useOwn: () => { Object.assign(view, { screen: 'cards', privacy: false }); },
    back: () => { view.screen = 'title'; },
    openPrivacy: () => { view.privacy = true; },
    closePrivacy: () => { view.privacy = false; },
    menu: () => { view.screen = 'title'; },
    newDeck: () => { view.screen = 'title'; }, // Nothing is erased until a deck is started.
    choose(choice) {
      if (view.screen !== 'goose' || view.state !== 'asking') return;
      let fromPool;
      let result;
      try {
        fromPool = api.getState().progress[view.turn.card.id].pool;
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
        fromPool,
        pointsEarned: result.pointsEarned,
      });
    },
    next() {
      if (view.screen !== 'goose' || view.state === 'asking') return;
      if (valleyClosed) view.screen = 'closing';
      else ask();
    },
  };
}
