import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import nightStill from '../shared/assets/night-still.webp'
import { ChunkyButton } from '../shared/components/ChunkyButton'

type Props = Partial<typeof args> & {
  onGiftPond?: () => void
  onNewDeck?: () => void
  /** Start the same deck again, every card back in pool 1. */
  onKeepPlaying?: () => void
  /** Close this screen and go back to the title. */
  onExit?: () => void
}

export default function ClosingScreen(props: Props) {
  const { learned, points } = { ...args, ...props }
  const reduceMotion = useReducedMotion()
  const [videoFailed, setVideoFailed] = useState(false)
  // The loop plays when motion is welcome and the browser can play it; otherwise its first frame holds the scene.
  const playVideo = !videoFailed && !reduceMotion

  // Quiet arrival: each line fades up in turn, nothing bounces.
  const rise = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, delay, ease: [0.23, 1, 0.32, 1] as const },
  })

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-ink text-cream">
      {/* Night scene, edge to edge */}
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${nightStill}")` }}>
        {playVideo ? (
          <video
            src={NIGHT_LOOP}
            poster={nightStill}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            onError={() => setVideoFailed(true)}
            className="pixelated h-full w-full object-cover"
          />
        ) : (
          <img src={nightStill} alt="Valley at night" className="pixelated h-full w-full object-cover" />
        )}
        {/* Dusk wash so the cream lettering always reads, whatever the art does */}
        <div aria-hidden className="absolute inset-0 bg-ink/55" />
      </div>

      <main className="relative flex flex-1 flex-col items-center justify-center px-8 text-center">
        <motion.h1
          {...rise(0.15)}
          className="max-w-[16ch] text-3xl font-extrabold leading-tight text-cream md:text-4xl"
        >
          The valley closes for today.
        </motion.h1>
        <motion.p {...rise(0.45)} className="mt-5 text-base font-bold text-cream-dim">
          {learned} {learned === 1 ? 'card' : 'cards'} learned · {points} points
        </motion.p>
      </main>

      <motion.nav
        {...rise(0.75)}
        aria-label="After today"
        className="relative mx-auto flex w-full max-w-sm flex-col gap-3 px-6 pb-10"
      >
        <ChunkyButton onClick={props.onKeepPlaying} className="w-full">
          Keep playing
        </ChunkyButton>
        <p className="-mt-1 text-center text-sm text-cream-dim">Starts the deck again from pool 1</p>
        <div className="grid grid-cols-3 gap-3">
          <ChunkyButton variant="secondary" onClick={props.onGiftPond} className="!min-h-12 !px-2 !text-sm">
            Gift pond
          </ChunkyButton>
          <ChunkyButton variant="secondary" onClick={props.onNewDeck} className="!min-h-12 !px-2 !text-sm">
            New deck
          </ChunkyButton>
          <ChunkyButton variant="secondary" onClick={props.onExit} className="!min-h-12 !px-2 !text-sm">
            Exit
          </ChunkyButton>
        </div>
      </motion.nav>
    </div>
  )
}

/** The valley at night: a 716 × 1284 portrait loop, cropped to fill whatever shape the screen is. */
const NIGHT_LOOP =
  'https://cdn.magicpatterns.com/uploads/fvW7uSp8f1hfcrh8rsMZCe/northstar_Kling%204.0_2026-12-05_19-54-30.mp4'

export const args = {
  learned: 4,
  points: 80,
}

export const argTypes = {
  learned: { control: 'number' },
  points: { control: 'number' },
}
