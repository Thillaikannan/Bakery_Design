# Krish Bakery — Scroll-Driven Artisan Bakery Website

A scroll-scrubbed, full-screen cinematic showcase for **Krish Bakery** built with **React, TypeScript, Tailwind CSS, GSAP (`ScrollTrigger`), Three.js, and Lenis**.

## Customizing Menu, Colours & Higgsfield AI Assets

All bakery copy, box prices, palette colours, typography, and scene paths live in `src/config/brand.ts` (and `index.html` + `src/index.css`).

### Swapping in Higgsfield AI Cutouts & Videos
1. **Bakery Tin / Box Cutout**: Replace `public/assets/product-cutout.png` with your transparent PNG cutout from Higgsfield AI.
2. **Scene Videos → Frame Sequences**:
   - Place your Higgsfield `.mp4` exports in `raw-videos/`:
     - `raw-videos/hero.mp4` (Flour & honey drizzle hero)
     - `raw-videos/scene2.mp4` (Warm pastry crumb ASMR moment)
     - `raw-videos/scene3.mp4` (Hand-shaped sourdough & stone hearth craft)
     - `raw-videos/reveal.mp4` (Signature box reveal backdrop)
   - With `ffmpeg` on `PATH`, run:
     ```bash
     node scripts/extract-higgsfield-frames.mjs
     ```
     This populates `public/assets/frames/{hero,scene2,scene3,reveal}/frame_001.webp` through `frame_048.webp`.

## Development

```bash
npm install
npm run dev
npm run build
```
