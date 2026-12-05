import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { ART, artSrc } from '../shared/art'
import gooseStill from '../shared/assets/goose-still.png'
import { ArtImage } from '../shared/components/ArtImage'
import { ChunkyButton } from '../shared/components/ChunkyButton'
// @ts-ignore: plain JavaScript module
import { loadSky, pickSky, saveSky } from '../shared/sky.js'

type Props = Partial<typeof args> & {
  onSave?: () => void
  onShare?: () => void
  onBack?: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const

export default function YourGoose(props: Props) {
  const { worn, owned, cardsLearned, points, date, sky: skyArg } = { ...args, ...props }
  const reduceMotion = !!useReducedMotion()
  // The card's backdrop, picked on the slider under it and remembered on this device.
  const [chosen, setChosen] = useState<string>(() => loadSky() ?? skyArg)
  // Backdrops whose image would not load; they are no longer offered.
  const [broken, setBroken] = useState<string[]>([])
  const skies = SKIES.flatMap((s) => {
    const src = artSrc(s.file)
    return src && !broken.includes(s.id) ? [{ ...s, src }] : []
  })
  const sky: string = pickSky(chosen, skies.map((s) => s.id))
  const skyIndex = skies.findIndex((s) => s.id === sky)
  const setSky = (id: string) => {
    setChosen(id)
    saveSky(id)
  }
  // Only gifts the player owns can be worn.
  const wearing = (id: string) => worn.includes(id) && owned.includes(id)
  const gifts = owned.length

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-6 bg-valley px-4 py-8 text-cream">
      {/* The shareable card: everything inside this box is the image */}
      <motion.figure
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: EASE }}
        aria-label="Your goose card"
        className="relative isolate flex h-[460px] w-full max-w-[340px] flex-col border-[3px] border-yuzu bg-ink shadow-[0_6px_0_0_#0b1511]"
      >
        {/* The valley at the chosen time of day, kept quiet so the goose leads; crossfades on change */}
        {skies.map((s) => (
          <img
            key={s.id}
            src={s.src}
            data-sky={s.id}
            data-shown={s.id === sky}
            onError={() => setBroken((b) => [...b, s.id])}
            alt=""
            aria-hidden
            draggable={false}
            className={`pixelated absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${s.position} ${s.id === sky ? 'opacity-60' : 'opacity-0'}`}
          />
        ))}
        {/* The ground: the scene fades down into ink under the goose's feet, so the stats always read */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-[linear-gradient(to_bottom,transparent,color-mix(in_srgb,var(--color-ink)_85%,transparent)_45%,var(--color-ink))]"
        />

        {/* Pixel corners: the border steps in at each corner instead of rounding */}
        <PixelCorners />

        <header className="flex flex-col items-start gap-2 px-5 pt-5">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream-dim">Mini Capybara Study</p>
          <Ribbon>Your goose</Ribbon>
        </header>

        {/* The goose, dressed only in gifts bought at the pond. Positions are measured off the goose art
            (256px art drawn in a 208px box): head top ~3px, head centred at 47%, neck centred at 48.5% and
            ~39px wide from 46px down, meeting the chest ~72px down. */}
        <div className="flex flex-1 items-end justify-center">
          <div className="relative h-52 w-52">
            {/* Stepped pixel shadow the feet stand on */}
            <span aria-hidden className="absolute bottom-0 left-[47%] h-2 w-24 -translate-x-1/2 translate-y-1/2 bg-ink/60" />
            <span aria-hidden className="absolute bottom-0 left-[47%] h-1 w-32 -translate-x-1/2 translate-y-1/2 bg-ink/40" />
            {wearing('scarf') && (
              <ArtImage
                file={ART.giftScarf}
                label=""
                // The back of the loop: drawn behind the goose so it passes behind the neck.
                className={`${NECKLACE} pointer-events-none`}
                placeholderClassName={SMALL_PLACEHOLDER}
              />
            )}
            <img
              src={gooseStill}
              alt="The goose"
              width={256}
              height={256}
              draggable={false}
              className="pixelated relative h-full w-full select-none object-contain"
            />
            {wearing('scarf') && (
              <ArtImage
                file={ART.giftScarf}
                label="Bean Necklace"
                // The front of the loop, from where it comes round the neck down onto the chest.
                className={`${NECKLACE} [clip-path:inset(30%_0_0_0)]`}
                placeholderClassName={SMALL_PLACEHOLDER}
              />
            )}
            {wearing('hat') && (
              <ArtImage
                file={ART.giftHat}
                label="Straw hat"
                // Mirrored so the brim tips the same way the goose faces; pulled down so the crown of the hat
                // covers the top of the head and the brim rests on the brow.
                className="absolute left-[47%] top-[-22px] h-12 w-[72px] -translate-x-1/2 -scale-x-100 object-contain"
                placeholderClassName={SMALL_PLACEHOLDER}
              />
            )}
            {wearing('crown') && (
              <ArtImage
                file={ART.giftCrown}
                label="Yuzu crown"
                // Sits on top of the hat when both are on.
                className={`absolute left-[47%] h-8 w-11 -translate-x-1/2 object-contain ${wearing('hat') ? 'top-[-44px]' : 'top-[-19px]'}`}
                placeholderClassName={SMALL_PLACEHOLDER}
              />
            )}
          </div>
        </div>

        <figcaption className="px-5 pb-4">
          <p className="whitespace-nowrap text-center text-[13px] font-bold text-cream">
            <Stat value={cardsLearned} unit={cardsLearned === 1 ? 'card learned' : 'cards learned'} />
            <span className="px-1.5 text-cream-dim">·</span>
            <Stat value={points} unit="points" />
            <span className="px-1.5 text-cream-dim">·</span>
            <Stat value={gifts} unit={gifts === 1 ? 'gift' : 'gifts'} />
          </p>
          <p className="mt-1 text-center text-xs font-bold text-cream-dim">{date}</p>
          <p className="mt-3 border-t border-cream-dim/30 pt-3 text-center text-xs font-bold text-cream-dim">
            a quest through three pools of flashcards.
          </p>
        </figcaption>
      </motion.figure>

      {/* Outside the card: not part of the image */}
      <div className="flex w-full max-w-[340px] flex-col gap-4">
        {skies.length > 1 && <div>
          <label htmlFor="goose-sky" className="block text-sm font-bold text-cream-dim">
            Backdrop
          </label>
          <input
            id="goose-sky"
            type="range"
            min={0}
            max={skies.length - 1}
            step={1}
            value={skyIndex}
            aria-valuetext={skies[skyIndex]?.name}
            onChange={(e) => setSky(skies[Number(e.target.value)].id)}
            className="mt-2 h-8 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-yuzu [&::-moz-range-track]:h-2 [&::-moz-range-track]:bg-pine [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:bg-pine [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-yuzu"
          />
          {/* Stop names, each under its notch: first left, middle centred, last right */}
          <div className="mt-1 flex justify-between">
            {skies.map((s) => (
              <button
                key={s.id}
                type="button"
                tabIndex={-1}
                onClick={() => setSky(s.id)}
                className={`text-sm font-extrabold transition-colors duration-150 ${s.id === sky ? 'text-yuzu' : 'text-cream-dim hover:text-cream'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>}
        {(props.onSave || props.onShare) && (
          <div className="flex gap-3">
            {props.onSave && (
              <ChunkyButton onClick={props.onSave} className="flex-1 !px-4">
                Save image
              </ChunkyButton>
            )}
            {props.onShare && (
              <ChunkyButton variant="secondary" onClick={props.onShare} className="min-h-16">
                Share
              </ChunkyButton>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={props.onBack}
          className="mx-auto min-h-11 whitespace-nowrap px-3 text-base font-bold text-cream-dim transition-colors duration-150 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
        >
          ← Back
        </button>
      </div>
    </div>
  )
}

export const args = {
  worn: [],
  owned: [],
  cardsLearned: 4,
  points: 80,
  date: 'December 5, 2026',
  sky: 'night',
}

export const argTypes = {
  worn: { control: 'select', options: [[], ['hat'], ['scarf'], ['crown'], ['hat', 'scarf'], ['scarf', 'crown'], ['hat', 'scarf', 'crown']] },
  owned: { control: 'select', options: [[], ['hat'], ['hat', 'scarf'], ['hat', 'scarf', 'crown']] },
  cardsLearned: { control: 'number' },
  points: { control: 'number' },
  date: { control: 'text' },
  sky: { control: 'radio', options: ['day', 'dusk', 'night'] },
}

/** The three backdrops, in slider order. `position` keeps each scene's valley in view inside the tall card. */
const SKIES = [
  { id: 'day', name: 'Day', file: ART.bgDay, position: 'object-center' },
  { id: 'dusk', name: 'Dusk', file: ART.bgDusk, position: 'object-[50%_45%]' },
  { id: 'night', name: 'Night', file: ART.bgNight, position: 'object-center' },
]

/** The Bean Necklace loop: its hole is wider than the neck, its top passes behind the neck at the throat
 *  and its beads hang onto the chest. Drawn twice, back half behind the goose and front half over it. */
const NECKLACE = 'absolute left-[48.5%] top-[54px] h-14 w-[76px] -translate-x-1/2 object-contain'

/** Gift placeholders are small: shrink their caption so it fits the box. */
const SMALL_PLACEHOLDER = '!p-1 !gap-0 [&>span]:!text-[9px] [&>span]:!leading-tight'

function Stat({ value, unit }: { value: number; unit: string }) {
  return (
    <span>
      <span className="text-yuzu">{value}</span> {unit}
    </span>
  )
}

/** The "YOUR GOOSE" tag: a yuzu strip with a stepped pixel notch cut into its tail. */
function Ribbon({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-flex items-center bg-yuzu py-2 pl-3 pr-5 font-arcade text-[10px] uppercase leading-none text-ink">
      {children}
      <span aria-hidden className="absolute right-0 top-1/2 h-1 w-2 -translate-y-1/2 bg-ink" />
      <span aria-hidden className="absolute right-0 top-1/2 h-3 w-1 -translate-y-1/2 bg-ink" />
    </span>
  )
}

/** Ink squares over each corner of the 3px border, so the frame reads as stepped pixels. */
function PixelCorners() {
  const dot = 'absolute z-10 h-[3px] w-[3px] bg-valley'
  return (
    <>
      <span aria-hidden className={`${dot} -left-[3px] -top-[3px]`} />
      <span aria-hidden className={`${dot} -right-[3px] -top-[3px]`} />
      <span aria-hidden className={`${dot} -bottom-[3px] -left-[3px]`} />
      <span aria-hidden className={`${dot} -bottom-[3px] -right-[3px]`} />
    </>
  )
}
