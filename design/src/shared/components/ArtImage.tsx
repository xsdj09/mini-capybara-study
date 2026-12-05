import React, { useState } from 'react'

import { ART_AVAILABLE, ART_BASE, ART_CHROMA, ART_HOSTED } from '../art'
import { ChromaKeyImage } from './ChromaKeyImage'

type Props = {
  /** Exact file name inside the art folder, e.g. "capybara-calm.png". */
  file: string
  /** What the art shows: alt text, and the placeholder's caption. */
  label: string
  className?: string
  /** Extra classes for the placeholder only, e.g. to move its caption out of the way. */
  placeholderClassName?: string
}

/**
 * Loads a picture from the art folder. While it loads, its box pulses as a skeleton;
 * when the file is missing, a labeled placeholder names the file it expects.
 */
export function ArtImage({ file, label, className = '', placeholderClassName = '' }: Props) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const hosted = ART_HOSTED[file]
  const available = !!hosted || ART_AVAILABLE.includes(file)

  if (!available || failed) {
    return (
      <div
        role="img"
        aria-label={`${label}, placeholder for art/${file}`}
        className={`flex flex-col items-center justify-center gap-1 rounded-[var(--radius-ui)] border-2 border-dashed border-cream-dim bg-pine p-3 text-center ${className} ${placeholderClassName}`}
      >
        <span className="text-sm font-bold leading-tight text-cream">{label}</span>
        <span className="text-xs leading-tight text-cream-dim">art/{file}</span>
      </div>
    )
  }

  if (ART_CHROMA.includes(file)) {
    return <ChromaKeyImage src={hosted ?? `${ART_BASE}${file}`} alt={label} className={className} />
  }

  return (
    <img
      src={hosted ?? `${ART_BASE}${file}`}
      alt={label}
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`pixelated select-none ${loaded ? '' : 'animate-pulse bg-pine'} ${className}`}
    />
  )
}
