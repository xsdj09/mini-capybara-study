import React from 'react'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { PlayIcon } from '../shared/components/PixelIcons'

type Props = {
  onPlay?: () => void
  onOwnCards?: () => void
}

export default function TitleScreen(props: Props) {
  return (
    <div className="relative isolate flex min-h-full flex-col overflow-hidden bg-ink text-cream">
      {/* The hot spring, edge to edge */}
      <ArtImage
        file={ART.bgDay}
        label="Hot spring by day"
        className="absolute inset-0 -z-10 h-full w-full !rounded-none !border-0 object-cover"
        placeholderClassName="!items-start !justify-start !pt-4 !pl-4 !text-left"
      />

      {/* Title block in the sky */}
      <header className="px-6 pt-16 text-center md:pt-20">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cream [text-shadow:0_2px_0_var(--color-ink)]">
          Northstar Hot Spring
        </p>
        <h1 className="mt-4 font-arcade text-[30px] uppercase leading-[1.35] text-yuzu [text-shadow:3px_3px_0_var(--color-ink),-1px_-1px_0_var(--color-ink),1px_-1px_0_var(--color-ink),-1px_1px_0_var(--color-ink)] md:text-[44px]">
          Mini
          <br />
          Capybara
          <br />
          Study
        </h1>
        <p className="mx-auto mt-5 max-w-[17rem] text-lg font-bold leading-snug text-cream [text-shadow:0_2px_0_var(--color-ink)]">
          The study app that tells you when to stop.
        </p>
      </header>

      {/* The two of them, standing together */}
      <div className="flex flex-1 items-end justify-center gap-2 px-6 py-6">
        <ArtImage file={ART.capybaraCalm} label="Calm capybara" className="h-28 w-36 object-contain" />
        <ArtImage file={ART.gooseConfident} label="Confident goose" className="h-32 w-28 object-contain" />
      </div>

      {/* One way in, one quieter way in */}
      <nav aria-label="Start" className="mx-auto flex w-full max-w-sm flex-col gap-3 px-6">
        <button
          type="button"
          onClick={props.onPlay}
          className="inline-flex min-h-[68px] items-center justify-center gap-3 border-[3px] border-ink bg-yuzu font-arcade text-lg text-ink shadow-press transition-[transform,box-shadow,filter] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:brightness-105 active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          <PlayIcon className="h-5 w-5" />
          PLAY
        </button>
        <button
          type="button"
          onClick={props.onOwnCards}
          className="min-h-12 border-2 border-cream bg-ink/70 px-5 text-base font-bold text-cream transition-colors duration-150 hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yuzu"
        >
          Use my own cards
        </button>
      </nav>

      <footer className="mx-auto mt-8 w-full max-w-sm px-6 pb-6">
        <div aria-hidden className="border-t-2 border-dashed border-cream/40" />
        <p className="mt-3 text-center text-sm text-cream [text-shadow:0_1px_0_var(--color-ink)]">
          everything stays in your browser.
        </p>
      </footer>
    </div>
  )
}
