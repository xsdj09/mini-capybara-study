import React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { ChunkyButton } from '../shared/components/ChunkyButton'
import { IconButton } from '../shared/components/IconButton'
import { CheckIcon, CrossIcon, MenuIcon, PlayIcon } from '../shared/components/PixelIcons'
import type { Pools, Turn } from '../shared/quiz'

type Props = Partial<typeof args> & {
  onChoose?: (choice: string) => void
  onNext?: () => void
  onMenu?: () => void
  /** After a set: play the deck again. */
  onContinue?: () => void
  /** After a set: stop for today. */
  onStop?: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const

export default function GooseQuestion(props: Props) {
  const { turn, points: rawPoints, pools, state, selected: picked, pool, fromPool, setNumber, pointsEarned } = { ...args, ...props } as typeof args & {
    turn: Turn
    pools: Pools
  }
  const reduceMotion = useReducedMotion()
  const answer = turn.card.answer
  const correct = state === 'correct'
  const wrong = state === 'wrong'
  const answered = correct || wrong
  // End of a set: the question block drops away, the goose and capybara sink, the pools rise in its place.
  const setDone = state === 'pools'
  // Between questions nothing moves: only the words and faces crossfade inside fixed boxes.
  const swap = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    exit: reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 },
    transition: { duration: reduceMotion ? 0 : 0.18, ease: EASE, delay: reduceMotion ? 0 : delay },
  })
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: reduceMotion ? 0 : 0.2, ease: EASE },
  }
  const bubbleText = correct ? 'Honk... fine. You got me.' : turn.gooseClaim
  const sink = (delay: number) => ({
    animate: setDone ? { y: 200, opacity: 0 } : { y: 0, opacity: 1 },
    transition: { duration: reduceMotion ? 0 : 0.3, ease: EASE, delay: reduceMotion ? 0 : delay },
  })
  // Viewed alone, a feedback state still needs a pick: the answer when correct, the goose's bait when wrong.
  const selected = picked || (correct ? answer : wrong ? turn.choices.find((c) => !same(c, answer)) ?? '' : '')
  // Opened straight on the correct state, the points earned have not been counted yet, so count them here. A miss never costs points.
  const points = !picked && correct ? rawPoints + pointsEarned : rawPoints
  // The pool line is for a right answer; a miss always sends the card back to pool 1.
  const shownPool = pool
  const poolNote = shownPool === fromPool ? `Stays in pool ${shownPool}` : `Moved to pool ${shownPool}`

  return (
    <div className="flex min-h-full flex-col bg-ink text-cream">
      {/* Scene: the goose makes its claim, the capybara (you) thinks it over */}
      <section className="relative h-[360px] overflow-hidden md:h-[440px]">
        <ArtImage
          file={ART.bgDay}
          label="Hot spring by day"
          className="absolute inset-0 h-full w-full !rounded-none !border-0 object-cover"
          placeholderClassName="!items-end !justify-end"
        />

        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
          <IconButton label="Menu" onClick={props.onMenu}>
            <MenuIcon className="h-5 w-5" />
          </IconButton>
          <PoolMeter pools={pools} reduceMotion={!!reduceMotion} />
          <div
            className="flex h-11 items-center gap-2 rounded-[var(--radius-ui)] bg-ink px-3"
            aria-label={`${points} points`}
          >
            <span className="font-arcade text-sm leading-none text-yuzu">{points}</span>
            <span className="text-sm font-bold text-cream-dim">pts</span>
          </div>
        </div>

        {/* Goose and its speech bubble */}
        <motion.div {...sink(0.05)} initial={false} className="absolute right-3 top-20 h-32 w-32 md:right-[12%]">
          <AnimatePresence initial={false}>
            <motion.div key={correct ? 'sheepish' : 'confident'} {...fade} className="absolute inset-0">
              {correct ? (
                <ArtImage file={ART.gooseSheepish} label="Sheepish goose" className="h-32 w-32 object-contain" />
              ) : (
                <ArtImage file={ART.gooseConfident} label="Confident goose" className="h-32 w-32 object-contain" />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <motion.div
          {...sink(0)}
          initial={false}
          aria-hidden={setDone}
          className="absolute left-4 right-40 top-24 md:left-auto md:right-[calc(12%+9.5rem)] md:w-64"
        >
          <p className="relative rounded-[var(--radius-ui)] bg-cream px-4 py-3 text-base font-bold leading-snug text-ink shadow-press">
            {/* Two lines reserved so the bubble keeps its size from one claim to the next */}
            <span className="block min-h-[2.75em]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={bubbleText} {...swap()} className="line-clamp-6">
                  {bubbleText}
                </motion.span>
              </AnimatePresence>
            </span>
            <span aria-hidden className="absolute -right-2 top-5 h-2 w-2 bg-cream" />
            <span aria-hidden className="absolute -right-4 top-7 h-2 w-2 bg-cream" />
          </p>
        </motion.div>

        {/* The player */}
        <motion.div {...sink(0.1)} initial={false} className="absolute bottom-0 left-6 h-28 w-36 md:left-[12%]">
          <AnimatePresence initial={false}>
            <motion.div key={correct ? 'happy' : 'thinking'} {...fade} className="absolute inset-0">
              {correct ? (
                <ArtImage file={ART.capybaraHappy} label="Happy capybara" className="h-28 w-36 object-contain" />
              ) : (
                <ArtImage file={ART.capybaraThinking} label="Capybara thinking" className="h-28 w-36 object-contain" />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col overflow-hidden px-4 pb-6 pt-5 md:max-w-2xl">
        <AnimatePresence mode="wait" initial={false}>
          {setDone ? (
            <SetSummary
              key="pools"
              pools={pools}
              points={points}
              setNumber={setNumber}
              reduceMotion={!!reduceMotion}
              onContinue={props.onContinue}
              onStop={props.onStop}
            />
          ) : (
      <motion.div
        key="quiz"
        exit={reduceMotion ? { opacity: 0 } : { y: 48, opacity: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="flex flex-1 flex-col"
      >
        {/* Three lines reserved so the answers never shift; the question sits centred in that space */}
        <h1 className="flex min-h-[4.125em] items-center justify-center text-center text-2xl font-extrabold leading-snug text-balance">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={turn.card.question} {...swap()} className="block w-full">
              {turn.card.question}
            </motion.span>
          </AnimatePresence>
        </h1>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
          {turn.choices.map((choice, i) => {
            const isAnswer = same(choice, answer)
            const isPicked = choice === selected
            const missed = answered && isPicked && !isAnswer
            const look = !answered
              ? 'bg-pine text-cream hover:brightness-110'
              : isAnswer
                ? 'bg-teal text-cream'
                : missed
                  ? 'bg-pine text-cream outline-[3px] -outline-offset-[3px] outline-lantern'
                  : 'bg-pine/60 text-cream-dim'
            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => props.onChoose?.(choice)}
                aria-label={answered ? `${choice}${isAnswer ? ', correct answer' : ''}${missed ? ', your pick' : ''}` : undefined}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-[var(--radius-ui)] px-5 py-3 text-left text-lg font-bold leading-snug transition-[filter,background-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu disabled:cursor-default ${look}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={`${turn.card.question}:${choice}`} {...swap(0.04 * i)}>
                    {choice}
                  </motion.span>
                </AnimatePresence>
                <AnimatePresence initial={false}>
                  {answered && isAnswer && (
                    <motion.span key="check" {...fade} className="shrink-0">
                      <CheckIcon className="h-5 w-5" />
                    </motion.span>
                  )}
                  {missed && (
                    <motion.span key="cross" {...fade} className="shrink-0">
                      <CrossIcon className="h-4 w-4 text-lantern" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            )
          })}
        </div>

        {/* Feedback has its own reserved row, so it appears and leaves without pushing anything */}
        <div role="status" aria-live="polite" className="mt-4 min-h-8">
          <AnimatePresence initial={false}>
          {answered && (
            <motion.div key={`${turn.card.question}:${state}`} {...swap()}>
              {correct ? (
                <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-center">
                  {pointsEarned > 0 && (
                    <p className="font-arcade text-xl leading-none text-yuzu">+{pointsEarned} points</p>
                  )}
                  <p className="text-base font-bold text-cream-dim">{poolNote}</p>
                </div>
              ) : (
                <p className="text-center text-lg font-bold leading-snug text-cream">
                  Back to pool 1. It'll come back soon.
                </p>
              )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export const args = {
  state: 'asking',
  selected: '',
  points: 40,
  pointsEarned: 10,
  pool: 2,
  fromPool: 1,
  setNumber: 1,
  pools: { cold: 6, warm: 0, hot: 0 },
  turn: {
    card: { question: 'Which gas do plants take in for photosynthesis?', answer: 'Carbon dioxide' },
    choices: ['Carbon dioxide', 'The Sun', 'Eight', 'Ice'],
    gooseClaim: "Honk. It's the Sun, obviously.",
  },
}

export const argTypes = {
  state: { control: 'radio', options: ['asking', 'correct', 'wrong', 'pools'] },
  setNumber: { control: 'number' },
  selected: { control: 'select', options: ['', 'Carbon dioxide', 'The Sun', 'Eight', 'Ice'] },
  points: { control: 'number' },
  pointsEarned: { control: 'number' },
  fromPool: { control: 'radio', options: [1, 2, 3] },
  pool: { control: 'radio', options: [1, 2, 3] },
}

function same(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase()
}

/** Three small pools: every card starts in pool 1 and climbs to pool 3. */
function PoolMeter({ pools, reduceMotion }: { pools: Pools; reduceMotion: boolean }) {
  // Same colours as the end-of-set pools, so the two read as one system.
  const items = [
    { n: 1, count: pools.cold, tile: 'bg-cream-dim' },
    { n: 2, count: pools.warm, tile: 'bg-teal' },
    { n: 3, count: pools.hot, tile: 'bg-yuzu' },
  ]
  return (
    <div
      role="status"
      className="flex h-11 items-center gap-3 rounded-[var(--radius-ui)] bg-ink px-3"
      aria-label={`Cards by pool: ${pools.cold} in pool 1, ${pools.warm} in pool 2, ${pools.hot} in pool 3`}
    >
      {items.map((p) => (
        <span key={p.n} className="flex items-center gap-1.5" title={`Pool ${p.n}`} aria-hidden>
          <span className={`h-2.5 w-2.5 ${p.tile}`} />
          {/* A changed count pops once, so you can see a card move */}
          <motion.span
            key={p.count}
            initial={reduceMotion ? false : { scale: 1.35, color: 'var(--color-yuzu)' }}
            animate={{ scale: 1, color: 'var(--color-cream)' }}
            transition={{ duration: 0.25, ease: EASE }}
            className="inline-block min-w-[1ch] text-sm font-bold leading-none text-cream"
          >
            {p.count}
          </motion.span>
        </span>
      ))}
    </div>
  )
}

type SummaryProps = {
  pools: Pools
  points: number
  setNumber: number
  reduceMotion: boolean
  onContinue?: () => void
  onStop?: () => void
}

/** End of a set: how many questions sit in each of the three pools, then carry on or rest. */
function SetSummary({ pools, points, setNumber, reduceMotion, onContinue, onStop }: SummaryProps) {
  const total = pools.cold + pools.warm + pools.hot
  const rows = [
    { n: 1, label: 'Still learning', count: pools.cold, tile: 'bg-cream-dim' },
    { n: 2, label: 'Getting warm', count: pools.warm, tile: 'bg-teal' },
    { n: 3, label: 'Learned', count: pools.hot, tile: 'bg-yuzu' },
  ]
  const rise = (i: number) =>
    reduceMotion
      ? {}
      : {
          initial: { y: 24, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          transition: { duration: 0.25, ease: EASE, delay: 0.15 + i * 0.05 },
        }

  return (
    <motion.section aria-labelledby="set-title" className="flex flex-1 flex-col" exit={{ opacity: 0 }}>
      <motion.div {...rise(0)}>
        <h1 id="set-title" className="text-2xl font-extrabold leading-snug">
          Set {setNumber} done
        </h1>
        <p className="mt-1 text-base text-cream-dim">
          {total} questions · {points} points
        </p>
      </motion.div>

      <ol className="mt-6 space-y-5">
        {rows.map((r, i) => (
          <motion.li key={r.n} {...rise(i + 1)} className="flex items-center gap-4">
            <span className="w-14 shrink-0 font-arcade text-2xl leading-none text-cream">{r.count}</span>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold leading-tight">
                Pool {r.n} <span className="font-bold text-cream-dim">· {r.label}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1" aria-hidden>
                {Array.from({ length: r.count }).map((_, k) => (
                  <span key={k} className={`h-3 w-3 ${r.tile}`} />
                ))}
                {r.count === 0 && <span className="h-3 w-3 border-2 border-pine" />}
              </div>
            </div>
          </motion.li>
        ))}
      </ol>

      <motion.div {...rise(4)} className="mt-auto flex flex-col items-center gap-2 pt-8">
        <ChunkyButton onClick={onContinue} className="!min-h-14 !px-8 !text-xl">
          <PlayIcon className="h-6 w-6" />
          Continue
        </ChunkyButton>
        <button
          type="button"
          onClick={onStop}
          className="min-h-11 px-2 text-base font-bold text-cream-dim underline-offset-4 transition-colors duration-150 hover:text-cream hover:underline focus-visible:outline-2 focus-visible:outline-yuzu"
        >
          Done for today
        </button>
      </motion.div>
    </motion.section>
  )
}
