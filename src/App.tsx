import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { BRAND } from './config/brand'
import {
  CakeStageCanvas,
  type CakeStageHandle,
} from './components/CakeStageCanvas'
import { AtmosphereStage } from './components/AtmosphereStage'
import {
  CarriedProduct,
  type CarriedProductHandle,
} from './components/CarriedProduct'
import { TopNav } from './components/TopNav'
import { OrderDrawer } from './components/OrderDrawer'
import { ProductsDrawer } from './components/ProductsDrawer'
import { KrishLogoMark } from './components/KrishLogoMark'

gsap.registerPlugin(ScrollTrigger)

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function segment(p: number, start: number, end: number): number {
  return clamp01((p - start) / (end - start))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function App() {
  const [orderOpen, setOrderOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [activeChapter, setActiveChapter] = useState(0)
  const [readyDownstream, setReadyDownstream] = useState(false)

  const trackRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  const scrollProgressRef = useRef(0)
  const scrollVelocityRef = useRef(0)

  const heroBgRef = useRef<HTMLDivElement | null>(null)
  const heroBoxRef = useRef<CakeStageHandle | null>(null)
  const scene2SeqRef = useRef<CakeStageHandle | null>(null)
  const scene3SeqRef = useRef<CakeStageHandle | null>(null)
  const productRef = useRef<CarriedProductHandle | null>(null)

  const heroSlideRef = useRef<HTMLElement | null>(null)
  const scene2SlideRef = useRef<HTMLElement | null>(null)
  const scene3SlideRef = useRef<HTMLElement | null>(null)
  const revealSlideRef = useRef<HTMLElement | null>(null)

  const heroContentRef = useRef<HTMLDivElement | null>(null)
  const scrollHintRef = useRef<HTMLDivElement | null>(null)
  const scene2ContentRef = useRef<HTMLDivElement | null>(null)
  const scene3ContentRef = useRef<HTMLDivElement | null>(null)
  const revealHeadlineRef = useRef<HTMLDivElement | null>(null)
  const revealMetaRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const applyTimeline = useCallback((p: number) => {
    scrollProgressRef.current = p
    const isMobile = window.innerWidth < 768

    const nextChapter = p < 0.22 ? 0 : p < 0.50 ? 1 : p < 0.76 ? 2 : 3
    setActiveChapter((prev) => (prev !== nextChapter ? nextChapter : prev))

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p})`
    }

    // 1. Hero 3D box drop + lid open + cake reveal, and downstream 3D scenes
    const heroProg = segment(p, 0.0, 0.22)
    heroBoxRef.current?.setProgress(heroProg)
    if (heroBgRef.current) {
      const heroScale = lerp(1.0, 1.1, heroProg)
      const heroShiftY = lerp(0, -2, heroProg)
      heroBgRef.current.style.transform = `translate3d(0, ${heroShiftY}%, 0) scale(${heroScale})`
    }
    scene2SeqRef.current?.setProgress(segment(p, 0.22, 0.52))
    scene3SeqRef.current?.setProgress(segment(p, 0.50, 0.78))

    // 2. Slide-up transitions between full-screen panels
    const s2Enter = smoothstep(0.20, 0.30, p)
    const s3Enter = smoothstep(0.48, 0.58, p)
    const s4Enter = smoothstep(0.74, 0.84, p)

    if (heroSlideRef.current) {
      const s = lerp(1, 0.94, s2Enter)
      heroSlideRef.current.style.transform = `scale(${s})`
      heroSlideRef.current.style.opacity = String(1 - s2Enter * 0.45)
    }

    if (scene2SlideRef.current) {
      const y = (1 - s2Enter) * 100
      const s = lerp(1, 0.94, s3Enter)
      scene2SlideRef.current.style.transform = `translate3d(0, ${y}%, 0) scale(${s})`
      scene2SlideRef.current.style.opacity =
        s2Enter > 0.001 ? String(1 - s3Enter * 0.45) : '0'
    }

    if (scene3SlideRef.current) {
      const y = (1 - s3Enter) * 100
      const s = lerp(1, 0.94, s4Enter)
      scene3SlideRef.current.style.transform = `translate3d(0, ${y}%, 0) scale(${s})`
      scene3SlideRef.current.style.opacity =
        s3Enter > 0.001 ? String(1 - s4Enter * 0.45) : '0'
    }

    if (revealSlideRef.current) {
      const y = (1 - s4Enter) * 100
      revealSlideRef.current.style.transform = `translate3d(0, ${y}%, 0)`
      revealSlideRef.current.style.opacity = s4Enter > 0.001 ? '1' : '0'
    }

    // 3. Per-slide typography scrub
    if (heroContentRef.current) {
      const fadeOut = 1 - smoothstep(0.13, 0.22, p)
      const driftY = -smoothstep(0.08, 0.22, p) * 28
      heroContentRef.current.style.opacity = String(fadeOut)
      heroContentRef.current.style.transform = `translate3d(0, ${driftY}px, 0)`
    }

    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = String(1 - smoothstep(0.01, 0.07, p))
    }

    if (scene2ContentRef.current) {
      const in2 = smoothstep(0.25, 0.34, p)
      const out2 = 1 - smoothstep(0.45, 0.52, p)
      const op = Math.min(in2, out2)
      const dy = (1 - in2) * 32 - smoothstep(0.45, 0.52, p) * 24
      scene2ContentRef.current.style.opacity = String(op)
      scene2ContentRef.current.style.transform = `translate3d(0, ${dy}px, 0)`
    }

    if (scene3ContentRef.current) {
      const in3 = smoothstep(0.53, 0.62, p)
      const out3 = 1 - smoothstep(0.72, 0.79, p)
      const op = Math.min(in3, out3)
      const dy = (1 - in3) * 32 - smoothstep(0.72, 0.79, p) * 24
      scene3ContentRef.current.style.opacity = String(op)
      scene3ContentRef.current.style.transform = `translate3d(0, ${dy}px, 0)`
    }

    if (revealHeadlineRef.current) {
      const rIn = smoothstep(0.78, 0.89, p)
      const scale = lerp(0.9, 1.02, rIn)
      const dy = lerp(24, -12, rIn)
      revealHeadlineRef.current.style.opacity = String(rIn)
      revealHeadlineRef.current.style.transform = `translate3d(0, ${dy}px, 0) scale(${scale})`
    }

    if (revealMetaRef.current) {
      const metaIn = smoothstep(0.87, 0.96, p)
      const dy = lerp(26, 0, metaIn)
      revealMetaRef.current.style.opacity = String(metaIn)
      revealMetaRef.current.style.transform = `translate3d(0, ${dy}px, 0)`
    }

    // 4. Continuous carried bakery tin choreography across sections 1 -> 4
    let itemOpacity = 0
    let xPercent = 0
    let yPercent = 0
    let scale = 0.72
    let rotateDeg = 0
    let labelProgress = 0
    let glowIntensity = 0

    if (p < 0.28) {
      const t = smoothstep(0.16, 0.28, p)
      itemOpacity = lerp(0, isMobile ? 0.65 : 0.88, t)
      xPercent = lerp(0, isMobile ? 25 : 29, t)
      yPercent = lerp(2, isMobile ? -18 : -4, t)
      scale = lerp(0.82, isMobile ? 0.48 : 0.64, t)
      rotateDeg = lerp(0, -4, t)
      glowIntensity = lerp(0.2, 0.45, t)
    } else if (p < 0.52) {
      const t = smoothstep(0.28, 0.52, p)
      const midDip = Math.sin(Math.PI * t)
      itemOpacity = (isMobile ? 0.65 : 0.88) - midDip * (isMobile ? 0.35 : 0.26)
      xPercent = lerp(isMobile ? 25 : 29, isMobile ? 22 : 27, t)
      yPercent = lerp(isMobile ? -18 : -4, isMobile ? -14 : 6, t)
      scale = lerp(isMobile ? 0.48 : 0.64, isMobile ? 0.46 : 0.60, t)
      rotateDeg = lerp(-4, 4, t)
      glowIntensity = 0.35
    } else if (p < 0.76) {
      const cross = smoothstep(0.50, 0.62, p)
      itemOpacity = lerp(isMobile ? 0.45 : 0.68, isMobile ? 0.62 : 0.84, cross)
      xPercent = lerp(isMobile ? 22 : 27, isMobile ? -25 : -29, cross)
      yPercent = lerp(isMobile ? -14 : 6, isMobile ? -18 : -2, cross)
      scale = lerp(isMobile ? 0.46 : 0.60, isMobile ? 0.48 : 0.64, cross)
      rotateDeg = lerp(4, -5, cross)
      glowIntensity = lerp(0.35, 0.5, cross)
    } else {
      const arrive = smoothstep(0.76, 0.86, p)
      itemOpacity = lerp(isMobile ? 0.62 : 0.84, 1, arrive)
      xPercent = lerp(isMobile ? -25 : -29, 0, arrive)
      yPercent = lerp(isMobile ? -18 : -2, isMobile ? -11 : -8, arrive)
      scale = lerp(isMobile ? 0.48 : 0.64, isMobile ? 0.85 : 0.96, arrive)
      rotateDeg = lerp(-5, 0, arrive)
      labelProgress = smoothstep(0.84, 0.95, p)
      glowIntensity = lerp(0.5, 0.95, arrive)
    }

    productRef.current?.update({
      opacity: itemOpacity,
      xPercent,
      yPercent,
      scale,
      rotateDeg,
      labelProgress,
      glowIntensity,
    })
  }, [])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.25,
    })
    lenisRef.current = lenis

    const onLenisScroll = ({ velocity }: { velocity: number }) => {
      scrollVelocityRef.current = velocity
      ScrollTrigger.update()
    }
    lenis.on('scroll', onLenisScroll)

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const track = trackRef.current
    let trigger: ScrollTrigger | null = null

    if (track) {
      trigger = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          applyTimeline(self.progress)
        },
      })
      applyTimeline(0)
    }

    const onResize = () => {
      ScrollTrigger.refresh()
      if (trigger) applyTimeline(trigger.progress)
    }
    window.addEventListener('resize', onResize)

    // Defer downstream WebGL scene mounts until after Hero first paint for instant load
    const readyTimer = window.setTimeout(() => {
      setReadyDownstream(true)
    }, 60)

    // Smooth top-to-down entrance glide for the 3D Krish Bakery box on initial load
    const introState = { t: 0 }
    heroBoxRef.current?.setEntrance?.(0)
    const introTween = gsap.to(introState, {
      t: 1,
      duration: 0.75,
      ease: 'power3.out',
      onUpdate: () => {
        heroBoxRef.current?.setEntrance?.(introState.t)
      },
    })

    return () => {
      window.clearTimeout(readyTimer)
      introTween.kill()
      window.removeEventListener('resize', onResize)
      trigger?.kill()
      gsap.ticker.remove(tick)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [applyTimeline])

  useEffect(() => {
    if (orderOpen || productsOpen) {
      lenisRef.current?.stop()
    } else {
      lenisRef.current?.start()
    }
  }, [orderOpen, productsOpen])

  const updateCart = useCallback((productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[productId] ?? 0) + delta)
      if (nextQty === 0) {
        const copy = { ...prev }
        delete copy[productId]
        return copy
      }
      return { ...prev, [productId]: nextQty }
    })
  }, [])

  const cartCount = Object.values(cart).reduce((sum, n) => sum + n, 0)

  const scrollToChapter = useCallback((chapterIndex: number) => {
    const track = trackRef.current
    const lenis = lenisRef.current
    if (!track || !lenis) return

    const targets = [0.0, 0.34, 0.62, 0.94]
    const fraction = targets[chapterIndex] ?? 0
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight)
    const y = track.offsetTop + maxScroll * fraction
    lenis.scrollTo(y, { duration: 1.4 })
  }, [])

  return (
    <div className="relative min-h-screen bg-[#1A0B1E] text-[#FDF8F2]">
      <TopNav
        activeChapter={activeChapter}
        cartCount={cartCount}
        onNavigate={scrollToChapter}
        onProductsClick={() => setProductsOpen(true)}
        onOrderClick={() => setOrderOpen(true)}
      />

      {/* Top micro scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/5"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#F2B857] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Three.js continuous warm flour-dust & hearth light layer */}
      <AtmosphereStage
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
      />

      {/* Continuous carried Krish Bakery keepsake tin & label wrap */}
      <CarriedProduct ref={productRef} />

      <main>
        <div ref={trackRef} className="relative h-[640vh]">
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#1A0B1E]">
            {/* SECTION 1: HERO (Flour Dust & Honey Drizzle + Headline + Order Now) */}
            <section
              ref={heroSlideRef}
              id="hero"
              className="absolute inset-0 z-10 flex h-full w-full flex-col justify-end overflow-hidden will-change-transform"
            >
              <div className="absolute inset-0 overflow-hidden bg-[#1A0B1E]">
                {/* Full-bleed marigold & rose petal backdrop */}
                <div
                  ref={heroBgRef}
                  className="h-full w-full will-change-transform"
                  style={{ transform: 'scale(1.0)' }}
                >
                  <img
                    src={BRAND.assets.petalsBackdrop}
                    alt="Marigold and rose petal bed"
                    fetchPriority="high"
                    decoding="sync"
                    className="h-full w-full object-cover object-center brightness-[0.88] contrast-[1.06]"
                  />
                </div>

                {/* 3D articulated Krish Bakery box descending from top, opening its lid & revealing the cake */}
                <div className="pointer-events-none absolute inset-0 z-10 pb-10 sm:pb-6">
                  <CakeStageCanvas ref={heroBoxRef} mode="hero" transparent />
                </div>

                {/* Top & bottom dark scrims for crisp navbar and headline contrast */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-[#1A0B1E]/90 via-[#1A0B1E]/40 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[56%] bg-gradient-to-t from-[#1A0B1E] from-15% via-[#1A0B1E]/85 via-55% to-transparent" />
              </div>

              <div
                ref={heroContentRef}
                className={`relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-5 pb-12 sm:px-10 sm:pb-14 md:flex-row md:items-end ${
                  activeChapter === 0 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="max-w-xl drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                  <p className="text-[11px] font-medium tracking-[0.28em] text-[#F2B857] uppercase">
                    {BRAND.hero.eyebrow}
                  </p>
                  <h1
                    className="mt-3 font-display text-5xl leading-[0.94] font-normal tracking-tight text-[#FDF8F2] sm:text-7xl lg:text-[88px]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {BRAND.hero.headlineLine1}
                    <br />
                    <span className="italic text-[#FDF8F2]">
                      {BRAND.hero.headlineLine2}
                    </span>
                  </h1>
                </div>

                <div className="flex max-w-sm flex-col items-start gap-5 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] md:items-end md:text-right">
                  <p className="text-xs leading-relaxed text-[#FDF8F2]/90 sm:text-sm">
                    {BRAND.hero.subcopy}
                  </p>
                  <button
                    type="button"
                    onClick={() => setOrderOpen(true)}
                    className="group inline-flex items-center gap-3 border border-[#F2B857] bg-[#F2B857] px-7 py-3.5 text-xs font-semibold tracking-[0.24em] text-[#1A0B1E] uppercase transition hover:bg-[#f6c675]"
                  >
                    <span>{BRAND.hero.ctaLabel}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                </div>
              </div>

              <div
                ref={scrollHintRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-[10px] tracking-[0.28em] text-[#FDF8F2]/50 uppercase sm:flex"
              >
                <span>Scroll to play</span>
              </div>
            </section>

            {/* SECTION 2: ASMR MOMENT (Flaky Croissant Crumb & Warm Steam) */}
            <section
              ref={scene2SlideRef}
              id="sensory"
              className="absolute inset-0 z-10 flex h-full w-full flex-col justify-end overflow-hidden opacity-0 shadow-[0_-40px_90px_rgba(0,0,0,0.95)] will-change-transform"
              style={{ transform: 'translate3d(0, 100%, 0)' }}
            >
              <div className="absolute inset-0 overflow-hidden bg-[#1A0B1E]">
                {/* Matching Krish Bakery marigold & rose petal bed from Layer 1 */}
                <img
                  src={BRAND.assets.petalsBackdrop}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full scale-105 object-cover object-center brightness-[0.46] contrast-[1.06] saturate-[1.05]"
                />
                {readyDownstream && (
                  <div className="pointer-events-none absolute inset-0 z-10">
                    <CakeStageCanvas ref={scene2SeqRef} mode="scene2" transparent />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#1A0B1E]/95 via-[#1A0B1E]/35 to-[#1A0B1E]/65" />
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#1A0B1E]/85 via-[#1A0B1E]/30 to-transparent" />
              </div>

              <div
                ref={scene2ContentRef}
                className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-5 pb-14 sm:px-10 sm:pb-16"
              >
                <div className="max-w-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] tracking-[0.26em] text-[#F2B857] uppercase">
                      {BRAND.scene2.chapter}
                    </span>
                    <span className="h-px w-8 bg-[#F2B857]/45" />
                    <span className="text-[11px] tracking-[0.22em] text-[#FDF8F2]/65 uppercase">
                      {BRAND.scene2.eyebrow}
                    </span>
                  </div>

                  <h2
                    className="mt-4 font-display text-4xl leading-[0.98] font-light text-[#FDF8F2] sm:text-6xl lg:text-7xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {BRAND.scene2.headline}
                  </h2>

                  <p className="mt-4 text-xs leading-relaxed text-[#FDF8F2]/80 sm:text-sm">
                    {BRAND.scene2.subcopy}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {BRAND.scene2.notes.map((note) => (
                      <span
                        key={note}
                        className="border border-[#FDF8F2]/15 bg-[#1A0B1E]/65 px-3 py-1.5 text-[10px] tracking-[0.2em] text-[#FDF8F2]/85 uppercase backdrop-blur-sm"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3: HOW IT'S MADE (Artisan Sourdough & Stone Hearth) */}
            <section
              ref={scene3SlideRef}
              id="craft"
              className="absolute inset-0 z-10 flex h-full w-full flex-col justify-end overflow-hidden opacity-0 shadow-[0_-40px_90px_rgba(0,0,0,0.95)] will-change-transform"
              style={{ transform: 'translate3d(0, 100%, 0)' }}
            >
              <div className="absolute inset-0 overflow-hidden bg-[#1A0B1E]">
                {/* Matching Krish Bakery marigold & rose petal bed from Layer 1 */}
                <img
                  src={BRAND.assets.petalsBackdrop}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full scale-105 object-cover object-bottom brightness-[0.44] contrast-[1.06] saturate-[1.05]"
                />
                {readyDownstream && (
                  <div className="pointer-events-none absolute inset-0 z-10">
                    <CakeStageCanvas ref={scene3SeqRef} mode="scene3" transparent />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#1A0B1E]/95 via-[#1A0B1E]/35 to-[#1A0B1E]/65" />
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-l from-[#1A0B1E]/85 via-[#1A0B1E]/30 to-transparent" />
              </div>

              <div
                ref={scene3ContentRef}
                className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl justify-end px-5 pb-14 sm:px-10 sm:pb-16"
              >
                <div className="max-w-lg text-left md:text-right">
                  <div className="flex items-center gap-3 md:justify-end">
                    <span className="text-[11px] tracking-[0.26em] text-[#F2B857] uppercase">
                      {BRAND.scene3.chapter}
                    </span>
                    <span className="h-px w-8 bg-[#F2B857]/45" />
                    <span className="text-[11px] tracking-[0.22em] text-[#FDF8F2]/65 uppercase">
                      {BRAND.scene3.eyebrow}
                    </span>
                  </div>

                  <h2
                    className="mt-4 font-display text-4xl leading-[0.98] font-light text-[#FDF8F2] sm:text-6xl lg:text-7xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {BRAND.scene3.headline}
                  </h2>

                  <p className="mt-4 text-xs leading-relaxed text-[#FDF8F2]/80 sm:text-sm">
                    {BRAND.scene3.subcopy}
                  </p>

                  <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#FDF8F2]/15 pt-5">
                    {BRAND.scene3.metrics.map((metric) => (
                      <div key={metric.label}>
                        <div
                          className="font-display text-2xl text-[#F2B857] sm:text-3xl"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {metric.value}
                        </div>
                        <div className="mt-1 text-[10px] tracking-[0.18em] text-[#FDF8F2]/60 uppercase">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 4: PRODUCT REVEAL (Krish Bakery Tin + Label + Giant Headline Behind + Order Now) */}
            <section
              ref={revealSlideRef}
              id="reveal"
              className="absolute inset-0 z-10 flex h-full w-full flex-col justify-between overflow-hidden opacity-0 shadow-[0_-40px_90px_rgba(0,0,0,0.98)] will-change-transform"
              style={{ transform: 'translate3d(0, 100%, 0)' }}
            >
              <div className="absolute inset-0 overflow-hidden bg-[#1A0B1E]">
                {/* Matching Krish Bakery marigold & rose petal bed from Layer 1 */}
                <img
                  src={BRAND.assets.petalsBackdrop}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full scale-105 object-cover object-center brightness-[0.38] contrast-[1.08] saturate-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 48%, rgba(242, 184, 87, 0.24), rgba(141, 43, 136, 0.28) 44%, rgba(26, 11, 30, 0.88) 82%)',
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1A0B1E]/65 via-transparent to-[#1A0B1E]/92" />
              </div>

              {/* Giant Stacked Display Headline + K Logo Mark sitting BEHIND the z-20 CarriedProduct Tin */}
              <div
                ref={revealHeadlineRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pb-16 text-center select-none will-change-transform sm:pb-20"
              >
                <KrishLogoMark className="mb-2 h-16 w-16 text-[#F2B857]/45 sm:h-24 sm:w-24" />
                <span
                  className="font-display text-[20vw] leading-[0.86] font-normal tracking-[0.12em] text-[#FDF8F2]/55 sm:text-[15vw] lg:text-[13vw]"
                  style={{
                    fontFamily: 'var(--font-display)',
                    textShadow: '0 8px 64px rgba(26, 11, 30, 0.95)',
                  }}
                >
                  {BRAND.reveal.backdropLine1}
                </span>
                <span className="mt-2 text-xs tracking-[0.42em] text-[#F2B857]/85 uppercase sm:text-base">
                  {BRAND.reveal.backdropLine2}
                </span>
              </div>

              <div className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-5 pt-24 sm:px-10 sm:pt-28">
                <div className="flex items-center justify-center gap-3 text-center">
                  <span className="text-[11px] tracking-[0.26em] text-[#F2B857] uppercase">
                    {BRAND.reveal.chapter}
                  </span>
                  <span className="h-px w-6 bg-[#F2B857]/45" />
                  <span className="text-[11px] tracking-[0.22em] text-[#FDF8F2]/75 uppercase">
                    {BRAND.reveal.eyebrow}
                  </span>
                </div>
              </div>

              <div
                ref={revealMetaRef}
                className={`relative z-30 mx-auto flex w-full max-w-xl flex-col items-center px-5 pb-7 text-center sm:pb-10 ${
                  activeChapter === 3 ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <p className="text-[11px] tracking-[0.24em] text-[#FDF8F2]/90 uppercase sm:text-xs">
                  {BRAND.reveal.productSubtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setOrderOpen(true)}
                    className="group inline-flex items-center gap-3 border border-[#F2B857] bg-[#F2B857] px-8 py-3.5 text-xs font-semibold tracking-[0.25em] text-[#1A0B1E] uppercase transition hover:bg-[#f6c675]"
                  >
                    <span>{BRAND.reveal.ctaLabel}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                  <span className="border border-[#FDF8F2]/20 bg-[#1A0B1E]/85 px-5 py-3.5 text-xs tracking-[0.18em] text-[#FDF8F2] uppercase backdrop-blur-sm">
                    {BRAND.currencySymbol}
                    {BRAND.priceInr.toLocaleString('en-IN')} · {BRAND.volume}
                  </span>
                </div>
              </div>
            </section>

            {/* Subtle global film grain */}
            <div className="film-grain pointer-events-none absolute inset-0 z-30 opacity-30" />
          </div>
        </div>

        {/* SECTION 5: SIMPLE FOOTER */}
        <footer
          id="footer"
          className="relative z-30 border-t border-[#F2B857]/20 bg-[#1A0B1E] px-5 py-14 text-[#FDF8F2] sm:px-10 sm:py-16"
        >
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3">
                <KrishLogoMark className="h-9 w-9 text-[#F2B857]" />
                <div>
                  <div
                    className="font-display text-3xl leading-none tracking-[0.14em] text-[#FDF8F2] uppercase sm:text-4xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    KRISH
                  </div>
                  <div className="mt-1 text-[10px] tracking-[0.26em] text-[#F2B857] uppercase">
                    Bakery and Sweets
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs tracking-[0.16em] text-[#FDF8F2]/60 uppercase">
                {BRAND.footer.tagline}
              </p>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#FDF8F2]/75">
                {BRAND.footer.address}
              </p>
              <p className="mt-1.5 text-xs text-[#F2B857]">
                <a
                  href={`tel:${BRAND.footer.phone.replace(/\s+/g, '')}`}
                  className="hover:underline"
                >
                  +91 {BRAND.footer.phone}
                </a>{' '}
                · {BRAND.footer.email}
              </p>
            </div>

            <div className="flex flex-col gap-6 md:items-end">
              <div className="flex flex-wrap gap-6">
                {BRAND.footer.links.map((link, idx) => (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => scrollToChapter(idx + 1)}
                    className="text-[11px] tracking-[0.22em] text-[#FDF8F2]/65 uppercase transition hover:text-[#F2B857]"
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setProductsOpen(true)}
                  className="text-[11px] tracking-[0.22em] text-[#FDF8F2]/65 uppercase transition hover:text-[#F2B857]"
                >
                  Products
                </button>
                <button
                  type="button"
                  onClick={() => scrollToChapter(0)}
                  className="text-[11px] tracking-[0.22em] text-[#F2B857] uppercase transition hover:text-[#FDF8F2]"
                >
                  Back to top ↑
                </button>
              </div>

              <div className="flex flex-col gap-1 text-[11px] text-[#FDF8F2]/45 md:items-end">
                <span>{BRAND.footer.hours}</span>
                <span>{BRAND.footer.copyright}</span>
              </div>
            </div>
          </div>
        </footer>
      </main>

      <ProductsDrawer
        open={productsOpen}
        cart={cart}
        onUpdateCart={updateCart}
        onClose={() => setProductsOpen(false)}
        onProceedToOrder={() => setOrderOpen(true)}
      />

      <OrderDrawer
        open={orderOpen}
        cart={cart}
        onUpdateCart={updateCart}
        onOpenProducts={() => setProductsOpen(true)}
        onClearCart={() => setCart({})}
        onClose={() => setOrderOpen(false)}
      />
    </div>
  )
}

export default App
