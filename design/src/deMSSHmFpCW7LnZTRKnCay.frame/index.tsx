import React from 'react'

type Props = { onBack?: () => void }

export default function Privacy(props: Props) {
  return (
    <div className="flex min-h-full flex-col bg-ink text-cream">
      <div className="mx-auto w-full max-w-md px-4 pt-6">
        <button
          type="button"
          onClick={props.onBack}
          className="min-h-11 text-base font-bold text-cream-dim underline-offset-4 transition-colors duration-150 hover:text-cream hover:underline focus-visible:outline-2 focus-visible:outline-yuzu"
        >
          ← Back
        </button>
      </div>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-6 pb-24">
        <p className="text-xl font-bold leading-relaxed text-cream">
          Everything stays in your browser. No accounts, no tracking, nothing uploaded. Clearing your browser data
          deletes it.
        </p>
      </main>
    </div>
  )
}
