import React from 'react'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import sleeperStill from '../shared/assets/sleeper-still.png'
import sleeperAnimated from '../shared/assets/sleeper.webp'
import { MenuOverlay, type MenuMode, type ValleyPlace } from '../shared/components/MenuOverlay'
import { MenuIcon, PlayIcon } from '../shared/components/PixelIcons'

type Props = Partial<typeof args> & {
  onPlay?: () => void
  onOpenMenu?: () => void
  onCloseMenu?: () => void
  onSelectMode?: (mode: MenuMode) => void
  onSelectPlace?: (place: ValleyPlace) => void
  onGiftPond?: () => void
}

export default function TitleScreen(props: Props) {
  const { menuOpen } = { ...args, ...props }
  return (
    <div className="relative isolate flex min-h-full flex-col overflow-hidden bg-ink text-cream">
      {/* The hot spring, edge to edge */}
      <ArtImage
        file={ART.bgTitle}
        label="Jungle valley with turquoise pools"
        className="absolute inset-0 -z-10 h-full w-full !rounded-none !border-0 object-cover"
        placeholderClassName="!items-start !justify-start !pt-4 !pl-4 !text-left"
      />

      {/* Menu, tucked in the corner above the title */}
      <button
        type="button"
        onClick={props.onOpenMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center border-[3px] border-cream bg-ink text-cream shadow-press transition-[transform,box-shadow,color,border-color] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-yuzu hover:text-yuzu active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {/* Title block in the sky */}
      <header className="px-6 pt-16 text-center md:pt-20">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink">
          Northstar Hot Spring
        </p>
        <h1 className="mt-4 font-arcade text-[30px] uppercase leading-[1.35] text-yuzu [text-shadow:3px_3px_0_var(--color-ink),-1px_-1px_0_var(--color-ink),1px_-1px_0_var(--color-ink),-1px_1px_0_var(--color-ink)] md:text-[44px]">
          Mini
          <br />
          Capybara
          <br />
          Study
        </h1>
        <p className="mx-auto mt-5 max-w-[17rem] text-center text-balance text-lg font-extrabold leading-snug text-ink">
          A quest through three pools of flashcards.
        </p>
      </header>

      {/* Room for the sleeper above the button */}
      <div className="min-h-44 flex-1" />

      {/* One way in, with someone asleep on it */}
      <nav aria-label="Start" className="relative mx-auto flex w-full max-w-sm flex-col gap-3 px-6">
        <picture>
          <source srcSet={sleeperStill} media="(prefers-reduced-motion: reduce)" />
          <img
            src={sleeperAnimated}
            alt="Capybara asleep on the play button"
            width={394}
            height={210}
            draggable={false}
            className="pointer-events-none absolute bottom-full left-1/2 z-10 h-auto w-[17rem] -translate-x-1/2 translate-y-[6%] select-none [image-rendering:pixelated]"
          />
        </picture>
        <button
          type="button"
          onClick={props.onPlay}
          className="inline-flex min-h-[68px] items-center justify-center gap-3 border-[3px] border-ink bg-yuzu font-arcade text-lg text-ink shadow-press transition-[transform,box-shadow,filter] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:brightness-105 active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          <PlayIcon className="h-5 w-5" />
          PLAY
        </button>
      </nav>

      <footer className="mx-auto mb-6 mt-8 w-full max-w-sm rounded-[var(--radius-ui)] bg-ink/75 px-6 pb-3 pt-3">
        <div aria-hidden className="border-t-2 border-dashed border-cream/40" />
        <p className="mt-3 text-center text-sm text-cream [text-shadow:0_1px_0_var(--color-ink)]">
          everything stays in your browser.
        </p>
      </footer>

      <MenuOverlay
        open={menuOpen}
        onClose={props.onCloseMenu}
        onSelectMode={props.onSelectMode}
        onSelectPlace={props.onSelectPlace}
        onGiftPond={props.onGiftPond}
      />
    </div>
  )
}

export const args = {
  menuOpen: false,
}

export const argTypes = {
  menuOpen: { control: 'boolean' },
}
