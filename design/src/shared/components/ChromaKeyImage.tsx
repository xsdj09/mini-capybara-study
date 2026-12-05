import React, { useEffect, useState } from 'react'

import { keyMagenta } from './ChromaKeyVideo'

type Props = {
  src: string
  alt: string
  className?: string
}

/** Cache so each keyed picture is processed once, however many places show it. */
const keyed = new Map<string, string>()

/**
 * Shows a picture drawn on a magenta screen with the screen removed. The image is keyed
 * once on a canvas and shown as a transparent PNG; while that runs, the box stays empty.
 */
export function ChromaKeyImage({ src, alt, className = '' }: Props) {
  const [out, setOut] = useState(() => keyed.get(src) ?? '')

  useEffect(() => {
    if (keyed.has(src)) {
      setOut(keyed.get(src)!)
      return
    }
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) throw new Error('no canvas')
        ctx.drawImage(img, 0, 0)
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
        keyMagenta(data.data)
        ctx.putImageData(data, 0, 0)
        const url = canvas.toDataURL('image/png')
        keyed.set(src, url)
        if (!cancelled) setOut(url)
      } catch {
        // The host refused canvas access: show the picture as it is rather than nothing.
        if (!cancelled) setOut(src)
      }
    }
    img.onerror = () => {
      if (!cancelled) setOut(src)
    }
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src])

  if (!out) return <span aria-label={alt} role="img" className={`inline-block ${className}`} />
  return <img src={out} alt={alt} draggable={false} className={`pixelated select-none ${className}`} />
}
