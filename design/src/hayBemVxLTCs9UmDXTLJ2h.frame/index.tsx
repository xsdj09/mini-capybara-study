import React, { useEffect, useState } from 'react'

import { ChunkyButton } from '../shared/components/ChunkyButton'
import { PlayIcon } from '../shared/components/PixelIcons'
import { parseDeck, type Card } from '../shared/deck'
import { FLASHCARD_PROMPT } from '../shared/prompt'

type Props = Partial<typeof args> & {
  onStart?: (cards: Card[]) => void
  onTrySample?: () => void
  onOpenPrivacy?: () => void
  onBack?: () => void
}

export default function YourCards(props: Props) {
  const { deckText, minAnswers, mode } = { ...args, ...props }
  const [text, setText] = useState(deckText)
  const [copied, setCopied] = useState(false)

  useEffect(() => setText(deckText), [deckText])
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  const deck = parseDeck(text)
  const missing = Math.max(0, minAnswers - deck.distinctAnswers)
  const ready = missing === 0 && deck.badLines === 0
  const message = deckMessage(deck.cards.length, deck.badLines, missing, minAnswers)

  const copyPrompt = async () => {
    try {
      await navigator.clipboard?.writeText(FLASHCARD_PROMPT)
    } catch {
      /* clipboard can be blocked in previews; still confirm so the flow reads */
    }
    setCopied(true)
  }

  return (
    <div className="flex min-h-full flex-col bg-ink text-cream">
      <div className="mx-auto w-full max-w-md px-4 pt-4">
        <button
          type="button"
          onClick={props.onBack}
          className="min-h-11 text-base font-bold text-cream-dim underline-offset-4 transition-colors duration-150 hover:text-cream hover:underline focus-visible:outline-2 focus-visible:outline-yuzu"
        >
          ← Back
        </button>
      </div>

      {/* The deck: one job, paste cards and start */}
      <main className="mx-auto w-full max-w-md px-4 pb-12 pt-4">
        <p className="text-sm font-bold text-cream-dim">{mode === 'flashcards' ? 'Flashcards' : 'Multiple choice'}</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight">Your cards</h1>
        <p id="deck-help" className="mt-2 text-base leading-relaxed text-cream-dim">
          {mode === 'flashcards'
            ? 'One per line, question then answer, split by a bar. For example: Capital of Peru? | Lima'
            : (
              <>
                One per line, question then answer, split by a bar. The first answer after the question is the correct one.
                For example: Capital of Peru? | Lima | Bean | Vancouver | Rice.{' '}
                <strong className="mt-2 block font-extrabold text-cream">For best results, add 4 answers per question.</strong>
              </>
            )}
        </p>

        <textarea
          id="deck"
          aria-label="Your cards"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby="deck-help deck-status"
          spellCheck={false}
          rows={7}
          className="mt-4 block min-h-48 w-full resize-y rounded-[var(--radius-ui)] bg-pine px-4 py-3 text-base leading-relaxed text-cream focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
        />

        <p
          id="deck-status"
          role="status"
          aria-live="polite"
          className={`mt-3 text-base font-bold ${ready ? 'text-yuzu' : 'text-cream'}`}
        >
          {message}
        </p>

        <ChunkyButton disabled={!ready} onClick={() => props.onStart?.(deck.cards)} className="mt-8 w-full">
          <PlayIcon className="h-5 w-5" />
          Start
        </ChunkyButton>
        <ChunkyButton
          variant="secondary"
          className="mt-4 w-full"
          onClick={() => {
            setText(SAMPLE_DECK)
            props.onTrySample?.()
          }}
        >
          Try the sample deck
        </ChunkyButton>

        <p className="mt-8 text-base leading-relaxed text-cream-dim">
          No cards yet?{' '}
          <button
            type="button"
            onClick={copyPrompt}
            className="font-bold text-cream underline decoration-cream-dim underline-offset-4 transition-colors duration-150 hover:decoration-yuzu focus-visible:outline-2 focus-visible:outline-yuzu"
          >
            {copied ? 'Prompt copied' : 'Copy our flashcard prompt'}
          </button>
          , paste it into any AI chat with your notes, and paste the answer back here.
        </p>
      </main>

      <footer className="mx-auto mt-auto w-full max-w-md border-t border-pine px-4 pb-6 pt-5 text-sm text-cream-dim">
        <p className="leading-relaxed">Everything stays in your browser. No accounts.</p>
        <nav className="mt-1 flex gap-6">
        <button type="button" onClick={props.onOpenPrivacy} className="min-h-11 hover:text-cream hover:underline underline-offset-4">
          Privacy
        </button>
        </nav>
      </footer>
    </div>
  )
}

export const args = {
  deckText: 'Capital of Japan? | Tokyo | Osaka | Kyoto | Totori\nWhat is 7 × 8? | 56 | 49 | 58 | 12',
  minAnswers: 4,
  mode: 'mcq',
}

export const argTypes = {
  deckText: { control: 'text' },
  minAnswers: { control: 'number' },
  mode: { control: 'radio', options: ['mcq', 'flashcards'] },
}

function deckMessage(cards: number, badLines: number, missing: number, min: number) {
  if (badLines > 0) {
    return `${badLines} ${badLines === 1 ? 'line is' : 'lines are'} missing the | between question and answer`
  }
  if (cards === 0) return `Paste ${min} or more cards with different answers to begin`
  if (missing > 0) return `Add ${missing} more different ${missing === 1 ? 'question' : 'questions'}`
  return `${cards} cards ready`
}

const SAMPLE_DECK = [
  'Which gas do plants take in for photosynthesis? | Carbon dioxide',
  'Closest star to Earth? | The Sun',
  'How many legs does a spider have? | Eight',
  'What is frozen water called? | Ice',
  'Which planet is the red planet? | Mars',
  'Largest ocean on Earth? | Pacific',
].join('\n')


