import { useMemo, useState } from 'react'
import {
  BAKERY_PRODUCTS,
  PRODUCT_CATEGORIES,
  type ProductCategoryId,
} from '../config/products'
import { BRAND } from '../config/brand'
import { ProductThumbnail } from './ProductThumbnail'

interface ProductsDrawerProps {
  open: boolean
  cart: Record<string, number>
  onUpdateCart: (productId: string, delta: number) => void
  onClose: () => void
  onProceedToOrder: () => void
}

export function ProductsDrawer({
  open,
  cart,
  onUpdateCart,
  onClose,
  onProceedToOrder,
}: ProductsDrawerProps) {
  const [category, setCategory] = useState<ProductCategoryId>('all')
  const [query, setQuery] = useState('')

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return BAKERY_PRODUCTS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.portion.toLowerCase().includes(q)
      )
    })
  }, [category, query])

  const { itemCount, subtotal } = useMemo(() => {
    let count = 0
    let sum = 0
    for (const item of BAKERY_PRODUCTS) {
      const qty = cart[item.id] ?? 0
      if (qty > 0) {
        count += qty
        sum += qty * item.priceInr
      }
    }
    return { itemCount: count, subtotal: sum }
  }, [cart])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="products-catalog-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close products menu"
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
      />

      {/* Full-height Responsive Panel */}
      <aside className="relative z-10 flex h-[100dvh] w-full max-w-4xl flex-col overflow-hidden border-l border-[#D49B54]/20 bg-[#120D0A]/98 text-[#F6F0E4] shadow-2xl backdrop-blur-xl">
        {/* Compact Sticky Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#F6F0E4]/10 px-4 py-3 sm:px-8 sm:py-5">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.22em] text-[#D49B54] uppercase sm:text-[11px]">
              Fresh Daily Menu · {filteredProducts.length} Items
            </p>
            <h2
              id="products-catalog-title"
              className="truncate font-display text-xl font-normal tracking-wide uppercase sm:mt-0.5 sm:text-3xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {BRAND.brandName} Products
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F6F0E4]/15 text-[#F6F0E4]/75 transition hover:border-[#D49B54]/60 hover:text-[#F6F0E4] sm:h-10 sm:w-10"
            aria-label="Close products menu"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 3L13 13M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Area: Search + Category Chips + Responsive Cards */}
        <div
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
        >
          {/* Search & Wrapping Category Pills */}
          <div className="mb-5 space-y-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cakes, puffs, tea, coffee, mixtures, buns..."
              className="w-full border border-[#F6F0E4]/15 bg-[#F6F0E4]/[0.03] px-3.5 py-2.5 text-xs text-[#F6F0E4] placeholder-[#F6F0E4]/40 outline-none transition focus:border-[#D49B54]"
            />

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`border px-2.5 py-1.5 text-[10px] tracking-[0.12em] uppercase transition sm:px-3.5 sm:py-2 sm:text-[11px] sm:tracking-[0.16em] ${
                      active
                        ? 'border-[#D49B54] bg-[#D49B54] font-semibold text-[#120D0A]'
                        : 'border-[#F6F0E4]/15 bg-[#F6F0E4]/[0.02] text-[#F6F0E4]/75 hover:border-[#D49B54]/50 hover:text-[#F6F0E4]'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center border border-[#F6F0E4]/10 text-center">
              <p className="font-display text-xl text-[#F6F0E4]/80 sm:text-2xl">
                No matching bakery items
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all')
                  setQuery('')
                }}
                className="mt-2 text-xs tracking-[0.2em] text-[#D49B54] uppercase underline underline-offset-4"
              >
                Show all items
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filteredProducts.map((item) => {
                const qty = cart[item.id] ?? 0
                return (
                  <div
                    key={item.id}
                    className={`group flex flex-row overflow-hidden border transition sm:flex-col sm:justify-between ${
                      qty > 0
                        ? 'border-[#D49B54]/70 bg-[#D49B54]/[0.06]'
                        : 'border-[#F6F0E4]/12 bg-[#F6F0E4]/[0.02] hover:border-[#F6F0E4]/25'
                    }`}
                  >
                    {/* Thumbnail: Compact left square on mobile, 3:2 card header on sm+ */}
                    <div className="relative w-28 shrink-0 overflow-hidden bg-[#16100C] sm:aspect-[3/2] sm:w-full">
                      <ProductThumbnail
                        product={item}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120D0A]/75 via-transparent to-transparent" />
                      <div className="absolute inset-x-2 bottom-2 hidden items-center justify-between gap-2 sm:flex sm:inset-x-3 sm:bottom-2.5">
                        <span className="border border-[#F6F0E4]/20 bg-[#120D0A]/75 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#F6F0E4]/85 uppercase backdrop-blur-sm">
                          {item.portion}
                        </span>
                        {item.tag && (
                          <span className="border border-[#D49B54]/50 bg-[#120D0A]/80 px-2 py-0.5 text-[9px] tracking-[0.16em] text-[#D49B54] uppercase backdrop-blur-sm">
                            {item.tag}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Details + Price + Add */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-4">
                      <div>
                        <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:hidden">
                          <span className="text-[9px] tracking-[0.14em] text-[#F6F0E4]/55 uppercase">
                            {item.portion}
                          </span>
                          {item.tag && (
                            <span className="border border-[#D49B54]/40 bg-[#D49B54]/10 px-1.5 py-0.5 text-[8px] tracking-[0.12em] text-[#D49B54] uppercase">
                              {item.tag}
                            </span>
                          )}
                        </div>

                        <h3
                          className="font-display text-lg leading-tight text-[#F6F0E4] sm:text-xl sm:leading-snug"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {item.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#F6F0E4]/65 sm:mt-1.5 sm:text-xs">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#F6F0E4]/10 pt-2.5 sm:mt-4 sm:pt-3.5">
                        <span
                          className="font-display text-xl text-[#D49B54] sm:text-2xl"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {BRAND.currencySymbol}
                          {item.priceInr.toLocaleString('en-IN')}
                        </span>

                        {qty > 0 ? (
                          <div className="flex items-center gap-2 border border-[#D49B54]/60 bg-[#120D0A] px-2 py-0.5 sm:gap-2.5 sm:py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateCart(item.id, -1)}
                              className="flex h-6 w-6 items-center justify-center text-xs text-[#F6F0E4] transition hover:text-[#D49B54]"
                              aria-label={`Remove one ${item.name}`}
                            >
                              −
                            </button>
                            <span className="w-4 text-center text-xs font-medium tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCart(item.id, 1)}
                              className="flex h-6 w-6 items-center justify-center text-xs text-[#F6F0E4] transition hover:text-[#D49B54]"
                              aria-label={`Add one ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUpdateCart(item.id, 1)}
                            className="border border-[#F6F0E4]/25 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-[#F6F0E4] uppercase transition hover:border-[#D49B54] hover:bg-[#D49B54] hover:text-[#120D0A] sm:px-3.5 sm:py-1.5 sm:text-[11px]"
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Compact Sticky Bottom Action Bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#D49B54]/25 bg-[#0d0907] px-4 py-3 sm:px-8 sm:py-4">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.18em] text-[#F6F0E4]/55 uppercase">
              {itemCount > 0
                ? `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'} Selected`
                : 'Fresh Daily Menu'}
            </p>
            <p
              className="truncate font-display text-lg text-[#D49B54] sm:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {itemCount > 0
                ? `${BRAND.currencySymbol}${subtotal.toLocaleString('en-IN')}`
                : 'Tap + Add to build box'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="hidden border border-[#F6F0E4]/20 px-4 py-2.5 text-[11px] tracking-[0.2em] text-[#F6F0E4]/80 uppercase transition hover:border-[#F6F0E4]/45 sm:inline-flex"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onProceedToOrder()
              }}
              className="bg-[#D49B54] px-4 py-2.5 text-[10px] font-semibold tracking-[0.18em] text-[#120D0A] uppercase transition hover:bg-[#e1ae6d] sm:px-6 sm:py-3 sm:text-[11px] sm:tracking-[0.22em]"
            >
              {itemCount > 0 ? 'Proceed to Order →' : 'Order Cake →'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
