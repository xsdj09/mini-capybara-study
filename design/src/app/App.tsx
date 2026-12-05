import React, { useEffect, useReducer, useState } from 'react'

import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import Menu from './Menu'
import StandInQuestion from './StandInQuestion'
import { IconButton } from '../shared/components/IconButton'
import { MenuIcon } from '../shared/components/PixelIcons'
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
    if (!answered || view.menu) return // An open menu holds the question where it is.
    const timer = setTimeout(act(flow.next), ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [answered, view.asked, view.menu])

  return (
    <>
      {screen()}
      {view.menu && (
        <Menu
          mode={flow.mode()}
          pools={flow.stats().pools}
          onMode={act(flow.pickMode)}
          onNewDeck={act(flow.useOwn)}
          onClose={act(flow.closeMenu)}
        />
      )}
    </>
  )

  function screen() {
    if (view.screen === 'goose') {
      const { pools, points } = flow.stats()
      // The designed frame only draws multiple choice; the other types use a stand-in for now.
      if (view.turn.type !== 'mc') {
        return (
          <StandInQuestion
            key={view.asked}
            turn={view.turn}
            state={view.state}
            selected={view.selected}
            pool={view.pool}
            pointsEarned={view.pointsEarned}
            points={points}
            pools={pools}
            onChoose={act(flow.choose)}
            onSelfGrade={act(flow.selfGrade)}
            onMenu={act(flow.openMenu)}
          />
        )
      }
      // Every prop is passed, so none of the frame's demo values can show through.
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
          onMenu={act(flow.openMenu)}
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

    return (
      <div className="relative h-full">
        <TitleScreen onPlay={act(flow.play)} onOwnCards={act(flow.useOwn)} />
        <div className="absolute right-4 top-4">
          <IconButton label="Menu" onClick={act(flow.openMenu)}>
            <MenuIcon className="h-5 w-5" />
          </IconButton>
        </div>
      </div>
    )
  }
}
