import { useEffect, useState } from 'react'
import type { BakeryProduct } from '../config/products'
import { renderProductThumbnail } from '../utils/productStudioRenderer'

interface ProductThumbnailProps {
  product: BakeryProduct
  className?: string
}

export function ProductThumbnail({ product, className = '' }: ProductThumbnailProps) {
  const [src, setSrc] = useState<string | null>(product.image ?? null)

  useEffect(() => {
    if (product.image) {
      setSrc(product.image)
      return
    }
    // Render studio thumbnail smoothly on next animation frame
    const raf = window.requestAnimationFrame(() => {
      setSrc(renderProductThumbnail(product))
    })
    return () => window.cancelAnimationFrame(raf)
  }, [product])

  if (!src) {
    return (
      <div
        className={`h-full w-full animate-pulse bg-gradient-to-br from-[#231811] to-[#120D0A] ${className}`}
      />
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
