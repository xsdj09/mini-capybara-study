// Which screen is showing and what it is given. No UI in here.

/** The only study modes this app offers. The logic knows more. */
export const UI_MODES = ['mc', 'flash'];

export function createFlow(api) {
  const view = {
    screen: 'title', returnTo: 'title', privacy: false, menu: false, asked: 0,
    turn: null, afterMode: 'cards', state: 'asking', selected: '', flipped: false,
    pool: 1, fromPool: 1, pointsEarned: 0, rightCount: 0, wrongCount: 0,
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
      turn, state: 'asking', selected: '', flipped: false, pool, fromPool: pool, pointsEarned: 0,
    });
  }

  function startCards(cards) {
    api.start(cards); // Always a fresh game: progress, points and gifts reset.
    Object.assign(view, { menu: false, rightCount: 0, wrongCount: 0 });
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
    view[result.correct ? 'rightCount' : 'wrongCount'] += 1;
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

  /** Pools, Gift Pond: remember the way back. The menu stays as it was underneath. */
  function visit(screen) {
    view.returnTo = view.screen;
    view.screen = screen;
  }

  /** The mode choice, and what picking one leads to: the sample game, or Your Cards. */
  function askMode(afterMode) {
    Object.assign(view, { screen: 'mode', afterMode, privacy: false, menu: false });
  }

  return {
    view,
    stats,
    next,
    pickMode,
    startCards,
    mode: () => api.getState().mode,
    openMenu: () => { view.menu = true; },
    closeMenu: () => { view.menu = false; },
    /** PLAY: pick a mode, then a fresh sample game. */
    play: () => askMode('sample'),
    /** New deck: pick a mode, then type cards. Nothing is erased until a deck is started. */
    newDeck: () => askMode('cards'),
    chooseMode: (mode) => {
      if (!UI_MODES.includes(mode)) return;
      api.setMode(mode);
      if (view.afterMode === 'sample') startCards(api.sampleDeck());
      else view.screen = 'cards';
    },
    backToTitle: () => { Object.assign(view, { screen: 'title', menu: false }); },
    backToMode: () => { view.screen = 'mode'; },
    openPrivacy: () => { view.privacy = true; },
    closePrivacy: () => { view.privacy = false; },
    openPools: () => visit('pools'),
    openGifts: () => visit('gifts'),
    /** Back from Pools or the Gift Pond. */
    leave: () => { view.screen = view.returnTo; },
    openGoose: () => { view.screen = 'myGoose'; },
    closeGoose: () => { view.screen = 'gifts'; },
    /** Buy a gift; the goose puts it straight on, as there is no separate wear button. */
    buy: (giftId) => {
      if (api.buy(giftId).ok) api.toggleWear(giftId);
    },
    /** Closing's Keep playing: the same deck as a new game. */
    keepPlaying: () => startCards(api.getState().cards.map(({ id, ...card }) => card)),
    /** A multiple choice string. */
    choose: (value) => answer(value, () => api.submit(value)),
    flip: () => { view.flipped = true; },
    /** Flashcard: "got it" or "not yet", only once the answer has been seen. */
    rate: (gotIt) => {
      if (view.flipped) answer('', () => api.submitSelf(view.turn.card.id, gotIt));
    },
  };
}
