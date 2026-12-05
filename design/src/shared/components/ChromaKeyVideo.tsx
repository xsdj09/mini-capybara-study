import React, { useEffect, useRef } from 'react'

type Crop = { x: number; y: number; width: number; height: number }

type Props = {
  src: string
  /** The part of the source frame to keep, in source pixels. Defaults to the whole frame. */
  crop?: Crop
  /** Scale of the drawn canvas relative to the crop, to keep the per-frame work small. */
  scale?: number
  className?: string
  label?: string
  /**
   * 'magenta' keys a pure magenta screen. 'auto' samples the screen colour from the
   * first frame's corners and keys out anything close to it, for pinks and other screens.
   */
  keyColor?: 'magenta' | 'auto'
  /** Loop the clip. Defaults to true. */
  loop?: boolean
}

/**
 * Plays a video shot on a magenta screen with the screen keyed out, drawn frame
 * by frame onto a canvas. Magenta pixels go clear; magenta pixels darkened by a
 * cast shadow become a soft black shadow; edge pixels get their magenta spill removed.
 */
export function ChromaKeyVideo({ src, crop, scale = 0.7, className, label, keyColor = 'magenta', loop = true }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sampled = useRef<[number, number] | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let stopped = false
    let handle = 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasVfc = 'requestVideoFrameCallback' in video

    const draw = () => {
      if (video.readyState < 2 || !video.videoWidth) return
      const c = crop ?? { x: 0, y: 0, width: video.videoWidth, height: video.videoHeight }
      const w = Math.max(1, Math.round(c.width * scale))
      const h = Math.max(1, Math.round(c.height * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(video, c.x, c.y, c.width, c.height, 0, 0, w, h)
      const frame = ctx.getImageData(0, 0, w, h)
      if (keyColor === 'auto') {
        if (!sampled.current) sampled.current = sampleCorners(frame.data, w, h)
        keyNear(frame.data, sampled.current)
      } else {
        keyMagenta(frame.data)
      }
      ctx.putImageData(frame, 0, 0)
    }

    const loop = () => {
      if (stopped) return
      draw()
      if (hasVfc) {
        handle = (video as VideoWithFrameCallback).requestVideoFrameCallback(loop)
      } else {
        handle = requestAnimationFrame(loop)
      }
    }

    const start = () => {
      if (reduceMotion) {
        video.pause()
        draw()
        return
      }
      loop()
    }

    video.muted = true
    if (video.readyState >= 2) start()
    else video.addEventListener('loadeddata', start, { once: true })
    if (!reduceMotion) video.play().catch(() => {})

    return () => {
      stopped = true
      video.removeEventListener('loadeddata', start)
      if (hasVfc) (video as VideoWithFrameCallback).cancelVideoFrameCallback(handle)
      else cancelAnimationFrame(handle)
    }
  }, [src, crop?.x, crop?.y, crop?.width, crop?.height, scale, keyColor])

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        crossOrigin="anonymous"
        autoPlay
        muted
        loop={loop}
        playsInline
        preload="auto"
        aria-hidden
        className="pointer-events-none absolute h-px w-px opacity-0"
      />
      <canvas
        ref={canvasRef}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={className}
        style={crop ? { aspectRatio: `${crop.width} / ${crop.height}` } : undefined}
      />
    </>
  )
}

type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback: (cb: () => void) => number
  cancelVideoFrameCallback: (handle: number) => void
}

/** A pixel's colour without its brightness (Cb, Cr), so shading on the screen still keys. */
function chroma(r: number, g: number, b: number): [number, number] {
  return [-0.1687 * r - 0.3313 * g + 0.5 * b, 0.5 * r - 0.4187 * g - 0.0813 * b]
}

/** The screen colour, averaged from a small patch in each corner of the frame. */
function sampleCorners(d: Uint8ClampedArray, w: number, h: number): [number, number] {
  const n = Math.max(2, Math.round(Math.min(w, h) * 0.03))
  let cb = 0
  let cr = 0
  let count = 0
  for (const [x0, y0] of [[0, 0], [w - n, 0], [0, h - n], [w - n, h - n]]) {
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        const i = (y * w + x) * 4
        const [a, b] = chroma(d[i], d[i + 1], d[i + 2])
        cb += a
        cr += b
        count++
      }
    }
  }
  return [cb / count, cr / count]
}

/** Keys out every pixel whose colour is close to the sampled screen, softening the edge and pulling out its spill. */
function keyNear(d: Uint8ClampedArray, key: [number, number]) {
  const HARD = 22
  const SOFT = 46
  const len = Math.hypot(key[0], key[1]) || 1
  const ux = key[0] / len
  const uy = key[1] / len
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]
    const g = d[i + 1]
    const b = d[i + 2]
    const [cb, cr] = chroma(r, g, b)
    const dist = Math.hypot(cb - key[0], cr - key[1])
    if (dist < HARD) {
      d[i + 3] = 0
      continue
    }
    if (dist < SOFT) {
      d[i + 3] = Math.round((255 * (dist - HARD)) / (SOFT - HARD))
      // Remove the part of the colour that leans towards the screen.
      const lean = Math.max(0, cb * ux + cr * uy) * (1 - (dist - HARD) / (SOFT - HARD))
      const sCb = ux * lean
      const sCr = uy * lean
      d[i] = r - 1.402 * sCr
      d[i + 1] = g + 0.344 * sCb + 0.714 * sCr
      d[i + 2] = b - 1.772 * sCb
    }
  }
}

/** Keys out a magenta screen in place on RGBA pixel data. */
export function keyMagenta(d: Uint8ClampedArray) {
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]
    const g = d[i + 1]
    const b = d[i + 2]
    const max = r > g ? (r > b ? r : b) : g > b ? g : b
    const spill = (r < b ? r : b) - g
    // How magenta the pixel is, independent of how bright it is.
    const hue = spill / (max || 1)

    if (hue >= 0.5) {
      // Screen colour. Bright = clear; darkened by a shadow = soft black.
      const dark = (230 - max) / 230
      d[i] = 0
      d[i + 1] = 0
      d[i + 2] = 0
      d[i + 3] = dark > 0 ? Math.min(255, dark * 0.75 * 255) : 0
      continue
    }

    if (hue > 0.15) {
      // Edge pixel: pull the magenta spill out, fade towards the screen.
      d[i] = r - spill * 0.8
      d[i + 2] = b - spill
      if (hue > 0.3) d[i + 3] = 255 * (1 - (hue - 0.3) / 0.2)
    }
  }
}
