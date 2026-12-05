import React from 'react'
import { motion } from 'framer-motion'

import { ChunkyButton } from './ChunkyButton'
import { PlayIcon } from './PixelIcons'
import type { Pools } from '../quiz'

const EASE = [0.23, 1, 0.32, 1] as const

/** Three small pools: every card starts in pool 1 and climbs to pool 3. */
export function PoolMeter({ pools, reduceMotion }: { pools: Pools; reduceMotion: boolean }) {
  // Same colours as the end-of-set pools, so the two read as one system.
  const items = [
    { n: 1, count: pools.cold, tile: 'bg-pool-1' },
    { n: 2, count: pools.warm, tile: 'bg-pool-2' },
    { n: 3, count: pools.hot, tile: 'bg-pool-3' },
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
  allMastered: boolean
  reduceMotion: boolean
  onContinue?: () => void
  onStop?: () => void
}

/** End of a set: how many questions sit in each of the three pools, then carry on or rest. */
export function SetSummary({ pools, points, setNumber, allMastered, reduceMotion, onContinue, onStop }: SummaryProps) {
  const total = pools.cold + pools.warm + pools.hot
  const rise = riseIn(reduceMotion)

  return (
    <motion.section aria-labelledby="set-title" className="flex flex-1 flex-col" exit={{ opacity: 0 }}>
      <motion.div {...rise(0)}>
        <h1 id="set-title" className="text-2xl font-extrabold leading-snug">
          {allMastered ? 'Every card is in pool 3' : `Set ${setNumber} done`}
        </h1>
        <p className="mt-1 text-base text-cream-dim">
          {allMastered ? 'Do 1 more set to lock them in, then the valley closes for today' : `${total} questions · ${points} points`}
        </p>
      </motion.div>

      <PoolRows pools={pools} reduceMotion={reduceMotion} />

      <motion.div {...rise(4)} className="mt-auto flex flex-col items-center gap-2 pt-8">
        <ChunkyButton onClick={onContinue} className="!min-h-14 !px-8 !text-xl">
          <PlayIcon className="h-6 w-6" />
          {allMastered ? 'Do 1 more set' : 'Continue'}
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

/** The three pools as rows: the count, the pool's name, and one small tile per card. */
export function PoolRows({ pools, reduceMotion }: { pools: Pools; reduceMotion: boolean }) {
  const rise = riseIn(reduceMotion)
  const rows = [
    { n: 1, label: 'Still learning', count: pools.cold, tile: 'bg-pool-1', ink: 'text-pool-1' },
    { n: 2, label: 'Getting warm', count: pools.warm, tile: 'bg-pool-2', ink: 'text-pool-2' },
    { n: 3, label: 'Learned', count: pools.hot, tile: 'bg-pool-3', ink: 'text-pool-3' },
  ]
  return (
    <ol className="mt-6 space-y-5">
      {rows.map((r, i) => (
        <motion.li key={r.n} {...rise(i + 1)} className="flex items-center gap-4">
          <span className={`w-14 shrink-0 font-arcade text-2xl leading-none ${r.ink}`}>{r.count}</span>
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
  )
}

/** Rises a block into place, staggered by its index. */
export function riseIn(reduceMotion: boolean) {
  return (i: number) =>
    reduceMotion
      ? {}
      : {
          initial: { y: 24, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          transition: { duration: 0.25, ease: EASE, delay: 0.15 + i * 0.05 },
        }
}
