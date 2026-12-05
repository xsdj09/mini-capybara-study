import React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { ART } from '../shared/art'
import valleyDay from '../shared/assets/valley-day.png'
import { ArtImage } from '../shared/components/ArtImage'
import { CapybaraMascot } from '../shared/components/CapybaraMascot'
import { ChromaKeyVideo } from '../shared/components/ChromaKeyVideo'
import { GooseMascot } from '../shared/components/GooseMascot'
import { ChunkyButton } from '../shared/components/ChunkyButton'
import { IconButton } from '../shared/components/IconButton'
import { CheckIcon, CrossIcon, MenuIcon, PlayIcon } from '../shared/components/PixelIcons'
import { PoolMeter, SetSummary } from '../shared/components/Pools'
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
  const { turn, points: rawPoints, pools, state, selected: picked, pool, fromPool, setNumber, pointsEarned, allMastered, lineIndex } = { ...args, ...props } as typeof args & {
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
  // The goose takes turns between its lines: one set for when you beat it, one for when it fooled you.
  const bubbleText = correct
    ? RIGHT_LINES[lineIndex % RIGHT_LINES.length]
    : wrong
      ? [turn.gooseClaim, ...WRONG_LINES][lineIndex % (WRONG_LINES.length + 1)]
      : turn.gooseClaim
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
    <div className="relative isolate flex min-h-full flex-col overflow-hidden bg-valley text-cream">
      {/* The valley art, lowered so the near edge of the pond (64% down the art) lines up with the
          capybara's feet. It runs on behind the answers into its own dark floor, the page colour. */}
      {/* Sky behind the art, the same blue its own sky starts at */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-20 h-[338px] bg-[linear-gradient(180deg,#5cb0e4,#c0e9e8)] md:h-[414px]" />
      <div aria-hidden className="absolute inset-x-0 top-[338px] -z-10 h-0 md:top-[414px]">
        <img
          src={valleyDay}
          alt=""
          draggable={false}
          className="absolute left-1/2 top-0 h-auto w-[max(100%,960px)] max-w-none -translate-x-1/2 -translate-y-[64%] select-none [image-rendering:pixelated] md:w-[max(100%,1180px)]"
        />
      </div>

      {/* Scene: the goose makes its claim, the capybara (you) thinks it over */}
      {/* The valley art covers the whole scene; anchored at its base, whose solid dark floor is the page colour below */}
      <section className="relative h-[360px] overflow-hidden md:h-[440px]">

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
        <motion.div {...sink(0.05)} initial={false} className="absolute right-1 top-16 h-32 w-32 md:right-[5%]">
          <AnimatePresence initial={false}>
            <motion.div key={correct ? 'sheepish' : 'confident'} {...fade} className="absolute inset-0">
              {correct ? (
                <ArtImage file={ART.gooseSheepish} label="Sheepish goose" className="h-32 w-32 object-contain" />
              ) : (
                <GooseMascot label="Confident goose" className="h-32 w-32" />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <motion.div
          {...sink(0)}
          initial={false}
          aria-hidden={setDone}
          className="absolute left-4 right-36 top-20 md:left-auto md:right-[calc(5%+9.5rem)] md:w-64"
        >
          <p className="relative rounded-[var(--radius-ui)] bg-cream px-4 py-3 text-base font-bold leading-snug text-ink shadow-press">
            {/* Two lines reserved so the bubble keeps its size from one claim to the next */}
            <span className="block min-h-[2.75em]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={bubbleText} {...swap()} className="line-clamp-4">
                  {bubbleText}
                </motion.span>
              </AnimatePresence>
            </span>
            <span aria-hidden className="absolute -right-2 top-5 h-2 w-2 bg-cream" />
            <span aria-hidden className="absolute -right-4 top-7 h-2 w-2 bg-cream" />
          </p>
        </motion.div>

        {/* The player */}
        <motion.div {...sink(0.1)} initial={false} className="absolute bottom-0 left-0 h-40 w-40 md:left-[5%] md:h-48 md:w-48">
          <AnimatePresence initial={false}>
            <motion.div key={correct ? 'happy' : 'thinking'} {...fade} className="absolute inset-0">
              {correct ? (
                // Shot on a pink screen: the screen is keyed out live so the valley shows through.
                <ChromaKeyVideo
                  src={CAPYBARA_HAPPY_VIDEO}
                  keyColor="auto"
                  scale={0.5}
                  label="Happy capybara"
                  // Nudged down past the clip's empty floor so its feet stand on the grass.
                  className="h-40 w-40 translate-y-6 object-contain md:h-48 md:w-48 md:translate-y-7"
                />
              ) : (
                // Mulls it over while the question is open; the bubble pops away once an answer is in.
                <CapybaraMascot thinking={!answered} label="Capybara" className="w-40 md:w-48" />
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
              allMastered={allMastered}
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
        <h1 className="flex min-h-[4.125em] items-center justify-center text-center text-2xl font-extrabold leading-snug text-balance [text-shadow:0_2px_0_var(--color-valley),0_0_8px_var(--color-valley)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={turn.card.question} {...swap()} className="block w-full">
              {turn.card.question}
            </motion.span>
          </AnimatePresence>
        </h1>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {turn.choices.map((choice, i) => {
            const isAnswer = same(choice, answer)
            const isPicked = choice === selected
            const missed = answered && isPicked && !isAnswer
            // Every answer is a pond; its rim carries the feedback: yuzu for right, lantern for your miss.
            const rim = !answered
              ? 'bg-pond-rim group-hover:bg-ink group-focus-visible:bg-yuzu'
              : isAnswer
                ? 'bg-yuzu'
                : missed
                  ? 'bg-lantern'
                  : 'bg-pond-rim'
            const dim = answered && !isAnswer && !missed ? 'opacity-50' : ''
            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => props.onChoose?.(choice)}
                aria-label={answered ? `${choice}${isAnswer ? ', correct answer' : ''}${missed ? ', your pick' : ''}` : undefined}
                className={`group pond-shape relative flex min-h-16 items-center justify-center px-12 py-3 ${turn.choices.length % 2 && i === turn.choices.length - 1 ? 'sm:col-span-2' : ''} text-center text-lg font-extrabold leading-snug text-ink transition-opacity duration-150 focus-visible:outline-none disabled:cursor-default ${dim}`}
              >
                {/* Rim, then the water inside it, with a pixel glint on the surface */}
                <span aria-hidden className={`pond-shape absolute inset-0 transition-colors duration-150 ${rim}`} />
                <span aria-hidden className="pond-shape absolute inset-[4px] bg-pond" />
                <span aria-hidden className="absolute left-6 top-3 h-1 w-5 bg-cream/60" />
                <span aria-hidden className="absolute left-12 top-3 h-1 w-2 bg-cream/60" />
                <span aria-hidden className="absolute bottom-3 right-7 h-1 w-4 bg-pond-rim/40" />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={`${turn.card.question}:${choice}`} {...swap(0.04 * i)} className="relative">
                    {choice}
                  </motion.span>
                </AnimatePresence>
                <AnimatePresence initial={false}>
                  {answered && isAnswer && (
                    <motion.span key="check" {...fade} className="absolute right-5 top-1/2 -translate-y-1/2">
                      <CheckIcon className="h-5 w-5 text-ink" />
                    </motion.span>
                  )}
                  {missed && (
                    <motion.span key="cross" {...fade} className="absolute right-5 top-1/2 -translate-y-1/2">
                      <CrossIcon className="h-4 w-4 text-ink" />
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
  allMastered: false,
  lineIndex: 0,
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
  allMastered: { control: 'boolean' },
  lineIndex: { control: 'number' },
  selected: { control: 'select', options: ['', 'Carbon dioxide', 'The Sun', 'Eight', 'Ice'] },
  points: { control: 'number' },
  pointsEarned: { control: 'number' },
  fromPool: { control: 'radio', options: [1, 2, 3] },
  pool: { control: 'radio', options: [1, 2, 3] },
}

/** The happy capybara, celebrating on a pink screen. */
const CAPYBARA_HAPPY_VIDEO =
  'https://cdn.magicpatterns.com/uploads/iwAMywPGiCbfkCddKgVisP/Copy%20of%20northstar_Kling%204.0_2026-12-05_19-41-40.mp4'

/** What the goose says after a right answer, in turn. */
const RIGHT_LINES = [
  'Honk... fine. You got me.',
  '...I knew that. I was testing you.',
  'I may have been slightly wrong...',
  "Okay, okay, you're right...",
]

/** What the goose says after a wrong answer, in turn after repeating its claim. */
const WRONG_LINES = ['Better luck next time.', 'LOCK INNN']

function same(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase()
}
