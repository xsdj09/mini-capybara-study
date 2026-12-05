import React, { useReducer, useState } from 'react'

import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import TitleScreen from '../ksFV7b8vmJpu4CKVbvA4Bn.frame'
// @ts-ignore: plain JavaScript modules
import * as logic from '../../../logic/src/index.js'
// @ts-ignore
import { createFlow } from './flow.js'

export default function App() {
  const [flow] = useState(() => createFlow(logic))
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  /** Run a flow action, then redraw. */
  const act = (action: (...args: any[]) => void) => (...args: any[]) => {
    action(...args)
    redraw()
  }
  const { view } = flow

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

  return <TitleScreen onPlay={act(flow.play)} onOwnCards={act(flow.useOwn)} />
}
