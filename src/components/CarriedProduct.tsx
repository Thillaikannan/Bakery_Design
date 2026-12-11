import { forwardRef, useImperativeHandle, useRef } from 'react'
import { BRAND } from '../config/brand'
import { KrishLogoMark } from './KrishLogoMark'

export interface CarriedProductState {
  opacity: number
  xPercent: number
  yPercent: number
  scale: number
  rotateDeg: number
  labelProgress: number
  glowIntensity: number
}

export interface CarriedProductHandle {
  update: (state: CarriedProductState) => void
}

export const CarriedProduct = forwardRef<CarriedProductHandle>(
  function CarriedProduct(_, ref) {
    const wrapperRef = useRef<HTMLDivElement | null>(null)
    const objectStageRef = useRef<HTMLDivElement | null>(null)
    const auraRef = useRef<HTMLDivElement | null>(null)
    const labelRef = useRef<HTMLDivElement | null>(null)
    const sheenRef = useRef<HTMLDivElement | null>(null)

    useImperativeHandle(ref, () => ({
      update(state: CarriedProductState) {
        const wrapper = wrapperRef.current
        const objectStage = objectStageRef.current
        const aura = auraRef.current
        const label = labelRef.current
        const sheen = sheenRef.current

        if (!wrapper || !objectStage) return

        wrapper.style.opacity = String(Math.max(0, Math.min(1, state.opacity)))
        objectStage.style.transform = `translate3d(${state.xPercent}vw, ${state.yPercent}vh, 0) scale(${state.scale}) rotate(${state.rotateDeg}deg)`

        if (aura) {
          aura.style.opacity = String(Math.max(0, Math.min(1, state.glowIntensity)))
        }

        if (label) {
          const p = Math.max(0, Math.min(1, state.labelProgress))
          const rightInset = (1 - p) * 100
          label.style.clipPath = `inset(0 ${rightInset}% 0 0 round 2px)`
          label.style.opacity = p > 0.01 ? String(Math.min(1, p * 1.4)) : '0'
          label.style.transform = `perspective(700px) rotateY(${(1 - p) * -14}deg)`
        }

        if (sheen) {
          const p = Math.max(0, Math.min(1, state.labelProgress))
          const sweepX = -120 + p * 260
          sheen.style.transform = `translateX(${sweepX}%) skewX(-18deg)`
          sheen.style.opacity = p > 0.15 && p < 0.98 ? '0.65' : '0'
        }
      },
    }))

    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center opacity-0 will-change-transform"
      >
        <div
          ref={objectStageRef}
          className="relative flex items-center justify-center will-change-transform"
          style={{
            width: 'clamp(160px, 20vw, 250px)',
            aspectRatio: '3 / 4',
          }}
        >
          {/* Warm golden hearth studio backlight behind the Krish Bakery tin */}
          <div
            ref={auraRef}
            className="absolute inset-x-[6%] top-[14%] bottom-[8%] -z-10 rounded-full opacity-0 blur-3xl transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(242, 184, 87, 0.42), rgba(217, 86, 194, 0.16) 55%, transparent 75%)',
            }}
          />

          {/* Cutout bakery keepsake tin / box */}
          <img
            src={BRAND.assets.productCutout}
            alt={BRAND.productName}
            draggable={false}
            className="relative z-10 h-full w-full object-contain drop-shadow-[0_32px_48px_rgba(0,0,0,0.9)] select-none"
          />

          {/* Embossed parchment & gold-foil Krish Bakery label wrapped onto the tin in Section 4 */}
          <div
            ref={labelRef}
            className="absolute z-20 overflow-hidden border border-[#F2B857]/75 shadow-[0_14px_32px_rgba(0,0,0,0.75)]"
            style={{
              top: '39%',
              left: '23.5%',
              width: '53%',
              height: '38%',
              opacity: 0,
              clipPath: 'inset(0 100% 0 0)',
              background:
                'linear-gradient(90deg, #ede4d6 0%, #fdf8f2 24%, #f5ece0 58%, #e2d5c4 88%, #cbbba7 100%)',
            }}
          >
            {/* Cylindrical edge shading */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(26,11,30,0.22) 0%, transparent 18%, transparent 76%, rgba(26,11,30,0.34) 100%)',
              }}
            />

            {/* Gold foil sweep gleam */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute inset-y-0 w-1/2 opacity-0"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(242, 184, 87, 0.45), transparent)',
              }}
            />

            {/* Krish Bakery Label Typography */}
            <div className="relative flex h-full w-full flex-col justify-between px-[7%] py-[8%] text-center text-[#1A0B1E]">
              <div className="flex items-center justify-between border-b border-[#1A0B1E]/20 pb-1">
                <span className="font-body text-[clamp(4.5px,0.48vw,6px)] font-medium tracking-[0.16em] text-[#8D2B88] uppercase">
                  HOLIDAY
                </span>
                <span className="font-body text-[clamp(4.5px,0.48vw,6px)] tracking-[0.14em] text-[#1A0B1E]/70 uppercase">
                  2026–27
                </span>
              </div>

              <div className="my-auto flex flex-col items-center">
                <KrishLogoMark className="mb-0.5 h-5 w-5 text-[#8D2B88] sm:h-6 sm:w-6" />
                <span
                  className="font-display text-[clamp(14px,1.75vw,21px)] leading-none font-semibold tracking-[0.16em] text-[#1A0B1E]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {BRAND.reveal.labelTitle}
                </span>
                <span className="mt-0.5 font-body text-[clamp(4px,0.44vw,5.5px)] tracking-[0.2em] text-[#1A0B1E]/75 uppercase">
                  {BRAND.reveal.labelTop}
                </span>
                <div className="my-1 h-px w-8 bg-[#8D2B88]/60" />
                <span className="font-body text-[clamp(4.5px,0.48vw,6px)] font-medium tracking-[0.12em] text-[#8D2B88] uppercase">
                  {BRAND.reveal.labelOrigin}
                </span>
              </div>

              <div className="border-t border-[#1A0B1E]/20 pt-1">
                <span className="font-body text-[clamp(4px,0.44vw,5.5px)] tracking-[0.16em] text-[#1A0B1E]/65 uppercase">
                  {BRAND.reveal.labelBatch}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }
)
