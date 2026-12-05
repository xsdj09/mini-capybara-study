// Which screen is showing and what it is given. No UI in here.

/** The only study modes this app offers. The logic knows more. */
export const UI_MODES = ['mc', 'flash'];

export function createFlow(api) {
  const view = {
    screen: 'title', privacy: false, menu: false, asked: 0,
    turn: null, state: 'asking', selected: '', pool: 1, fromPool: 1, pointsEarned: 0,
  };
  let valleyClosed = false;

  /** A mode saved on this device that is no longer offered becomes multiple choice. */
  function keepToOfferedModes() {
    if (!UI_MODES.includes(api.getState().mode)) api.setMode('mc');
  }
  keepToOfferedModes();
  if (api.getState().valleyClosed) view.screen = 'closing';

  function ask() {
    keepToOfferedModes();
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

  /** Grade the waiting question. */
  function answer(selected, send) {
    if (view.screen !== 'goose' || view.state !== 'asking') return;
    let fromPool;
    let result;
    try {
      fromPool = api.getState().progress[view.turn.card.id].pool;
      result = send();
    } catch {
      ask(); // The question went stale (for example a new day began): show the current one.
      return;
    }
    valleyClosed = result.valleyClosed;
    Object.assign(view, {
      state: result.correct ? 'correct' : 'wrong',
      selected,
      pool: result.newPool,
      fromPool,
      pointsEarned: result.pointsEarned,
    });
  }

  function next() {
    if (view.screen !== 'goose' || view.state === 'asking') return;
    if (valleyClosed) view.screen = 'closing';
    else ask();
  }

  /** A STUDY tile. From Title: a fresh sample game. In the quiz: same deck, new mode. */
  function pickMode(mode) {
    if (!UI_MODES.includes(mode)) return;
    view.menu = false;
    const before = api.getState().mode;
    api.setMode(mode);
    if (view.screen === 'title') startCards(api.sampleDeck());
    else if (view.state !== 'asking') next();
    else if (mode !== before) ask();
  }

  return {
    view,
    stats,
    next,
    pickMode,
    mode: () => api.getState().mode,
    openMenu: () => { view.menu = true; },
    closeMenu: () => { view.menu = false; },
    startCards,
    play: () => startCards(api.sampleDeck()),
    useOwn: () => { Object.assign(view, { screen: 'cards', privacy: false, menu: false }); },
    back: () => { view.screen = 'title'; },
    openPrivacy: () => { view.privacy = true; },
    closePrivacy: () => { view.privacy = false; },
    newDeck: () => { view.screen = 'title'; }, // Nothing is erased until a deck is started.
    /** A multiple choice string. */
    choose: (value) => answer(value, () => api.submit(value)),
    /** Flashcard: "got it" or "not yet". */
    selfGrade: (gotIt) => answer(gotIt, () => api.submitSelf(view.turn.card.id, gotIt)),
  };
}
