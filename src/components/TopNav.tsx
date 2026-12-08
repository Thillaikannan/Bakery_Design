import { KrishLogoMark } from './KrishLogoMark'

interface TopNavProps {
  activeChapter: number
  cartCount: number
  onNavigate: (chapterIndex: number) => void
  onProductsClick: () => void
  onOrderClick: () => void
}

const CHAPTERS = ['01 Bakery', '02 Layers', '03 Craft', '04 Signature Box']

export function TopNav({
  activeChapter,
  cartCount,
  onNavigate,
  onProductsClick,
  onOrderClick,
}: TopNavProps) {
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-4 py-4 sm:px-10 sm:py-7">
        <button
          type="button"
          onClick={() => onNavigate(0)}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#F6F0E4]/10 bg-[#120D0A]/70 px-3.5 py-1.5 text-left backdrop-blur-md transition-opacity hover:opacity-85 sm:px-4 sm:py-2"
        >
          <KrishLogoMark className="h-7 w-7 text-[#D49B54] sm:h-8 sm:w-8" />
          <div className="flex flex-col leading-none">
            <span
              className="font-display text-xl tracking-[0.16em] text-[#F6F0E4] uppercase sm:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              KRISH
            </span>
            <span className="text-[8px] tracking-[0.22em] text-[#D49B54] uppercase sm:text-[9px]">
              Bakery & Sweets
            </span>
          </div>
        </button>

        <nav
          aria-label="Bakery navigation"
          className="pointer-events-auto hidden items-center gap-6 rounded-full border border-[#F6F0E4]/10 bg-[#120D0A]/65 px-6 py-2.5 backdrop-blur-md lg:flex"
        >
          {CHAPTERS.map((label, idx) => {
            const isActive = activeChapter === idx
            return (
              <button
                key={label}
                type="button"
                onClick={() => onNavigate(idx)}
                className={`text-[11px] tracking-[0.2em] uppercase transition ${
                  isActive
                    ? 'text-[#D49B54]'
                    : 'text-[#F6F0E4]/60 hover:text-[#F6F0E4]'
                }`}
              >
                {label}
              </button>
            )
          })}

          <span className="h-3.5 w-px bg-[#F6F0E4]/15" aria-hidden="true" />

          <button
            type="button"
            onClick={onProductsClick}
            className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-[#F6F0E4] uppercase transition hover:text-[#D49B54]"
          >
            <span>Products</span>
            {cartCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D49B54] px-1 text-[9px] font-semibold text-[#120D0A]">
                {cartCount}
              </span>
            )}
          </button>
        </nav>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onProductsClick}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F6F0E4]/25 bg-[#120D0A]/70 px-3.5 py-2 text-[10px] font-medium tracking-[0.18em] text-[#F6F0E4] uppercase backdrop-blur-md transition hover:border-[#D49B54] hover:text-[#D49B54] lg:hidden sm:px-4 sm:py-2.5 sm:text-[11px]"
          >
            <span>Products</span>
            {cartCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D49B54] px-1 text-[9px] font-semibold text-[#120D0A]">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOrderClick}
            className="rounded-full border border-[#D49B54]/60 bg-[#120D0A]/65 px-3.5 py-2 text-[10px] font-medium tracking-[0.18em] text-[#F6F0E4] uppercase backdrop-blur-md transition hover:border-[#D49B54] hover:bg-[#D49B54] hover:text-[#120D0A] sm:px-5 sm:py-2.5 sm:text-[11px]"
          >
            Order now
          </button>
        </div>
      </header>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex"
      >
        {CHAPTERS.map((label, idx) => {
          const isActive = activeChapter === idx
          return (
            <div key={label} className="flex items-center gap-2.5">
              <span
                className={`h-px transition-all duration-300 ${
                  isActive ? 'w-6 bg-[#D49B54]' : 'w-2.5 bg-[#F6F0E4]/25'
                }`}
              />
            </div>
          )
        })}
      </div>
    </>
  )
}
