import React from 'react'

import gooseStill from '../assets/goose-still.png'
import gooseAnimated from '../assets/goose.webp'

type Props = {
  /** Sizes the square, e.g. "h-32 w-32". */
  className?: string
  label?: string
}

/**
 * The confident goose, idling as a looping pixel-art animation with its magenta
 * screen already keyed out, so it sits straight on whatever is behind it.
 * Reduced motion shows its first frame, still.
 */
export function GooseMascot({ className = 'h-32 w-32', label = 'Confident goose' }: Props) {
  return (
    <picture className="contents">
      <source srcSet={gooseStill} media="(prefers-reduced-motion: reduce)" />
      <img
        src={gooseAnimated}
        alt={label}
        width={256}
        height={256}
        draggable={false}
        className={`pixelated shrink-0 select-none object-contain [image-rendering:pixelated] ${className}`}
      />
    </picture>
  )
}
