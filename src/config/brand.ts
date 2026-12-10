export interface SceneSequenceConfig {
  id: 'hero' | 'scene2' | 'scene3' | 'reveal'
  label: string
  frameFolder: string
  frameCount: number
  filePrefix: string
  fileExtension: string
  fallbackImage: string
}

export interface BrandConfig {
  brandName: string
  productName: string
  edition: string
  volume: string
  priceInr: number
  currencySymbol: string
  colors: {
    background: string
    foreground: string
    accent: string
  }
  fonts: {
    display: string
    body: string
  }
  assets: {
    heroPhoto: string
    petalsBackdrop: string
    productCutout: string
    sequences: Record<'hero' | 'scene2' | 'scene3' | 'reveal', SceneSequenceConfig>
  }
  hero: {
    eyebrow: string
    headlineLine1: string
    headlineLine2: string
    subcopy: string
    ctaLabel: string
  }
  scene2: {
    chapter: string
    eyebrow: string
    headline: string
    subcopy: string
    notes: string[]
  }
  scene3: {
    chapter: string
    eyebrow: string
    headline: string
    subcopy: string
    metrics: Array<{ label: string; value: string }>
  }
  reveal: {
    chapter: string
    eyebrow: string
    backdropLine1: string
    backdropLine2: string
    productSubtitle: string
    labelTop: string
    labelTitle: string
    labelOrigin: string
    labelBatch: string
    ctaLabel: string
  }
  footer: {
    tagline: string
    address: string
    phone: string
    email: string
    hours: string
    copyright: string
    links: Array<{ label: string; href: string }>
  }
}

export const BRAND: BrandConfig = {
  brandName: 'Krish Bakery',
  productName: 'Signature Chocolate Truffle Cake',
  edition: 'Fresh Daily Bakery Selection',
  volume: '1 kg Layered Celebration Cake',
  priceInr: 1250,
  currencySymbol: '₹',
  colors: {
    background: '#1A0B1E',
    foreground: '#FDF8F2',
    accent: '#F2B857',
  },
  fonts: {
    display: 'Cormorant Garamond',
    body: 'Plus Jakarta Sans',
  },
  assets: {
    heroPhoto: './assets/krish-box-hero-hq.jpg',
    petalsBackdrop: './assets/krish-petals-bg.jpg',
    productCutout: './assets/product-cutout.png',
    sequences: {
      hero: {
        id: 'hero',
        label: '01 / Bakery',
        frameFolder: './assets/frames/hero',
        frameCount: 48,
        filePrefix: 'frame_',
        fileExtension: 'webp',
        fallbackImage: './assets/hero-keyframe.jpg',
      },
      scene2: {
        id: 'scene2',
        label: '02 / Cake Layers',
        frameFolder: './assets/frames/scene2',
        frameCount: 48,
        filePrefix: 'frame_',
        fileExtension: 'webp',
        fallbackImage: './assets/scene2-asmr.jpg',
      },
      scene3: {
        id: 'scene3',
        label: '03 / Craft',
        frameFolder: './assets/frames/scene3',
        frameCount: 48,
        filePrefix: 'frame_',
        fileExtension: 'webp',
        fallbackImage: './assets/scene3-craft.jpg',
      },
      reveal: {
        id: 'reveal',
        label: '04 / Signature Box',
        frameFolder: './assets/frames/reveal',
        frameCount: 48,
        filePrefix: 'frame_',
        fileExtension: 'webp',
        fallbackImage: './assets/reveal-backdrop.jpg',
      },
    },
  },
  hero: {
    eyebrow: 'Krish Bakery · Fresh Cakes & Baked Goods',
    headlineLine1: 'Baked Fresh',
    headlineLine2: 'Every Morning.',
    subcopy:
      'Rich dark chocolate fudge, soft honey sponge layers, and silky whipped cream—baked fresh from scratch every morning at Krish Bakery.',
    ctaLabel: 'Order now',
  },
  scene2: {
    chapter: '02 — The Layers',
    eyebrow: 'Rich Chocolate & Soft Sponge',
    headline: 'Glossy glaze, soft crumb, and cream.',
    subcopy:
      'Moist layered sponge meets velvety dark chocolate truffle glaze, roasted nut crunch, and smooth vanilla buttercream.',
    notes: ['Dark Chocolate Glaze', 'Soft Honey Sponge', 'Roasted Nut Crunch'],
  },
  scene3: {
    chapter: '03 — Cake Craft',
    eyebrow: 'Hand-Finished Tiered Cakes',
    headline: 'Crafted by hand in every layer.',
    subcopy:
      'Every celebration cake is chilled for twelve hours to set cleanly, coated in smooth cocoa cream, and finished with golden highlights.',
    metrics: [
      { label: 'Chilled Set', value: '12 hrs' },
      { label: 'Cake Layers', value: '5 Tiers' },
      { label: 'Morning Bake', value: '6:00 AM' },
    ],
  },
  reveal: {
    chapter: '04 — Signature Tin',
    eyebrow: 'Fresh Daily Bakery Box',
    backdropLine1: 'KRISH',
    backdropLine2: 'BAKERY & SWEETS',
    productSubtitle: 'Krish Bakery and Sweets · Signature Celebration Box',
    labelTop: 'BAKERY AND SWEETS',
    labelTitle: 'KRISH',
    labelOrigin: 'SIGNATURE CAKES & SWEETS',
    labelBatch: 'VALLIOOR · 94428 84577',
    ctaLabel: 'Order now',
  },
  footer: {
    tagline: 'Fresh cakes, puffs, breads, snacks & sweets daily.',
    address: 'No 296 VBR Complex, Radhapuram Road, (Old Busstand), Vallioor',
    phone: '94428 84577',
    email: 'orders@krishbakery.com',
    hours: 'Open Daily · 6:00 AM – 9:00 PM',
    copyright: '© 2026 Krish Bakery and Sweets. All rights reserved.',
    links: [
      { label: 'Cake Layers', href: '#sensory' },
      { label: 'Cake Craft', href: '#craft' },
      { label: 'Signature Box', href: '#reveal' },
    ],
  },
}
