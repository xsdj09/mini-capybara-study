import React from 'react'

type Props = { label: string; onClick?: () => void; children: React.ReactNode }

/** Square 44px icon button that sits on the scene: solid ink, cream icon, yuzu on hover. */
export function IconButton({ label, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-ui)] bg-ink text-cream transition-colors duration-150 hover:text-yuzu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yuzu"
    >
      {children}
    </button>
  )
}
