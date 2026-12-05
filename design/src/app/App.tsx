import React, { useEffect, useReducer, useState } from 'react'

import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import ClosingScreen from '../hwApD2WDFM7CWR6XymMmNm.frame'
import GooseQuestion from '../hSLDkxewbFunYr5eaZUz2V.frame'
import TitleScreen from '../ksFV7b8vmJpu4CKVbvA4Bn.frame'
import { claimLine } from '../shared/quiz'
// @ts-ignore: plain JavaScript modules
import * as logic from '../../../logic/src/index.js'
// @ts-ignore
import { createFlow } from './flow.js'

/** How long the answer and feedback stay up before the next question, as designed. */
const ADVANCE_MS = 1600

export default function App() {
  const [flow] = useState(() => createFlow(logic))
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  /** Run a flow action, then redraw. */
  const act = (action: (...args: any[]) => void) => (...args: any[]) => {
    action(...args)
    redraw()
  }
  const { view } = flow

  // The Goose screen has no Next button: it moves on by itself after an answer.
  const answered = view.screen === 'goose' && view.state !== 'asking'
  useEffect(() => {
    if (!answered) return
    const timer = setTimeout(act(flow.next), ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [answered, view.asked])

  if (view.screen === 'goose') {
    // Every prop is passed, so none of the frame's demo values can show through.
    const { pools, points } = flow.stats()
    return (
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
        onChoose={act(flow.choose)}
        onNext={act(flow.next)}
        onMenu={act(flow.menu)}
      />
    )
  }

  if (view.screen === 'cards') {
    // Your Cards stays mounted behind Privacy, so typed text is not lost.
    return (
      <>
        <div className={view.privacy ? 'hidden' : 'h-full'}>
          <YourCards
            deckText=""
            onStart={act(flow.startCards)}
            onBack={act(flow.back)}
            onOpenPrivacy={act(flow.openPrivacy)}
          />
        </div>
        {view.privacy && <Privacy onBack={act(flow.closePrivacy)} />}
      </>
    )
  }

  if (view.screen === 'closing') {
    const { learned, points } = flow.stats()
    return <ClosingScreen learned={learned} points={points} onNewDeck={act(flow.newDeck)} />
  }

  return <TitleScreen onPlay={act(flow.play)} onOwnCards={act(flow.useOwn)} />
}
