// Stand-in for the designed Menu overlay. Replace when the re-export arrives.
import React, { useEffect, useState } from 'react'

// @ts-ignore: plain JavaScript module
import { FLASHCARD_PROMPT } from '../../../logic/src/deck.js'
import { IconButton } from '../shared/components/IconButton'
import { CrossIcon } from '../shared/components/PixelIcons'
import type { Pools } from '../shared/quiz'

type Props = {
  mode: string
  pools: Pools
  onMode: (mode: string) => void
  onNewDeck: () => void
  onClose: () => void
}

const STUDY = [
  { mode: 'mc', label: 'Multiple choice' },
  { mode: 'tf', label: 'True or false' },
  { mode: 'flash', label: 'Flashcards' },
  { mode: 'mix', label: 'Mix' },
]

const TILE =
  'flex min-h-16 flex-col items-center justify-center gap-1 rounded-[var(--radius-ui)] bg-pine px-3 py-2 text-center text-base font-bold text-cream enabled:hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu disabled:cursor-default disabled:text-cream-dim'

export default function Menu({ mode, pools, onMode, onNewDeck, onClose }: Props) {
  const [showPools, setShowPools] = useState(false)
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(FLASHCARD_PROMPT)
      setCopy('copied')
    } catch {
      setCopy('manual') // Clipboard blocked: show the text to copy by hand.
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 overflow-y-auto bg-ink text-cream">
      <div className="mx-auto w-full max-w-md px-4 pb-8 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">Menu</h2>
          <IconButton label="Close menu" onClick={onClose}>
            <CrossIcon className="h-5 w-5" />
          </IconButton>
        </div>

        <h3 className="mt-6 font-arcade text-xs text-yuzu">STUDY</h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {STUDY.map((s) => (
            <button
              key={s.mode}
              type="button"
              aria-pressed={mode === s.mode}
              onClick={() => onMode(s.mode)}
              className={`${TILE} ${mode === s.mode ? 'outline-[3px] -outline-offset-[3px] outline-yuzu' : ''}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <h3 className="mt-8 font-arcade text-xs text-yuzu">VALLEY</h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" aria-expanded={showPools} onClick={() => setShowPools((v) => !v)} className={TILE}>
            Pools
          </button>
          <button type="button" onClick={onNewDeck} className={TILE}>
            New Deck
          </button>
          {['Gift Pond', 'Collection'].map((label) => (
            <button key={label} type="button" disabled className={TILE}>
              {label}
              <span className="rounded-[var(--radius-ui)] border border-cream-dim px-1.5 text-xs">soon</span>
            </button>
          ))}
        </div>
        {showPools && (
          <ul role="status" className="mt-3 space-y-1 rounded-[var(--radius-ui)] bg-pine px-4 py-3 text-base font-bold">
            <li>Pool 1: {pools.cold}</li>
            <li>Pool 2: {pools.warm}</li>
            <li>Pool 3: {pools.hot}</li>
          </ul>
        )}

        <button
          type="button"
          onClick={copyPrompt}
          className="mt-8 min-h-16 w-full rounded-[var(--radius-ui)] bg-yuzu px-4 py-3 text-base font-extrabold text-ink shadow-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          {copy === 'copied' ? 'Prompt copied' : 'Copy Flashcard Prompt'}
        </button>
        {copy === 'manual' && (
          <textarea
            readOnly
            aria-label="Flashcard prompt"
            value={FLASHCARD_PROMPT}
            rows={8}
            onFocus={(e) => e.target.select()}
            className="mt-3 w-full rounded-[var(--radius-ui)] bg-pine px-4 py-3 text-base text-cream"
          />
        )}
      </div>
    </div>
  )
}
