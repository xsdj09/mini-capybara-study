// Stand-in for the flashcard state of Goose Question. Replace when the re-export arrives.
import React, { useState } from 'react'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { ChunkyButton } from '../shared/components/ChunkyButton'
import { IconButton } from '../shared/components/IconButton'
import { MenuIcon } from '../shared/components/PixelIcons'
import type { Card } from '../shared/deck'
import type { Pools } from '../shared/quiz'

type Props = {
  turn: { type: 'flash'; card: Card }
  state: 'asking' | 'correct' | 'wrong'
  pool: number
  pointsEarned: number
  points: number
  pools: Pools
  onSelfGrade: (gotIt: boolean) => void
  onMenu: () => void
}

export default function StandInQuestion(props: Props) {
  const { turn, state, pool, pointsEarned, points, pools } = props
  const [flipped, setFlipped] = useState(false)
  const asking = state === 'asking'
  const correct = state === 'correct'

  return (
    <div className="flex min-h-full flex-col bg-ink text-cream">
      <div className="mx-auto w-full max-w-md px-4 pb-8 pt-4">
        <div className="flex items-center justify-between gap-3">
          <IconButton label="Menu" onClick={props.onMenu}>
            <MenuIcon className="h-5 w-5" />
          </IconButton>
          <p className="text-sm font-bold" aria-label={`Cards by pool: ${pools.cold} in pool 1, ${pools.warm} in pool 2, ${pools.hot} in pool 3`}>
            Pools {pools.cold} · {pools.warm} · {pools.hot}
          </p>
          <p className="text-sm font-bold text-yuzu" aria-label={`${points} points`}>{points} pts</p>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <p className="flex-1 rounded-[var(--radius-ui)] bg-cream px-4 py-3 text-base font-bold text-ink">
            {correct ? 'Honk... fine. You got me.' : 'Honk. Bet you forgot this one.'}
          </p>
          <ArtImage
            file={correct ? ART.gooseSheepish : ART.gooseConfident}
            label={correct ? 'Sheepish goose' : 'Confident goose'}
            className="h-28 w-28 shrink-0 object-contain"
          />
        </div>

        <button
          type="button"
          disabled={!asking}
          onClick={() => setFlipped((v) => !v)}
          className="mt-6 flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-ui)] bg-pine px-5 py-6 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
        >
          <span className="text-sm font-bold text-cream-dim">{flipped ? 'Answer' : 'Question'}</span>
          <span className="text-2xl font-extrabold leading-snug">{flipped ? turn.card.answer : turn.card.question}</span>
          {asking && <span className="text-sm text-cream-dim">Tap to flip</span>}
        </button>
        {/* Grading waits until the answer has been seen. */}
        {flipped && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <ChunkyButton variant="secondary" disabled={!asking} onClick={() => props.onSelfGrade(false)}>
              Not yet
            </ChunkyButton>
            <ChunkyButton disabled={!asking} onClick={() => props.onSelfGrade(true)}>
              Got it
            </ChunkyButton>
          </div>
        )}

        <div role="status" aria-live="polite" className="mt-4 min-h-8 text-center">
          {!asking && (
            <>
              {pointsEarned > 0 && <p className="font-arcade text-xl text-yuzu">+{pointsEarned} points</p>}
              <p className="mt-2 text-base font-bold text-cream-dim">
                {correct ? `Moved to pool ${pool}` : "Back to pool 1. It'll come back soon."}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
