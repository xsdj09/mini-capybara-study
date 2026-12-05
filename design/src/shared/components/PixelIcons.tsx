import React from 'react'

/** Pixel icons on a 16-unit grid: 2px square strokes, crisp edges, solid colour only. */
type IconProps = { className?: string }

function Svg({ className = 'h-4 w-4', children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      strokeLinejoin="miter"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function PlayIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 2h2v2h2v2h2v2h-2v2h-2v2h-2z" fill="currentColor" stroke="none" />
      <path d="M4 12h2" />
    </Svg>
  )
}

export function DeckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 2h9v9" />
      <rect x="2" y="5" width="9" height="9" />
    </Svg>
  )
}

export function CopyIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 11V2h9" />
      <rect x="5" y="5" width="9" height="9" />
    </Svg>
  )
}

export function CheckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 8h2v2h2v2h2v-2h2v-2h2v-2h2" />
    </Svg>
  )
}

export function CrossIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Svg>
  )
}

export function LanternIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 1h4" />
      <rect x="4" y="4" width="8" height="8" />
      <path d="M8 4v8M6 15h4" />
    </Svg>
  )
}

export function MenuIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 4h12M2 8h12M2 12h12" />
    </Svg>
  )
}

export function SoundIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 6h3l3-3v10l-3-3H2z" fill="currentColor" stroke="none" />
      <path d="M11 6v4M14 4v8" />
    </Svg>
  )
}

export function SlidersIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 4h12M2 12h12" />
      <rect x="4" y="2" width="2" height="4" fill="currentColor" />
      <rect x="10" y="10" width="2" height="4" fill="currentColor" />
    </Svg>
  )
}

export function TriangleIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 3h2v2h2v2h2v2h-2v2h-2v2h-2z" fill="currentColor" stroke="none" />
    </Svg>
  )
}
