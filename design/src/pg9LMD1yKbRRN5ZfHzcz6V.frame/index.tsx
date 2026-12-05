import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { riseIn } from '../shared/components/Pools'
import type { Pools as PoolCounts } from '../shared/quiz'

type Props = Partial<typeof args> & { onBack?: () => void }

export default function Pools(props: Props) {
  const { pools, points } = { ...args, ...props } as typeof args & { pools: PoolCounts }
  const reduceMotion = !!useReducedMotion()
  const rise = riseIn(reduceMotion)
  const total = pools.cold + pools.warm + pools.hot

  // Each pool's label sits on its own water in the art: gold at the top, blue in the middle, green at the bottom.
  const rows = [
    { n: 1, label: 'Still learning', count: pools.cold, tile: 'bg-pool-1', ink: 'text-pool-1', top: '79%', left: '46%' },
    { n: 2, label: 'Getting warm', count: pools.warm, tile: 'bg-pool-2', ink: 'text-pool-2', top: '56%', left: '50%' },
    { n: 3, label: 'Learned', count: pools.hot, tile: 'bg-pool-3', ink: 'text-pool-3', top: '34.5%', left: '51%' },
  ]

  return (
    <div className="relative isolate flex h-full min-h-[640px] flex-col overflow-hidden bg-ink text-cream">
      {/* The same valley, dimmed, fills whatever the tall art leaves on wide screens */}
      <img
        src={POOLS_ART}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-40 blur-md"
      />

      {/* The three stacked pools, kept at the art's own shape so each label stays on its water */}
      <div className="absolute inset-y-0 left-1/2 -z-10 aspect-[768/1376] h-full -translate-x-1/2">
        <img
          src={POOLS_ART}
          alt="Three hot spring pools stacked down a valley: a gold pool at the top, a blue pool below it, a green pool at the bottom"
          className="h-full w-full object-cover [image-rendering:pixelated]"
        />
        <ol aria-label="Cards by pool">
          {rows.map((r, i) => (
            <motion.li
              key={r.n}
              {...rise(i + 1)}
              style={{ top: r.top, left: r.left }}
              className="absolute w-max max-w-[78vw] -translate-x-1/2 -translate-y-1/2"
            >
              <div className="flex items-center gap-3 rounded-[var(--radius-ui)] border-2 border-ink bg-ink/85 px-3 py-2 shadow-[0_3px_0_0_rgba(0,0,0,0.45)]">
                <span className={`font-arcade text-2xl leading-none ${r.ink}`}>{r.count}</span>
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-base font-extrabold leading-tight text-cream">
                    Pool {r.n} <span className="font-bold text-cream-dim">· {r.label}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1" aria-hidden>
                    {Array.from({ length: r.count }).map((_, k) => (
                      <span key={k} className={`h-2.5 w-2.5 ${r.tile}`} />
                    ))}
                    {r.count === 0 && <span className="h-2.5 w-2.5 border-2 border-cream-dim" />}
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-6 pt-4 md:max-w-2xl">
        <div className="flex items-center">
          <button
            type="button"
            onClick={props.onBack}
            className="min-h-11 rounded-[var(--radius-ui)] bg-ink/80 px-3 text-base font-bold text-cream underline-offset-4 transition-colors duration-150 hover:bg-ink hover:underline focus-visible:outline-2 focus-visible:outline-yuzu"
          >
            ← Back
          </button>
        </div>

        <motion.div {...rise(0)} className="mt-3 self-start rounded-[var(--radius-ui)] bg-ink/80 px-3 py-2">
          <h1 className="text-2xl font-extrabold leading-snug">Your pools</h1>
          <p className="text-base text-cream-dim">
            {total} {total === 1 ? 'card' : 'cards'} · {points} points
          </p>
        </motion.div>

        <motion.p
          {...rise(4)}
          className="mt-auto rounded-[var(--radius-ui)] bg-ink/85 px-3 py-2 text-sm leading-relaxed text-cream"
        >
          Cards climb a pool when you get them right, and slide back to pool 1 when you miss.
        </motion.p>
      </main>
    </div>
  )
}

export const args = {
  pools: { cold: 1, warm: 2, hot: 1 },
  points: 40,
}

export const argTypes = {
  points: { control: 'number' },
}

const POOLS_ART = 'https://cdn.magicpatterns.com/uploads/72NuBME7qoHYTNtjJfM8L8/adfasdfafd.webp'
