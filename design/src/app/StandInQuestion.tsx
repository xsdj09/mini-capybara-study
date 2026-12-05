// Stand-in for the true/false and flashcard states of Goose Question. Replace when the re-export arrives.
import React, { useState } from 'react'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { ChunkyButton } from '../shared/components/ChunkyButton'
import { IconButton } from '../shared/components/IconButton'
import { MenuIcon } from '../shared/components/PixelIcons'
import type { Card } from '../shared/deck'
import type { Pools } from '../shared/quiz'

type Turn =
  | { type: 'tf'; card: Card; statement: string; isTrue: boolean; gooseClaim: boolean }
  | { type: 'flash'; card: Card }

type Props = {
  turn: Turn
  state: 'asking' | 'correct' | 'wrong'
  /** tf: the true/false picked. flash: whether the player got it. */
  selected: boolean | string
  pool: number
  pointsEarned: number
  points: number
  pools: Pools
  onChoose: (value: boolean) => void
  onSelfGrade: (gotIt: boolean) => void
  onMenu: () => void
}

export default function StandInQuestion(props: Props) {
  const { turn, state, selected, pool, pointsEarned, points, pools } = props
  const [flipped, setFlipped] = useState(false)
  const asking = state === 'asking'
  const correct = state === 'correct'

  const claim = correct
    ? 'Honk... fine. You got me.'
    : turn.type === 'tf'
      ? turn.gooseClaim
        ? "Honk. That's true, obviously."
        : "Honk. That's false, obviously."
      : 'Honk. Bet you forgot this one.'

  const feedback = correct ? `Moved to pool ${pool}` : "Back to pool 1. It'll come back soon."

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
          <p className="flex-1 rounded-[var(--radius-ui)] bg-cream px-4 py-3 text-base font-bold text-ink">{claim}</p>
          <ArtImage
            file={correct ? ART.gooseSheepish : ART.gooseConfident}
            label={correct ? 'Sheepish goose' : 'Confident goose'}
            className="h-28 w-28 shrink-0 object-contain"
          />
        </div>

        {turn.type === 'tf' ? (
          <>
            <h1 className="mt-6 text-center text-2xl font-extrabold leading-snug">{turn.card.question}</h1>
            <p className="mt-4 text-center text-sm font-bold text-cream-dim">Is this the answer?</p>
            <p className="mt-2 rounded-[var(--radius-ui)] bg-pine px-4 py-4 text-center text-xl font-bold">{turn.statement}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[true, false].map((value) => (
                <button
                  key={String(value)}
                  type="button"
                  disabled={!asking}
                  onClick={() => props.onChoose(value)}
                  className={`min-h-16 rounded-[var(--radius-ui)] px-3 text-lg font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu ${
                    !asking && value === turn.isTrue ? 'bg-teal' : 'bg-pine enabled:hover:brightness-110'
                  } ${!asking && value === selected && value !== turn.isTrue ? 'outline-[3px] -outline-offset-[3px] outline-lantern' : ''}`}
                >
                  {value ? 'True' : 'False'}
                  {!asking && value === turn.isTrue ? ' ✓' : ''}
                  {!asking && value === selected && value !== turn.isTrue ? ' ✗' : ''}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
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
          </>
        )}

        <div role="status" aria-live="polite" className="mt-4 min-h-8 text-center">
          {!asking && (
            <>
              {pointsEarned > 0 && <p className="font-arcade text-xl text-yuzu">+{pointsEarned} points</p>}
              <p className="mt-2 text-base font-bold text-cream-dim">{feedback}</p>
              {!correct && turn.type === 'tf' && <p className="mt-1 text-base font-bold">The answer is {turn.card.answer}.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
