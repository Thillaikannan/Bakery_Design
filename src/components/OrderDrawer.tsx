import { useMemo, useState } from 'react'
import { BRAND } from '../config/brand'
import { BAKERY_PRODUCTS } from '../config/products'
import { ProductThumbnail } from './ProductThumbnail'

interface OrderDrawerProps {
  open: boolean
  cart: Record<string, number>
  onUpdateCart: (productId: string, delta: number) => void
  onOpenProducts: () => void
  onClearCart: () => void
  onClose: () => void
}

const SLOTS = ['7:00 AM', '10:00 AM', '2:00 PM', '6:00 PM']

export function OrderDrawer({
  open,
  cart,
  onUpdateCart,
  onOpenProducts,
  onClearCart,
  onClose,
}: OrderDrawerProps) {
  const [quantity, setQuantity] = useState(1)
  const [selection, setSelection] = useState<'truffle' | 'tiered'>('truffle')
  const [pickupSlot, setPickupSlot] = useState('10:00 AM')
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const basketItems = useMemo(() => {
    return BAKERY_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
      ...p,
      qty: cart[p.id] ?? 0,
    }))
  }, [cart])

  if (!open) return null

  const hasBasket = basketItems.length > 0
  const basketTotal = basketItems.reduce(
    (sum, item) => sum + item.priceInr * item.qty,
    0
  )

  const unitPrice = selection === 'tiered' ? BRAND.priceInr + 1000 : BRAND.priceInr
  const total = hasBasket ? basketTotal : unitPrice * quantity
  const formattedTotal = total.toLocaleString('en-IN')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  const handleResetAndClose = () => {
    if (submitted && hasBasket) {
      onClearCart()
    }
    setSubmitted(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bakery-order-title"
    >
      <button
        type="button"
        aria-label="Close order drawer"
        onClick={handleResetAndClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      />

      <aside
        data-lenis-prevent
        className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#D49B54]/20 bg-[#120D0A]/95 p-5 text-[#F6F0E4] shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#F6F0E4]/10 pb-5">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-[#D49B54] uppercase">
                Fresh Bakery Order
              </p>
              <h2
                id="bakery-order-title"
                className="mt-1 font-display text-3xl font-normal tracking-wide uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {BRAND.brandName}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F6F0E4]/15 text-[#F6F0E4]/75 transition hover:border-[#D49B54]/60 hover:text-[#F6F0E4]"
              aria-label="Close"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 3L13 13M13 3L3 13"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {submitted ? (
            <div className="mt-10 space-y-5 border border-[#D49B54]/30 bg-[#D49B54]/5 p-6">
              <p className="text-[11px] tracking-[0.24em] text-[#D49B54] uppercase">
                Bakery Order Confirmed
              </p>
              <h3
                className="font-display text-3xl font-normal"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Fresh from our kitchen at {pickupSlot}.
              </h3>
              <p className="text-sm leading-relaxed text-[#F6F0E4]/75">
                Krish Bakery has reserved{' '}
                {hasBasket ? (
                  <span className="text-[#F6F0E4]">
                    {basketItems.reduce((a, b) => a + b.qty, 0)} bakery items (
                    {BRAND.currencySymbol}
                    {formattedTotal})
                  </span>
                ) : (
                  <span className="text-[#F6F0E4]">
                    {quantity} ×{' '}
                    {selection === 'tiered'
                      ? 'Two-Tier Celebration Cake (2 kg)'
                      : 'Signature Chocolate Truffle Cake (1 kg)'}
                  </span>
                )}{' '}
                for your <span className="text-[#F6F0E4]">{pickupSlot}</span> batch.
                Order details have been sent to{' '}
                <span className="text-[#D49B54]">{email}</span>.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-2 w-full border border-[#D49B54]/60 bg-[#D49B54] px-6 py-3.5 text-xs font-semibold tracking-[0.22em] text-[#120D0A] uppercase transition hover:bg-[#e1ae6d]"
              >
                Back to bakery
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {hasBasket ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.22em] text-[#D49B54] uppercase">
                      Your Bakery Basket
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onOpenProducts()
                      }}
                      className="text-[11px] tracking-[0.18em] text-[#F6F0E4]/75 uppercase underline underline-offset-4 hover:text-[#D49B54]"
                    >
                      + Add More Items
                    </button>
                  </div>

                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {basketItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border border-[#F6F0E4]/12 bg-[#F6F0E4]/[0.02] p-2.5"
                      >
                        <div className="h-12 w-16 shrink-0 overflow-hidden bg-[#16100C]">
                          <ProductThumbnail product={item} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-[#F6F0E4]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#F6F0E4]/55">
                            {BRAND.currencySymbol}
                            {item.priceInr.toLocaleString('en-IN')} · {item.portion}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 border border-[#F6F0E4]/15 px-2 py-1">
                          <button
                            type="button"
                            onClick={() => onUpdateCart(item.id, -1)}
                            className="text-xs hover:text-[#D49B54]"
                            aria-label={`Remove ${item.name}`}
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-xs tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCart(item.id, 1)}
                            className="text-xs hover:text-[#D49B54]"
                            aria-label={`Add ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-4 border border-[#F6F0E4]/10 bg-[#F6F0E4]/[0.02] p-4">
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center bg-black/50 p-1.5">
                      <img
                        src={BRAND.assets.productCutout}
                        alt={BRAND.productName}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] tracking-[0.2em] text-[#D49B54] uppercase">
                        {BRAND.edition}
                      </p>
                      <p
                        className="mt-0.5 truncate font-display text-xl"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {selection === 'tiered'
                          ? 'Two-Tier Celebration Cake'
                          : BRAND.productName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#F6F0E4]/55">
                        {selection === 'tiered'
                          ? '2 kg Tiered Cake + Gift Tin + Gold Ribbon'
                          : BRAND.volume}
                      </p>
                    </div>
                  </div>

                  {/* Cake Selection */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="block text-[11px] tracking-[0.22em] text-[#F6F0E4]/60 uppercase">
                        Select Cake Size
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          onOpenProducts()
                        }}
                        className="text-[10px] tracking-[0.18em] text-[#D49B54] uppercase underline underline-offset-4"
                      >
                        Browse Puffs, Snacks & More
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSelection('truffle')}
                        className={`border p-3.5 text-left transition ${
                          selection === 'truffle'
                            ? 'border-[#D49B54] bg-[#D49B54]/10'
                            : 'border-[#F6F0E4]/12 hover:border-[#F6F0E4]/30'
                        }`}
                      >
                        <div className="text-xs font-medium tracking-wider uppercase">
                          Truffle Cake
                        </div>
                        <div className="mt-1 text-xs text-[#F6F0E4]/60">
                          {BRAND.currencySymbol}
                          {BRAND.priceInr.toLocaleString('en-IN')} · 1 kg
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelection('tiered')}
                        className={`border p-3.5 text-left transition ${
                          selection === 'tiered'
                            ? 'border-[#D49B54] bg-[#D49B54]/10'
                            : 'border-[#F6F0E4]/12 hover:border-[#F6F0E4]/30'
                        }`}
                      >
                        <div className="text-xs font-medium tracking-wider uppercase">
                          Tiered Cake
                        </div>
                        <div className="mt-1 text-xs text-[#F6F0E4]/60">
                          {BRAND.currencySymbol}
                          {(BRAND.priceInr + 1000).toLocaleString('en-IN')} · 2 kg
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="flex items-center justify-between border-y border-[#F6F0E4]/10 py-4">
                    <span className="text-[11px] tracking-[0.22em] text-[#F6F0E4]/60 uppercase">
                      Quantity
                    </span>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-8 w-8 items-center justify-center border border-[#F6F0E4]/20 text-sm transition hover:border-[#D49B54]"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-sm tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                        className="flex h-8 w-8 items-center justify-center border border-[#F6F0E4]/20 text-sm transition hover:border-[#D49B54]"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Pickup Window */}
              <div className="space-y-2.5">
                <span className="block text-[11px] tracking-[0.22em] text-[#F6F0E4]/60 uppercase">
                  Pickup / Delivery Slot
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupSlot(slot)}
                      className={`border py-2 text-[11px] tracking-wider uppercase transition ${
                        pickupSlot === slot
                          ? 'border-[#D49B54] bg-[#D49B54]/15 text-[#F6F0E4]'
                          : 'border-[#F6F0E4]/12 text-[#F6F0E4]/60 hover:border-[#F6F0E4]/30'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="bakery-order-email"
                  className="block text-[11px] tracking-[0.22em] text-[#F6F0E4]/60 uppercase"
                >
                  Email for Order Confirmation
                </label>
                <input
                  id="bakery-order-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full border border-[#F6F0E4]/15 bg-[#F6F0E4]/[0.03] px-4 py-3 text-sm text-[#F6F0E4] placeholder-[#F6F0E4]/30 outline-none transition focus:border-[#D49B54]"
                />
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs tracking-[0.2em] text-[#F6F0E4]/60 uppercase">
                  Total
                </span>
                <span
                  className="font-display text-3xl text-[#D49B54]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {BRAND.currencySymbol}
                  {formattedTotal}
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-[#D49B54] px-6 py-4 text-xs font-semibold tracking-[0.24em] text-[#120D0A] uppercase transition hover:bg-[#e1ae6d]"
              >
                Place Bakery Order
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 border-t border-[#F6F0E4]/10 pt-4 text-[11px] leading-relaxed text-[#F6F0E4]/45">
          Baked fresh daily at Krish Bakery using pure cream and dark chocolate.
          Same-day store pickup or local delivery available.
        </p>
      </aside>
    </div>
  )
}
