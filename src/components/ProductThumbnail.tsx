import { useEffect, useRef, useState } from 'react'
import type { BakeryProduct } from '../config/products'
import {
  getCachedProductThumbnail,
  renderProductThumbnail,
} from '../utils/productStudioRenderer'

interface ProductThumbnailProps {
  product: BakeryProduct
  className?: string
}

// Single async queue so opening Products never blocks the main thread
type QueueTask = () => void
const RENDER_QUEUE: QueueTask[] = []
let queueScheduled = false

function pumpQueue() {
  queueScheduled = false
  const batchSize = 2
  for (let i = 0; i < batchSize; i++) {
    const task = RENDER_QUEUE.shift()
    if (task) task()
  }
  if (RENDER_QUEUE.length > 0) {
    queueScheduled = true
    window.setTimeout(() => {
      window.requestAnimationFrame(pumpQueue)
    }, 12)
  }
}

function enqueueRender(task: QueueTask) {
  RENDER_QUEUE.push(task)
  if (!queueScheduled) {
    queueScheduled = true
    window.setTimeout(() => {
      window.requestAnimationFrame(pumpQueue)
    }, 24)
  }
}

export function ProductThumbnail({ product, className = '' }: ProductThumbnailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [src, setSrc] = useState<string | null>(
    () => product.image ?? getCachedProductThumbnail(product.id)
  )

  useEffect(() => {
    if (product.image) {
      setSrc(product.image)
      return
    }
    const existing = getCachedProductThumbnail(product.id)
    if (existing) {
      setSrc(existing)
      return
    }

    let cancelled = false
    const el = containerRef.current
    if (!el) return

    const triggerRender = () => {
      enqueueRender(() => {
        if (!cancelled) {
          setSrc(renderProductThumbnail(product))
        }
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect()
          triggerRender()
        }
      },
      { rootMargin: '160px' }
    )
    observer.observe(el)

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [product])

  if (!src) {
    return (
      <div
        ref={containerRef}
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2b1033] via-[#1A0B1E] to-[#2e1a12] ${className}`}
      >
        <div className="h-5 w-5 animate-pulse rounded-full bg-[#F2B857]/25" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      className={`h-full w-full object-cover ${className}`}
    />
  )
}
