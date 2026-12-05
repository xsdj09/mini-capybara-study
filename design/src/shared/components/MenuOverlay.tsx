import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { CopyIcon, CrossIcon } from './PixelIcons'
import { FLASHCARD_PROMPT } from '../prompt'

export type MenuMode = 'mcq' | 'flashcards'
export type ValleyPlace = 'pools' | 'giftPond' | 'newDeck'

type Props = {
  open: boolean
  onClose?: () => void
  onSelectMode?: (mode: MenuMode) => void
  onSelectPlace?: (place: ValleyPlace) => void
  /** Opens the gift pond. */
  onGiftPond?: () => void
}

/**
 * The game menu: a full-screen sheet that slides in from the right over whatever screen opened it.
 * Study modes on top, places in the valley below, then the flashcard prompt.
 */
export function MenuOverlay({ open, onClose, onSelectMode, onSelectPlace, onGiftPond }: Props) {
  const reduceMotion = useReducedMotion()
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(FLASHCARD_PROMPT)
      setCopied(true)
    } catch {
      setManual(true) // Clipboard blocked: show the text to copy by hand.
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
          animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 z-50 flex flex-col overflow-y-auto bg-ink text-cream"
        >
          <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 pt-4">
            <h2 className="font-arcade text-xl leading-none text-yuzu">MENU</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center border-[3px] border-cream bg-ink text-cream transition-colors duration-150 hover:border-yuzu hover:text-yuzu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
            >
              <CrossIcon className="h-5 w-5" />
            </button>
          </header>

          <main className="mx-auto w-full max-w-md flex-1 px-4 pb-6 pt-8">
            <MenuSection title="Study">
              {STUDY.map((t) => (
                <Tile key={t.id} label={t.label} detail={t.detail} onClick={() => onSelectMode?.(t.id)} primary />
              ))}
            </MenuSection>

            <MenuSection title="Valley" className="mt-8">
              {VALLEY.map((t) => (
                <Tile
                  key={t.id}
                  label={t.label}
                  onClick={() => (t.id === 'giftPond' ? onGiftPond?.() : onSelectPlace?.(t.id))}
                  primary
                />
              ))}
            </MenuSection>

            <button
              type="button"
              onClick={copyPrompt}
              className="mt-8 flex w-full items-center gap-4 border-2 border-dashed border-teal bg-pine px-4 py-4 text-left transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
            >
              <CopyIcon className="h-6 w-6 shrink-0 text-teal" />
              <span className="min-w-0">
                <span className="block text-base font-extrabold leading-tight">
                  {copied ? 'Prompt copied' : 'Copy Flashcard Prompt'}
                </span>
                <span className="mt-1 block text-sm leading-snug text-cream-dim">
                  Paste it into any AI chat with your notes, then paste the cards back here.
                </span>
              </span>
            </button>
            {manual && (
              <textarea
                readOnly
                aria-label="Flashcard prompt"
                value={FLASHCARD_PROMPT}
                rows={8}
                onFocus={(e) => e.target.select()}
                className="mt-3 w-full rounded-[var(--radius-ui)] bg-pine px-4 py-3 text-base text-cream"
              />
            )}
          </main>

          <footer className="mx-auto w-full max-w-md px-4 pb-6">
            <div aria-hidden className="border-t-2 border-dashed border-cream/30" />
            <p className="mt-3 text-center text-sm text-cream-dim">A quest through three pools of flashcards.</p>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function MenuSection({ title, className = '', children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={className}>
      <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-cream-dim">{title}</h3>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  )
}

function Tile({ label, detail, onClick, primary }: { label: string; detail?: string; onClick?: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full flex-col justify-center border-[3px] px-4 text-left ${detail ? 'min-h-20 py-3' : 'min-h-14 py-3'} transition-[filter,border-color,transform] duration-150 ease-out hover:brightness-110 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu ${
        primary ? 'border-ink bg-pine shadow-press hover:border-yuzu' : 'border-pine bg-ink hover:border-cream-dim'
      }`}
    >
      <span className="text-base font-extrabold leading-tight text-cream">{label}</span>
      {detail && <span className="mt-1 text-sm leading-snug text-cream-dim">{detail}</span>}
    </button>
  )
}

const STUDY: { id: MenuMode; label: string; detail: string }[] = [
  { id: 'mcq', label: 'Goose Quiz', detail: 'Four answers, one bluffing goose' },
  { id: 'flashcards', label: 'Flashcards', detail: 'Think, then flip' },
]

const VALLEY: { id: ValleyPlace; label: string }[] = [
  { id: 'pools', label: 'Pools' },
  { id: 'giftPond', label: 'Gift Pond' },
  { id: 'newDeck', label: 'New Deck' },
]
