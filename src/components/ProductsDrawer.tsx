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
      <aside className="relative z-10 flex h-[100dvh] w-full max-w-4xl flex-col overflow-hidden border-l border-[#F2B857]/25 bg-[#1A0B1E] text-[#FDF8F2] shadow-2xl">
        {/* Matching Layer 1 Krish Bakery petal backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <img
            src={BRAND.assets.petalsBackdrop}
            alt=""
            className="h-full w-full scale-105 object-cover object-center brightness-[0.38] contrast-[1.08] saturate-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A0B1E]/80 via-[#1A0B1E]/68 to-[#1A0B1E]/90" />
        </div>

        {/* Compact Sticky Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#FDF8F2]/12 bg-[#1A0B1E]/75 px-4 py-3 backdrop-blur-md sm:px-8 sm:py-5">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.22em] text-[#F2B857] uppercase sm:text-[11px]">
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FDF8F2]/15 text-[#FDF8F2]/75 transition hover:border-[#F2B857]/60 hover:text-[#FDF8F2] sm:h-10 sm:w-10"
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
              className="w-full border border-[#FDF8F2]/20 bg-[#1A0B1E]/75 px-3.5 py-2.5 text-xs text-[#FDF8F2] placeholder-[#FDF8F2]/45 backdrop-blur-sm outline-none transition focus:border-[#F2B857]"
            />

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`border px-2.5 py-1.5 text-[10px] tracking-[0.12em] uppercase backdrop-blur-sm transition sm:px-3.5 sm:py-2 sm:text-[11px] sm:tracking-[0.16em] ${
                      active
                        ? 'border-[#F2B857] bg-[#F2B857] font-semibold text-[#1A0B1E]'
                        : 'border-[#FDF8F2]/20 bg-[#1A0B1E]/65 text-[#FDF8F2]/85 hover:border-[#F2B857]/60 hover:text-[#FDF8F2]'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center border border-[#FDF8F2]/10 text-center">
              <p className="font-display text-xl text-[#FDF8F2]/80 sm:text-2xl">
                No matching bakery items
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all')
                  setQuery('')
                }}
                className="mt-2 text-xs tracking-[0.2em] text-[#F2B857] uppercase underline underline-offset-4"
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
                    className={`group flex flex-row overflow-hidden border backdrop-blur-sm transition sm:flex-col sm:justify-between ${
                      qty > 0
                        ? 'border-[#F2B857]/80 bg-[#1A0B1E]/85'
                        : 'border-[#FDF8F2]/15 bg-[#1A0B1E]/72 hover:border-[#F2B857]/45'
                    }`}
                  >
                    {/* Thumbnail: Compact left square on mobile, 3:2 card header on sm+ */}
                    <div className="relative w-28 shrink-0 overflow-hidden bg-[#1A0B1E] sm:aspect-[3/2] sm:w-full">
                      <ProductThumbnail
                        product={item}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0B1E]/75 via-transparent to-transparent" />
                      <div className="absolute inset-x-2 bottom-2 hidden items-center justify-between gap-2 sm:flex sm:inset-x-3 sm:bottom-2.5">
                        <span className="border border-[#FDF8F2]/20 bg-[#1A0B1E]/75 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#FDF8F2]/85 uppercase backdrop-blur-sm">
                          {item.portion}
                        </span>
                        {item.tag && (
                          <span className="border border-[#F2B857]/50 bg-[#1A0B1E]/80 px-2 py-0.5 text-[9px] tracking-[0.16em] text-[#F2B857] uppercase backdrop-blur-sm">
                            {item.tag}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Details + Price + Add */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-4">
                      <div>
                        <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:hidden">
                          <span className="text-[9px] tracking-[0.14em] text-[#FDF8F2]/55 uppercase">
                            {item.portion}
                          </span>
                          {item.tag && (
                            <span className="border border-[#F2B857]/40 bg-[#F2B857]/10 px-1.5 py-0.5 text-[8px] tracking-[0.12em] text-[#F2B857] uppercase">
                              {item.tag}
                            </span>
                          )}
                        </div>

                        <h3
                          className="font-display text-lg leading-tight text-[#FDF8F2] sm:text-xl sm:leading-snug"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {item.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#FDF8F2]/65 sm:mt-1.5 sm:text-xs">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#FDF8F2]/10 pt-2.5 sm:mt-4 sm:pt-3.5">
                        <span
                          className="font-display text-xl text-[#F2B857] sm:text-2xl"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {BRAND.currencySymbol}
                          {item.priceInr.toLocaleString('en-IN')}
                        </span>

                        {qty > 0 ? (
                          <div className="flex items-center gap-2 border border-[#F2B857]/60 bg-[#1A0B1E] px-2 py-0.5 sm:gap-2.5 sm:py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateCart(item.id, -1)}
                              className="flex h-6 w-6 items-center justify-center text-xs text-[#FDF8F2] transition hover:text-[#F2B857]"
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
                              className="flex h-6 w-6 items-center justify-center text-xs text-[#FDF8F2] transition hover:text-[#F2B857]"
                              aria-label={`Add one ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUpdateCart(item.id, 1)}
                            className="border border-[#FDF8F2]/25 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-[#FDF8F2] uppercase transition hover:border-[#F2B857] hover:bg-[#F2B857] hover:text-[#1A0B1E] sm:px-3.5 sm:py-1.5 sm:text-[11px]"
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
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#F2B857]/25 bg-[#1A0B1E]/85 px-4 py-3 backdrop-blur-md sm:px-8 sm:py-4">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.18em] text-[#FDF8F2]/55 uppercase">
              {itemCount > 0
                ? `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'} Selected`
                : 'Fresh Daily Menu'}
            </p>
            <p
              className="truncate font-display text-lg text-[#F2B857] sm:text-2xl"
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
              className="hidden border border-[#FDF8F2]/20 px-4 py-2.5 text-[11px] tracking-[0.2em] text-[#FDF8F2]/80 uppercase transition hover:border-[#FDF8F2]/45 sm:inline-flex"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onProceedToOrder()
              }}
              className="bg-[#F2B857] px-4 py-2.5 text-[10px] font-semibold tracking-[0.18em] text-[#1A0B1E] uppercase transition hover:bg-[#f6c675] sm:px-6 sm:py-3 sm:text-[11px] sm:tracking-[0.22em]"
            >
              {itemCount > 0 ? 'Proceed to Order →' : 'Order Cake →'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
