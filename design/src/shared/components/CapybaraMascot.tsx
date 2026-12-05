import React, { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

import { ART, ART_AVAILABLE, ART_BASE, ART_HOSTED } from '../art'
import capyStill from '../assets/capybara-idle-still.png'
import capyAnimated from '../assets/capybara-idle.webp'

/** The live video keying below is kept off: the pre-keyed animation draws in every browser. */
const LIVE_KEYING = false

type Props = {
  /** Shows the thought bubble. Toggle it while the capybara is waiting or loading. */
  thinking?: boolean
  /** Sizes the square card, e.g. "w-32". Height follows the width. */
  className?: string
  label?: string
}

/**
 * The capybara, idling as a looping pixel-art video on a sand card that matches the
 * video's own background, with an HTML thought bubble above and right of its head.
 */
/** The video's background colour (#F2E6CC), and how close a pixel must be to it to be cut out. */
const KEY = [242, 230, 204]
const KEY_HARD = 28 * 28
const KEY_SOFT = 44 * 44
/** Width the frames are keyed at; the canvas scales up crisply, so this stays cheap. */
const KEY_SIZE = 320

/**
 * Cuts out only the sand that touches the frame's edges, by flood-filling inward from
 * the border. The cream belly sits inside the capybara's dark outline, so the fill
 * never reaches it, however close its colour is to the background.
 */
function keyFromEdges(d: Uint8ClampedArray, w: number, h: number) {
  const n = w * h
  const seen = new Uint8Array(n)
  const stack = new Int32Array(n)
  let top = 0
  const distAt = (p: number) => {
    const i = p * 4
    const dr = d[i] - KEY[0]
    const dg = d[i + 1] - KEY[1]
    const db = d[i + 2] - KEY[2]
    return dr * dr + dg * dg + db * db
  }
  const push = (p: number) => {
    if (seen[p]) return
    seen[p] = 1
    if (distAt(p) < KEY_SOFT) stack[top++] = p
  }
  for (let x = 0; x < w; x++) {
    push(x)
    push((h - 1) * w + x)
  }
  for (let y = 0; y < h; y++) {
    push(y * w)
    push(y * w + w - 1)
  }
  while (top > 0) {
    const p = stack[--top]
    const dist = distAt(p)
    // Fringe pixels fade out; pure sand goes fully clear.
    d[p * 4 + 3] = dist < KEY_HARD ? 0 : Math.round((255 * (dist - KEY_HARD)) / (KEY_SOFT - KEY_HARD))
    const x = p % w
    if (x > 0) push(p - 1)
    if (x < w - 1) push(p + 1)
    if (p >= w) push(p - w)
    if (p < n - w) push(p + w)
  }
}

export function CapybaraMascot({ thinking = false, className = 'w-32', label = 'Capybara' }: Props) {
  const reduceMotion = !!useReducedMotion()
  const [videoFailed, setVideoFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const hosted = ART_HOSTED[ART.capybaraIdle]
  const src = hosted ?? (ART_AVAILABLE.includes(ART.capybaraIdle) ? `${ART_BASE}${ART.capybaraIdle}` : null)
  const showVideo = !!src && !videoFailed
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // True once the sand background is being cut out; until then (or if the browser blocks it) the card shows.
  const [keyed, setKeyed] = useState(false)
  const [corsBlocked, setCorsBlocked] = useState(false)

  // Cut the video's sand background out frame by frame, drawing the capybara alone onto a canvas.
  useEffect(() => {
    const v = videoRef.current
    const c = canvasRef.current
    if (!showVideo || !v || !c) return
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    let raf = 0
    let stopped = false
    const draw = () => {
      if (!v.videoWidth) return
      const w = Math.min(KEY_SIZE, v.videoWidth)
      const h = Math.round((w * v.videoHeight) / v.videoWidth)
      if (c.width !== w || c.height !== h) {
        c.width = w
        c.height = h
      }
      ctx.drawImage(v, 0, 0, w, h)
      try {
        const img = ctx.getImageData(0, 0, w, h)
        keyFromEdges(img.data, w, h)
        ctx.putImageData(img, 0, 0)
        setKeyed(true)
      } catch {
        // The video host refused pixel access: keep the sand card behind the plain video.
        stopped = true
        setKeyed(false)
      }
    }
    const loop = () => {
      if (stopped) return
      draw()
      if (!reduceMotion) raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      loop()
    }
    v.addEventListener('loadeddata', start)
    v.addEventListener('seeked', start)
    if (v.readyState >= 2) start()
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      v.removeEventListener('loadeddata', start)
      v.removeEventListener('seeked', start)
    }
  }, [showVideo, reduceMotion, corsBlocked])

  // Reduced motion: hold the video on its first frame.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (reduceMotion) {
      v.pause()
      v.currentTime = 0
    } else {
      v.play().catch(() => {})
    }
  }, [reduceMotion, showVideo, corsBlocked])

  // The bubble stays mounted through its pop-out, then hides.
  const [phase, setPhase] = useState<'hidden' | 'in' | 'out'>(thinking ? 'in' : 'hidden')
  useEffect(() => {
    if (thinking) setPhase('in')
    else setPhase((p) => (p === 'hidden' ? 'hidden' : reduceMotion ? 'hidden' : 'out'))
  }, [thinking, reduceMotion])

  return (
    <div
      role="img"
      aria-label={thinking ? `${label}, thinking` : label}
      className={`relative aspect-square shrink-0 ${className}`}
    >
      {/* The capybara alone, its sand background already cut out of every frame */}
      <picture>
        <source srcSet={capyStill} media="(prefers-reduced-motion: reduce)" />
        <img
          src={capyAnimated}
          alt=""
          width={320}
          height={320}
          draggable={false}
          // Sits low and left so the open space above and right of its head holds the bubble.
          className="pixelated absolute bottom-0 left-0 h-[80%] w-[80%] select-none object-contain"
          style={{ imageRendering: 'pixelated' }}
        />
      </picture>
      {LIVE_KEYING && showVideo ? (
        <>
        <video
          ref={videoRef}
          key={corsBlocked ? 'plain' : 'cors'}
          crossOrigin={corsBlocked ? undefined : 'anonymous'}
          src={reduceMotion ? `${src}#t=0.001` : src}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          // A host without CORS fails the keyed load: retry as a plain video on the sand card.
          onError={() => (corsBlocked ? setVideoFailed(true) : setCorsBlocked(true))}
          // Sits low and left so the open space above and right of its head holds the bubble.
          className={`pixelated absolute bottom-0 left-0 h-[80%] w-[80%] object-contain ${keyed ? 'opacity-0' : ''}`}
          style={{ imageRendering: 'pixelated' }}
        />
        {/* The capybara alone, background cut out */}
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`pixelated absolute bottom-0 left-0 h-[80%] w-[80%] object-contain ${keyed ? '' : 'invisible'}`}
          style={{ imageRendering: 'pixelated' }}
        />
        </>
      ) : null}

      {phase !== 'hidden' && (
        <div
          aria-hidden
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && phase === 'out') setPhase('hidden')
          }}
          className={`absolute inset-0 origin-[60%_36%] ${
            reduceMotion ? '' : phase === 'in' ? 'capy-bubble-in' : 'capy-bubble-out'
          }`}
        >
          {/* The bubble, in the card's top-right corner */}
          <div className="absolute right-[2%] top-[3%] flex h-[20%] w-[40%] items-center justify-center gap-[12%] border-2 border-pine bg-cream">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`block aspect-square w-[12%] bg-pine ${reduceMotion ? '' : `capy-dot capy-dot-${n}`}`}
              />
            ))}
          </div>
          {/* Two square trail bubbles stepping down toward the head */}
          <span className="absolute left-[63%] top-[25%] block aspect-square w-[6%] min-w-[7px] border-2 border-pine bg-cream" />
          <span className="absolute left-[58%] top-[32%] block aspect-square w-[4%] min-w-[5px] border-2 border-pine bg-cream" />
        </div>
      )}
    </div>
  )
}
