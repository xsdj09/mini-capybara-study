import React, { useEffect, useReducer, useState } from 'react'

import Flashcards from '../c9kMJ1fzDrss3cihWRW15P.frame'
import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import GooseQuestion from '../hSLDkxewbFunYr5eaZUz2V.frame'
import ClosingScreen from '../hwApD2WDFM7CWR6XymMmNm.frame'
import TitleScreen from '../ksFV7b8vmJpu4CKVbvA4Bn.frame'
import GiftPond from '../o8LkEyQ4ZBvNiUqEjZfxFa.frame'
import PoolsScreen from '../pg9LMD1yKbRRN5ZfHzcz6V.frame'
import YourGoose from '../u5TouUhQ2pyXahqEGZauBH.frame'
import ChooseMode from '../voAiXLkKip9ja8cEV7i6MS.frame'
import { MenuOverlay, type MenuMode, type ValleyPlace } from '../shared/components/MenuOverlay'
import { claimLine } from '../shared/quiz'
// @ts-ignore: plain JavaScript modules
import * as logic from '../../../logic/src/index.js'
// @ts-ignore
import { createFlow } from './flow.js'

/** How long feedback stays up before the next question, as designed: longer after a miss. */
const ADVANCE_RIGHT_MS = 900
const ADVANCE_WRONG_MS = 1750

/** The designed names for the logic's gift ids. Prices come from the logic. */
const GIFT_NAMES: Record<string, string> = { hat: 'Straw hat', scarf: 'Bean Necklace', crown: 'Yuzu crown' }

const modeFor = (mode: MenuMode) => (mode === 'flashcards' ? 'flash' : 'mc')

export default function App() {
  const [flow] = useState(() => createFlow(logic))
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  /** Run a flow action, then redraw. */
  const act = (action: (...args: any[]) => void) => (...args: any[]) => {
    action(...args)
    redraw()
  }
  const { view } = flow

  // Neither quiz screen has a Next button: they move on by themselves after an answer.
  const answered = view.screen === 'goose' && view.state !== 'asking'
  useEffect(() => {
    if (!answered || view.menu) return // An open menu holds the question where it is.
    // Flashcards only pause when there are points to show.
    const delay =
      view.turn.type === 'flash'
        ? view.pointsEarned > 0 ? ADVANCE_RIGHT_MS : 0
        : view.state === 'correct' ? ADVANCE_RIGHT_MS : ADVANCE_WRONG_MS
    const timer = setTimeout(act(flow.next), delay)
    return () => clearTimeout(timer)
  }, [answered, view.asked, view.menu])

  // Braces matter: newer browsers return a value from scrollTo, which React would try to call as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view.screen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && view.menu) act(flow.closeMenu)()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /** What the menu's buttons do, on every screen that opens it. */
  const menu = {
    onSelectMode: (mode: MenuMode) => act(flow.pickMode)(modeFor(mode)),
    onSelectPlace: (place: ValleyPlace) => {
      if (place === 'pools') act(flow.openPools)()
      if (place === 'newDeck') act(flow.chooseDeck)()
    },
    onGiftPond: act(flow.openGifts),
  }

  // Every prop a frame can show is passed, so none of its demo values appear.
  if (view.screen === 'goose') {
    const { pools, points } = flow.stats()
    return (
      <>
        {view.turn.type === 'flash' ? (
          <Flashcards
            card={view.turn.card}
            state={view.flipped ? 'back' : 'front'}
            rated={view.state !== 'asking'}
            pointsEarned={view.pointsEarned}
            points={points}
            pools={pools}
            pool={view.fromPool}
            setNumber={1}
            allMastered={false}
            onReveal={act(flow.flip)}
            onRate={act(flow.rate)}
            onMenu={act(flow.openMenu)}
          />
        ) : (
          <GooseQuestion
            turn={{ ...view.turn, gooseClaim: claimLine(view.turn.gooseClaim, view.asked) }}
            state={view.state}
            selected={view.selected}
            pool={view.pool}
            fromPool={view.fromPool}
            pointsEarned={view.pointsEarned}
            points={points}
            pools={pools}
            setNumber={1}
            allMastered={false}
            lineIndex={Math.max(0, (view.state === 'correct' ? view.rightCount : view.wrongCount) - 1)}
            onChoose={act(flow.choose)}
            onMenu={act(flow.openMenu)}
          />
        )}
        {/* The menu covers the screen; closed, this layer lets every tap through. */}
        <div className={`fixed inset-0 z-50 ${view.menu ? '' : 'pointer-events-none'}`}>
          <MenuOverlay open={view.menu} onClose={act(flow.closeMenu)} {...menu} />
        </div>
      </>
    )
  }

  if (view.screen === 'mode') {
    return <ChooseMode highlighted="" onChoose={(m) => act(flow.chooseMode)(modeFor(m))} onBack={act(flow.backToTitle)} />
  }

  if (view.screen === 'cards') {
    // Your Cards stays mounted behind Privacy, so typed text is not lost.
    return (
      <>
        <div className={view.privacy ? 'hidden' : 'h-full'}>
          <YourCards
            deckText=""
            mode={flow.mode() === 'flash' ? 'flashcards' : 'mcq'}
            onStart={act(flow.startCards)}
            onBack={act(flow.backToMode)}
            onOpenPrivacy={act(flow.openPrivacy)}
          />
        </div>
        {view.privacy && <Privacy onBack={act(flow.closePrivacy)} />}
      </>
    )
  }

  if (view.screen === 'closing') {
    const { learned, points } = flow.stats()
    return (
      <ClosingScreen
        learned={learned}
        points={points}
        onKeepPlaying={act(flow.keepPlaying)}
        onGiftPond={act(flow.openGifts)}
        onNewDeck={act(flow.chooseDeck)}
        onExit={act(flow.backToTitle)}
      />
    )
  }

  if (view.screen === 'pools') {
    const { pools, points } = flow.stats()
    return <PoolsScreen pools={pools} points={points} onBack={act(flow.leave)} />
  }

  if (view.screen === 'gifts') {
    const { points, owned } = logic.getState()
    return (
      <GiftPond
        points={points}
        gifts={logic.GIFTS.map((g: { id: string; price: number }) => ({
          ...g,
          name: GIFT_NAMES[g.id],
          owned: owned.includes(g.id),
        }))}
        onBuy={act(flow.buy)}
        onBack={act(flow.leave)}
        onYourGoose={act(flow.openGoose)}
      />
    )
  }

  if (view.screen === 'myGoose') {
    const { points, owned, worn } = logic.getState()
    return (
      <YourGoose
        worn={worn}
        owned={owned}
        cardsLearned={flow.stats().learned}
        points={points}
        date={new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        onBack={act(flow.closeGoose)}
      />
    )
  }

  return (
    <div className="h-full">
      <TitleScreen
        menuOpen={view.menu}
        onPlay={act(flow.chooseDeck)}
        onOpenMenu={act(flow.openMenu)}
        onCloseMenu={act(flow.closeMenu)}
        {...menu}
      />
    </div>
  )
}
