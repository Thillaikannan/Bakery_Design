import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import type { SceneSequenceConfig } from '../config/brand'

export interface ScrollSequenceHandle {
  setProgress: (progress: number) => void
}

interface ScrollSequenceCanvasProps {
  sequence: SceneSequenceConfig
  priority?: boolean
  className?: string
}

function getFrameUrl(sequence: SceneSequenceConfig, index: number): string {
  const num = String(index + 1).padStart(3, '0')
  return `${sequence.frameFolder}/${sequence.filePrefix}${num}.${sequence.fileExtension}`
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
): void {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return

  const scale = Math.max(canvasWidth / iw, canvasHeight / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = (canvasWidth - dw) * 0.5
  const dy = (canvasHeight - dh) * 0.5

  ctx.clearRect(0, 0, canvasWidth, canvasHeight)
  ctx.drawImage(img, dx, dy, dw, dh)
}

export const ScrollSequenceCanvas = forwardRef<
  ScrollSequenceHandle,
  ScrollSequenceCanvasProps
>(function ScrollSequenceCanvas({ sequence, priority = false, className = '' }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(sequence.frameCount).fill(null)
  )
  const fallbackRef = useRef<HTMLImageElement | null>(null)
  const currentIndexRef = useRef<number>(0)
  const lastDrawnIndexRef = useRef<number>(-1)

  const renderFrame = (index: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const frames = framesRef.current
    let img = frames[index]

    // Nearest loaded frame fallback so scrubbing never blanks out
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < sequence.frameCount; offset++) {
        const prev = frames[index - offset]
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev
          break
        }
        const next = frames[index + offset]
        if (next && next.complete && next.naturalWidth > 0) {
          img = next
          break
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) {
      img = fallbackRef.current
    }

    if (img && img.complete && img.naturalWidth > 0) {
      drawImageCover(ctx, img, canvas.width, canvas.height)
      lastDrawnIndexRef.current = index
    }
  }

  useImperativeHandle(ref, () => ({
    setProgress(progress: number) {
      const clamped = Math.max(0, Math.min(1, progress))
      const targetIndex = Math.round(clamped * (sequence.frameCount - 1))
      currentIndexRef.current = targetIndex
      if (targetIndex !== lastDrawnIndexRef.current) {
        renderFrame(targetIndex)
      }
    },
  }))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        renderFrame(currentIndexRef.current)
      }
    }

    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(canvas)

    return () => observer.disconnect()
  }, [sequence])

  useEffect(() => {
    let cancelled = false
    framesRef.current = new Array(sequence.frameCount).fill(null)
    lastDrawnIndexRef.current = -1

    // Load immediate fallback keyframe first
    const fb = new Image()
    fb.decoding = 'async'
    fb.onload = () => {
      if (!cancelled) {
        fallbackRef.current = fb
        if (lastDrawnIndexRef.current === -1) {
          renderFrame(currentIndexRef.current)
        }
      }
    }
    fb.src = sequence.fallbackImage

    // Load frame 0 + evenly spaced keyframes first, then fill in the rest
    const order: number[] = []
    const stride = priority ? 4 : 6
    for (let i = 0; i < sequence.frameCount; i += stride) order.push(i)
    for (let i = 0; i < sequence.frameCount; i++) {
      if (i % stride !== 0) order.push(i)
    }

    let cursor = 0
    const concurrency = priority ? 6 : 4

    const pump = () => {
      if (cancelled || cursor >= order.length) return
      const frameIndex = order[cursor++]
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (cancelled) return
        framesRef.current[frameIndex] = img
        if (
          frameIndex === currentIndexRef.current ||
          lastDrawnIndexRef.current === -1
        ) {
          renderFrame(currentIndexRef.current)
        }
        pump()
      }
      img.onerror = () => {
        if (!cancelled) pump()
      }
      img.src = getFrameUrl(sequence, frameIndex)
    }

    const startDelay = priority ? 0 : 120
    const timer = window.setTimeout(() => {
      for (let c = 0; c < concurrency; c++) pump()
    }, startDelay)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [sequence, priority])

  return (
    <canvas
      ref={canvasRef}
      aria-label={sequence.label}
      className={`block h-full w-full ${className}`}
    />
  )
})
