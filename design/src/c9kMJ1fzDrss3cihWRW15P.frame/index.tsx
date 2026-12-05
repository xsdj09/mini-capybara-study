import React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { ChunkyButton } from '../shared/components/ChunkyButton'
import { IconButton } from '../shared/components/IconButton'
import { MenuIcon } from '../shared/components/PixelIcons'
import { PoolMeter, SetSummary } from '../shared/components/Pools'
import type { Pools } from '../shared/quiz'

type Props = Partial<typeof args> & {
  onReveal?: () => void
  /** true = got it, false = not yet */
  onRate?: (gotIt: boolean) => void
  onContinue?: () => void
  onStop?: () => void
  onMenu?: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const

export default function Flashcards(props: Props) {
  const { card, state, points, pools, pool, setNumber, allMastered, rated, pointsEarned } = { ...args, ...props } as typeof args & {
    pools: Pools
  }
  const reduceMotion = useReducedMotion()
  const flipped = state === 'back'
  const setDone = state === 'pools'

  return (
    <div className="flex min-h-full flex-col bg-ink text-cream">
      <header className="mx-auto flex w-full max-w-md items-start justify-between gap-3 px-4 pt-4">
        <IconButton label="Menu" onClick={props.onMenu}>
          <MenuIcon className="h-5 w-5" />
        </IconButton>
        <PoolMeter pools={pools} reduceMotion={!!reduceMotion} />
        <div className="flex h-11 items-center gap-2 rounded-[var(--radius-ui)] bg-ink px-3" aria-label={`${points} points`}>
          <span className="font-arcade text-sm leading-none text-yuzu">{points}</span>
          <span className="text-sm font-bold text-cream-dim">pts</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-8 pt-6">
        <AnimatePresence mode="wait" initial={false}>
          {setDone ? (
            <SetSummary
              key="pools"
              pools={pools}
              points={points}
              setNumber={setNumber}
              allMastered={allMastered}
              reduceMotion={!!reduceMotion}
              onContinue={props.onContinue}
              onStop={props.onStop}
            />
          ) : (
            <motion.div
              key="study"
              exit={reduceMotion ? { opacity: 0 } : { y: 48, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex flex-1 flex-col"
            >
              <p className="text-sm font-bold text-cream-dim">Pool {pool} card</p>

              {/* The card: question always on top, the answer appears below the fold line when flipped */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={card.question}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="mt-3 flex min-h-[22rem] flex-1 flex-col rounded-[var(--radius-ui)] bg-cream p-6 text-ink shadow-press"
                >
                  <h1 className="flex flex-1 items-center justify-center text-center text-2xl font-extrabold leading-snug text-balance">
                    {card.question}
                  </h1>
                  <div className="flex min-h-[7rem] flex-col items-center justify-center border-t-2 border-dashed border-ink/25 pt-4">
                    <AnimatePresence initial={false}>
                      {flipped && (
                        <motion.p
                          key="answer"
                          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE }}
                          className="text-center font-arcade text-lg leading-snug text-ink"
                        >
                          {card.answer}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    {!flipped && <p className="text-base font-bold text-ink/50">Answer it in your head first</p>}
                  </div>
                </motion.article>
              </AnimatePresence>

              {/* Actions stay in one fixed row so nothing jumps when the card flips */}
              <div className="mt-6 grid min-h-16 grid-cols-2 gap-3">
                {flipped ? (
                  <>
                    <ChunkyButton variant="secondary" disabled={rated} onClick={() => props.onRate?.(false)} className="!min-h-16 w-full">
                      Not yet
                    </ChunkyButton>
                    <ChunkyButton disabled={rated} onClick={() => props.onRate?.(true)} className="w-full">
                      Got it
                    </ChunkyButton>
                  </>
                ) : (
                  <ChunkyButton onClick={props.onReveal} className="col-span-2 w-full">
                    Flip card
                  </ChunkyButton>
                )}
              </div>
              <p role="status" className="mt-3 text-center text-sm text-cream-dim">
                {rated && pointsEarned > 0 ? (
                  <span className="font-arcade text-base text-yuzu">+{pointsEarned} points</span>
                ) : flipped ? (
                  'Got it moves the card up a pool'
                ) : (
                  'Tap flip when you have your answer'
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export const args = {
  state: 'front',
  points: 20,
  pool: 1,
  setNumber: 1,
  allMastered: false,
  rated: false,
  pointsEarned: 0,
  pools: { cold: 6, warm: 0, hot: 0 },
  card: { question: 'Which planet is the red planet?', answer: 'Mars' },
}

export const argTypes = {
  state: { control: 'radio', options: ['front', 'back', 'pools'] },
  points: { control: 'number' },
  pool: { control: 'radio', options: [1, 2, 3] },
  setNumber: { control: 'number' },
  allMastered: { control: 'boolean' },
}
