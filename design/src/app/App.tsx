import React, { useReducer, useState } from 'react'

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

  return <TitleScreen onPlay={act(flow.play)} onOwnCards={act(flow.useOwn)} />
}
