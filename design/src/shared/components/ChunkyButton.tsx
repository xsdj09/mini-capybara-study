import React from 'react'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

/**
 * Primary: yuzu, pixel lettering, the screen's one raised element; it presses flat on tap.
 * Secondary: flat, cream outline, readable lettering.
 */
export function ChunkyButton({ variant = 'primary', className = '', children, ...rest }: Props) {
  const look =
    variant === 'primary'
      ? 'min-h-16 bg-yuzu px-6 font-arcade text-sm text-ink shadow-press enabled:hover:brightness-105 enabled:active:translate-y-1 enabled:active:shadow-none disabled:bg-pine disabled:text-cream-dim disabled:shadow-none'
      : 'min-h-12 border-2 border-cream-dim px-5 text-base font-bold text-cream enabled:hover:border-cream'

  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-[var(--radius-ui)] leading-none transition-[transform,box-shadow,border-color,filter] duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yuzu disabled:cursor-not-allowed ${look} ${className}`}
    >
      {children}
    </button>
  )
}
