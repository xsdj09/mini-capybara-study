import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { CheckIcon } from '../shared/components/PixelIcons'

type Gift = { id: string; name: string; price: number; owned: boolean }

type Props = Partial<typeof args> & {
  onBuy?: (giftId: string) => void
  onBack?: () => void
  /** Opens the shareable card of the goose in its gifts. */
  onYourGoose?: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const

export default function GiftPond(props: Props) {
  const { points, gifts, hatTilt } = { ...args, ...props } as typeof args & { gifts: Gift[] }
  const reduceMotion = !!useReducedMotion()
  // The gift just bought: it lifts off its pad and the "+1 for the goose" note shows, then both settle.
  const [justBought, setJustBought] = useState<string | null>(null)

  useEffect(() => {
    if (!justBought) return
    const t = setTimeout(() => setJustBought(null), 1400)
    return () => clearTimeout(t)
  }, [justBought])

  const buy = (id: string) => {
    setJustBought(id)
    props.onBuy?.(id)
  }

  return (
    <div className="relative isolate flex min-h-full flex-col overflow-hidden bg-valley text-cream">
      {/* The valley by day, edge to edge */}
      <ArtImage
        file={ART.bgDay}
        label="Valley by day"
        className="absolute inset-0 -z-10 h-full w-full !rounded-none !border-0 object-cover object-[50%_75%]"
        placeholderClassName="!items-start !justify-end !pb-4 !pl-4 !text-left"
      />

      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-4 pt-4 md:max-w-4xl">
        <button
          type="button"
          onClick={props.onBack}
          className="min-h-11 whitespace-nowrap rounded-[var(--radius-ui)] border-[3px] border-ink bg-ink px-3 text-base font-bold text-cream transition-colors duration-150 hover:text-yuzu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
        >
          ← Back
        </button>
        <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={props.onYourGoose}
          className="min-h-11 whitespace-nowrap rounded-[var(--radius-ui)] border-[3px] border-ink bg-ink px-3 text-base font-bold text-cream transition-colors duration-150 hover:text-yuzu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
        >
          Your goose
        </button>
        <p
          aria-label={`${points} points`}
          className="flex min-h-11 items-center whitespace-nowrap rounded-[var(--radius-ui)] border-[3px] border-ink bg-ink px-3 font-arcade text-xs leading-none text-yuzu shadow-press"
        >
          {points} pts
        </p>
        </div>
      </header>

      <div className="mx-auto mt-3 w-full max-w-md px-4 md:max-w-4xl">
        <div className="rounded-[var(--radius-ui)] bg-ink/85 px-4 py-3">
          <h1 className="text-2xl font-extrabold leading-snug">Gift pond</h1>
          <p className="mt-1 text-base text-cream-dim">Gifts for the goose. Fixed prices, no surprises.</p>
        </div>
      </div>

      {/* The pond sits in the middle of the space left under the title, with its bottom edge kept on screen */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-3 pb-4 pt-3 md:max-w-4xl md:px-4 md:py-8">
        <div className="relative px-6 pb-9 pt-6 md:px-12 md:pb-16 md:pt-12">
          {/* The pond, stepped at the corners: a dark outline, a pine bank with its front wall showing below the
              waterline, then water that darkens in bands toward the middle, with glints drifting across it. */}
          <div aria-hidden className="pond-shape absolute inset-0 bg-ink">
            <div className="pond-shape absolute inset-[4px] bg-pond-wall" />
            <div className="pond-shape absolute inset-x-[4px] top-[4px] bottom-[14px] bg-pond-rim" />
            <div className="pond-shape absolute inset-x-[12px] top-[12px] bottom-[22px] overflow-hidden bg-pond">
              {/* The bank's shadow falling on the water along the far edge */}
              <div className="absolute inset-x-0 top-0 h-4 bg-pond-shade" />
              <div className="absolute inset-x-0 top-4 h-2 bg-pond-shade/50" />
              {/* Deeper water toward the middle */}
              <div className="pond-shape absolute inset-x-[7%] bottom-[10%] top-[16%] bg-pond-deep" />
              <div className="pond-shape absolute inset-x-[18%] bottom-[22%] top-[30%] bg-pond-deeper" />
              {/* Waves drifting both ways, so the pads read as floating on moving water */}
              <div className="pond-waves absolute inset-0 opacity-60" />
              <div className="pond-waves pond-waves-slow absolute inset-0 opacity-35" />
            </div>
          </div>

          <ul className="relative flex flex-col gap-1 md:grid md:grid-cols-3 md:items-start md:gap-4">
            {gifts.map((gift, i) => {
              const lifted = justBought === gift.id
              return (
                <li
                  key={gift.id}
                  className={`flex items-center gap-3 md:flex-col md:items-stretch ${i % 2 ? 'flex-row-reverse md:mt-12' : ''}`}
                >
                  {/* Gift on its lily pad, bobbing on the water */}
                  <motion.div
                    animate={reduceMotion ? { opacity: [1, 0.82, 1] } : { y: [0, -4, 0], rotate: [-1, 1, -1] }}
                    transition={{ duration: 3.2, ease: 'easeInOut', repeat: Infinity, delay: i * 0.8 }}
                    className="relative h-40 w-36 shrink-0 md:mx-auto md:h-56 md:w-[11.5rem]"
                  >
                    {/* The pad's shadow on the water, and a ring spreading out from it */}
                    <span aria-hidden className="absolute -bottom-2 left-3 right-1 h-10 rounded-[50%] bg-pond-deeper/80" />
                    <span
                      aria-hidden
                      className="pond-ripple absolute -bottom-3 -left-1 -right-1 h-14 rounded-[50%] border-2 border-pond-foam"
                      style={{ animationDelay: `${i * 0.7}s` }}
                    />
                    <AnimatePresence>
                      {lifted && (
                        <motion.span
                          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE }}
                          className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-ui)] border-2 border-ink bg-cream px-2 py-1 text-xs font-extrabold text-ink shadow-press"
                        >
                          +1 for the goose
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {/* The pad: the square art is cropped to its middle band so the leaf fills the width */}
                    <ArtImage
                      file={ART.lilyPad}
                      label="Lily pad"
                      className="absolute bottom-0 left-0 h-[4.5rem] w-full object-cover md:h-[5.75rem]"
                    />
                    {/* A soft shadow on the leaf under the floating gift */}
                    <motion.span
                      aria-hidden
                      animate={reduceMotion ? undefined : { scaleX: [1, 0.85, 1], opacity: [0.35, 0.22, 0.35] }}
                      transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, delay: i * 0.4 }}
                      className="absolute bottom-7 left-1/2 -ml-8 h-3 w-16 rounded-[50%] bg-ink opacity-30 md:bottom-9 md:-ml-10 md:h-4 md:w-20"
                    />
                    {/* The gift hovering above the pad */}
                    <div className={`absolute inset-x-0 z-10 flex justify-center ${GIFT_SEAT[gift.id] ?? 'bottom-16'}`}>
                      <motion.div
                        animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                        transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, delay: i * 0.4 }}
                      >
                        <motion.div
                          animate={{ y: lifted && !reduceMotion ? -8 : 0 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          style={gift.id === 'hat' ? { rotate: hatTilt } : undefined}
                        >
                          <ArtImage
                            file={GIFT_ART[gift.id] ?? `gift-${gift.id}.png`}
                            label={gift.name}
                            className={`object-contain ${GIFT_SIZE[gift.id] ?? 'h-24 w-24 md:h-28 md:w-28'}`}
                          />
                        </motion.div>
                      </motion.div>
                    </div>
                  </motion.div>

                  <div className="min-w-0 flex-1 overflow-hidden rounded-[var(--radius-ui)] border-[3px] border-ink bg-ink/90 p-3">
                    <p className="text-base font-extrabold leading-tight">
                      <span className="block">{gift.name}</span>
                      <span className="block text-cream-dim">{gift.price} pts</span>
                    </p>
                    <GiftButton gift={gift} points={points} onBuy={() => buy(gift.id)} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </main>
    </div>
  )
}

export const args = {
  points: 80,
  /** Degrees the straw hat is turned; lower turns it counter-clockwise. */
  hatTilt: 20,
  gifts: [
    { id: 'hat', name: 'Straw hat', price: 250, owned: false },
    { id: 'scarf', name: 'Bean Necklace', price: 250, owned: false },
    { id: 'crown', name: 'Yuzu crown', price: 400, owned: false },
  ],
}

export const argTypes = {
  points: { control: 'number' },
  hatTilt: { control: 'range', min: -45, max: 60, step: 1 },
}

/** Each gift's picture in the art folder. */
const GIFT_ART: Record<string, string> = {
  hat: ART.giftHat,
  scarf: ART.giftScarf,
  crown: ART.giftCrown,
}

/** How high each gift floats: clear of the leaf, with a gap over its shadow. */
const GIFT_SEAT: Record<string, string> = {
  hat: 'bottom-11 md:bottom-14',
  scarf: 'bottom-12 md:bottom-16',
  crown: 'bottom-12 md:bottom-16',
}

/** How big each gift is drawn, large enough to read as sitting on the pad. */
const GIFT_SIZE: Record<string, string> = {
  hat: 'h-24 w-24 md:h-32 md:w-32',
  scarf: 'h-24 w-24 md:h-28 md:w-28',
  crown: 'h-24 w-24 md:h-28 md:w-28',
}



/** Three states: buy when it is affordable, how much is missing when not, owned once bought. */
function GiftButton({ gift, points, onBuy }: { gift: Gift; points: number; onBuy: () => void }) {
  const base =
    'mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] px-2 py-1 text-center text-sm font-extrabold leading-tight'

  if (gift.owned) {
    return (
      <p className={`${base} border-2 border-teal text-cream`}>
        Owned <CheckIcon className="h-4 w-4 text-teal" />
      </p>
    )
  }

  const short = gift.price - points
  if (short > 0) {
    return (
      <button type="button" disabled className={`${base} cursor-not-allowed border-2 border-pine bg-pine text-cream-dim`}>
        Need {short} more
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onBuy}
      className={`${base} border-2 border-ink bg-yuzu text-ink shadow-press transition-[transform,box-shadow,filter] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:brightness-105 active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu`}
    >
      Buy · {gift.price}
    </button>
  )
}
