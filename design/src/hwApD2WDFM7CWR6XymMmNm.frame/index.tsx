import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { ART, ART_AVAILABLE, ART_BASE } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { ChunkyButton } from '../shared/components/ChunkyButton'

type Props = Partial<typeof args> & {
  onGiftPond?: () => void
  onNewDeck?: () => void
}

export default function ClosingScreen(props: Props) {
  const { learned, points } = { ...args, ...props }
  const reduceMotion = useReducedMotion()
  const [videoFailed, setVideoFailed] = useState(false)
  // The loop plays only when its file is in /art and motion is welcome; otherwise the still holds the scene.
  const playVideo = ART_AVAILABLE.includes(ART.closingLoop) && !videoFailed && !reduceMotion

  // Quiet arrival: each line fades up in turn, nothing bounces.
  const rise = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, delay, ease: [0.23, 1, 0.32, 1] as const },
  })

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-ink text-cream">
      {/* Night scene, edge to edge */}
      <div className="absolute inset-0">
        {playVideo ? (
          <video
            src={`${ART_BASE}${ART.closingLoop}`}
            poster={ART_AVAILABLE.includes(ART.closingStill) ? `${ART_BASE}${ART.closingStill}` : undefined}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            onError={() => setVideoFailed(true)}
            className="pixelated h-full w-full object-cover"
          />
        ) : (
          <ArtImage
            file={ART.closingStill}
            label="Valley at night"
            className="h-full w-full !rounded-none !border-0 object-cover"
            placeholderClassName="!items-start !justify-start !pt-6 !pl-6"
          />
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
        className="relative mx-auto flex w-full max-w-sm gap-3 px-6 pb-10"
      >
        {/* Hidden until there is a gift screen to open */}
        {props.onGiftPond && (
          <ChunkyButton variant="secondary" onClick={props.onGiftPond} className="!min-h-11 flex-1 !text-sm">
            Gift pond
          </ChunkyButton>
        )}
        <ChunkyButton variant="secondary" onClick={props.onNewDeck} className="!min-h-11 flex-1 !text-sm">
          New deck
        </ChunkyButton>
      </motion.nav>
    </div>
  )
}

export const args = {
  learned: 4,
  points: 80,
}

export const argTypes = {
  learned: { control: 'number' },
  points: { control: 'number' },
}
