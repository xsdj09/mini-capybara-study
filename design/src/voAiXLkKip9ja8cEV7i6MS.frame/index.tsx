import React from 'react'

import { ART } from '../shared/art'
import { ArtImage } from '../shared/components/ArtImage'
import { CapybaraMascot } from '../shared/components/CapybaraMascot'
import { GooseMascot } from '../shared/components/GooseMascot'
import { TriangleIcon } from '../shared/components/PixelIcons'

export type StudyMode = 'mcq' | 'flashcards'

type Props = Partial<typeof args> & {
  onChoose?: (mode: StudyMode) => void
  onBack?: () => void
}

export default function ChooseMode(props: Props) {
  const { highlighted } = { ...args, ...props }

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

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-10 pt-4">
        <h1 className="text-2xl font-extrabold leading-tight">How do you want to study?</h1>
        {/* Multiple choice sits in the top half of the space, flashcards in the bottom half */}
        <div className="mt-4 grid flex-1 grid-rows-2 gap-8">
          {MODES.map((m) => (
            <div
              key={m.id}
              // Flashcards sits about 2cm (76px) above the middle of its half.
              className={`flex flex-col justify-center ${m.id === 'flashcards' ? '-translate-y-[76px]' : ''}`}
            >
            <button
              key={m.id}
              type="button"
              onClick={() => props.onChoose?.(m.id)}
              className={`group flex w-full flex-col items-center gap-3 rounded-[var(--radius-ui)] bg-pine px-5 py-5 text-center transition-[filter,outline-color] duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu ${
                highlighted === m.id ? 'outline-2 outline-yuzu' : ''
              }`}
            >
              {m.id === 'flashcards' ? (
                <CapybaraMascot thinking label={m.artLabel} className="w-32" />
              ) : (
                <GooseMascot label={m.artLabel} className="h-32 w-32" />
              )}
              <span className="block">
                <span className="flex items-center justify-center gap-2 text-xl font-extrabold leading-tight">
                  {m.title}
                  <TriangleIcon className="h-4 w-4 shrink-0 text-cream-dim transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-yuzu" />
                </span>
                <span className="mx-auto mt-1 block max-w-[18rem] text-base leading-snug text-cream-dim">{m.detail}</span>
              </span>
            </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export const args = {
  highlighted: '',
}

export const argTypes = {
  highlighted: { control: 'radio', options: ['', 'mcq', 'flashcards'] },
}

const MODES: { id: StudyMode; title: string; detail: string; art: string; artLabel: string }[] = [
  {
    id: 'mcq',
    title: 'Multiple choice',
    detail: 'Four answers, customizable. Pick the right one!!',
    art: ART.gooseConfident,
    artLabel: 'Goose',
  },
  {
    id: 'flashcards',
    title: 'Flashcards',
    detail: 'Think through the questions, then flip and check yourself.',
    art: ART.capybaraIdle,
    artLabel: 'Capybara',
  },
]
